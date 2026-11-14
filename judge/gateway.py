#!/usr/bin/env python3
"""Judge gateway, runs on the judge VM next to Judge0 (Caddy routes /gw/* here).

The Worker sends {day, lang, code, mode: "submit"|"run", input?}. Tests live on this VM in
/srv/leap/days/<day>.json (written by problems/build.py), so the Worker never ships megabytes of tests.
Each request becomes ONE Judge0 submission that compiles once and runs every test (see run.sh).

Questions written in the admin editor are stored in /srv/leap/days-admin/<day>.json, which wins over days/,
so judge/sync.sh (which mirrors days/) never overwrites or deletes them.
"""
import base64, hashlib, io, json, os, time, urllib.parse, urllib.request, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOKEN = os.environ["JUDGE_TOKEN"]
JUDGE0 = "http://127.0.0.1:2358"
HERE = os.path.dirname(os.path.abspath(__file__))
DAYS = os.path.join(HERE, "days")
ADMIN_DAYS = os.path.join(HERE, "days-admin")
MULT = {"cpp": 1, "c": 1, "java": 2, "py": 3, "js": 2}
RUN = open(os.path.join(HERE, "run.sh"), "rb").read()
_cache = {}


def bundle(cases):
    """zip with the runner and the cases (input + expected hash), base64 for Judge0's additional_files"""
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("run", RUN)
        z.writestr("compile", b"true\n")
        for i, c in enumerate(cases, 1):
            z.writestr(f"tests/{i:03}.in", c["in"])
            z.writestr(f"tests/{i:03}.h", c["h"])
    return base64.b64encode(buf.getvalue()).decode()


def day_path(day):
    p = os.path.join(ADMIN_DAYS, f"{day}.json")
    return p if os.path.exists(p) else os.path.join(DAYS, f"{day}.json")


def day_data(day):
    path = day_path(day)
    mtime = os.path.getmtime(path)
    hit = _cache.get(day)
    if not hit or hit[0] != (path, mtime):
        d = json.load(open(path))
        hit = ((path, mtime), d, bundle(d["tests"]), bundle(d["samples"]))
        _cache[day] = hit
    return hit[1:]


def j0(method, path, body=None):
    req = urllib.request.Request(JUDGE0 + path, json.dumps(body).encode() if body else None,
                                 {"content-type": "application/json", "x-auth-token": TOKEN}, method=method)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def run_box(lang, code, files, n, tl_ms, mem_mb, mode):
    """one Judge0 job: compile once, run every test in the bundle. Returns (results, error)."""
    budget = min(60, 12 + n * tl_ms / 1000 * 1.3)  # compile + every test, CPU seconds
    sub = j0("POST", "/submissions?base64_encoded=true", {
        "language_id": 89, "additional_files": files,
        "stdin": base64.b64encode(f"{lang} {tl_ms} {mem_mb} {mode}\n{code}".encode()).decode(),
        "cpu_time_limit": budget, "wall_time_limit": min(150, budget * 2 + 10),
        "memory_limit": 512000, "max_processes_and_or_threads": 120, "max_file_size": 8192,
    })
    for _ in range(300):
        time.sleep(0.4)
        s = j0("GET", f"/submissions/{sub['token']}?base64_encoded=true&fields=status,stdout,stderr,message")
        if s["status"]["id"] > 2:
            break
    else:
        return None, "Judging took too long, try again."
    out = base64.b64decode(s["stdout"] or "").decode(errors="replace")
    results = []
    for line in out.splitlines():
        p = line.split(" ")
        if len(p) != 4:
            continue
        dec = lambda x: "" if x == "-" else base64.b64decode(x).decode(errors="replace")
        results.append({"verdict": p[0], "time_ms": int(p[1]),
                        "stdout": p[2] if mode == "hash" else dec(p[2]), "message": dec(p[3])})
    if not results:  # the box itself died (budget exceeded or sandbox error)
        status = s["status"]["description"]
        verdict = "TLE" if s["status"]["id"] == 5 else "IE"
        print("judge0:", status, s.get("message"), flush=True)
        results = [{"verdict": verdict, "time_ms": 0, "stdout": "", "message": "" if verdict == "TLE" else "Judge error, try again."}]
    return results, None


def judge(req):
    day, lang, mode = int(req["day"]), req["lang"], req["mode"]
    if lang not in MULT or mode not in ("submit", "run"):
        return {"error": "bad request"}
    d, tests_zip, samples_zip = day_data(day)
    if mode == "submit":
        files, n = tests_zip, len(d["tests"])
    elif req.get("input") is not None:
        files, n = bundle([{"in": req["input"], "h": "-"}]), 1
    else:
        files, n = samples_zip, len(d["samples"])
    results, err = run_box(lang, req["code"], files, n, int(d["time_limit"] * 1000 * MULT[lang]), d["memory_mb"], mode)
    return {"error": err} if err else {"total": n, "results": results}


# ---------- admin editor: store a question's tests, checked by running the admin's reference solution ----------
def out_hash(text):  # must match run.sh and problems/build.py: tokens joined by newlines, each newline-terminated
    return hashlib.sha256("".join(t + "\n" for t in text.split()).encode()).hexdigest()


class Bad(Exception):
    pass


def save_tests(day, req):
    """req: {time_limit, memory_mb, lang, code, samples: [input], tests: [{label, in}] or null (keep the current hidden tests)}"""
    if not 1 <= day <= 30:
        raise Bad("Only Days 1 to 30 can be edited.")
    lang, code = req.get("lang"), req.get("code") or ""
    tl, mem = float(req.get("time_limit") or 0), int(req.get("memory_mb") or 0)
    samples, tests = req.get("samples") or [], req.get("tests")
    if lang not in MULT or not code.strip():
        raise Bad("Add a correct reference solution and pick its language.")
    if not 0.2 <= tl <= 10 or not 16 <= mem <= 1024:
        raise Bad("Time limit must be 0.2 to 10 s and memory 16 to 1024 MB.")
    if not 1 <= len(samples) <= 10 or not all(isinstance(s, str) and s.strip() for s in samples):
        raise Bad("Add 1 to 10 sample inputs, none of them empty.")
    tl_ms = int(tl * 1000 * MULT[lang])

    def check(results, names, what):
        for name, r in zip(names, results):
            if r["verdict"] == "CE":
                raise Bad("The reference solution didn't compile:\n" + r["message"][:1500])
            if r["verdict"] not in ("OK", "AC"):
                why = {"TLE": f"took longer than the time limit ({tl_ms} ms for {lang})", "RE": "crashed",
                       "WA": "gave a different answer than the current tests expect", "IE": "hit a judge error"}.get(r["verdict"], r["verdict"])
                raise Bad(f"The reference solution {why} on {what} {name}." + (("\n" + r["message"][:800]) if r["message"] else ""))
        if len(results) < len(names):
            raise Bad(f"The reference solution stopped early on the {what}s.")

    # 1. samples: participants see these outputs, so take them from the reference solution
    res, err = run_box(lang, code, bundle([{"in": s, "h": "-"} for s in samples]), len(samples), tl_ms, mem, "run")
    if err:
        raise Bad(err)
    check(res, [str(i + 1) for i in range(len(samples))], "sample")
    if any(len(r["stdout"].encode()) >= 3990 for r in res):
        raise Bad("A sample's output is too long to show. Keep samples small and put big cases in the hidden tests.")
    sample_cases = [{"in": s, "h": out_hash(r["stdout"])} for s, r in zip(samples, res)]
    sample_out, slowest = [r["stdout"] for r in res], max(r["time_ms"] for r in res)

    # 2. hidden tests: new ones get their answers from the reference; kept ones must all be Accepted
    if tests is not None:
        if not 1 <= len(tests) <= 100 or not all(isinstance(t, dict) and isinstance(t.get("in"), str) and t["in"].strip() for t in tests):
            raise Bad("Add 1 to 100 hidden tests, none of them empty.")
        if sum(len(t["in"]) for t in tests) > 25e6:
            raise Bad("Hidden tests total more than 25 MB. Make the biggest ones smaller.")
        res, err = run_box(lang, code, bundle([{"in": t["in"], "h": "-"} for t in tests]), len(tests), tl_ms, mem, "hash")
        if err:
            raise Bad(err)
        check(res, [t.get("label") or str(i + 1) for i, t in enumerate(tests)], "test")
        hidden = [{"in": t["in"], "h": r["stdout"]} for t, r in zip(tests, res)]
    else:
        try:
            cur = json.load(open(day_path(day)))
        except FileNotFoundError:
            raise Bad("This day has no hidden tests yet, so add some.")
        hidden = cur["tests"][len(cur["samples"]):]
        res, err = run_box(lang, code, bundle(hidden), len(hidden), tl_ms, mem, "submit")
        if err:
            raise Bad(err)
        check(res, [str(i + 1) for i in range(len(hidden))], "current hidden test")

    # 3. save atomically; keep the previous admin version next to it
    os.makedirs(ADMIN_DAYS, exist_ok=True)
    path = os.path.join(ADMIN_DAYS, f"{day}.json")
    tmp = path + ".tmp"
    with open(tmp, "w") as f:
        json.dump({"time_limit": tl, "memory_mb": mem, "tests": sample_cases + hidden, "samples": sample_cases}, f)
    if os.path.exists(path):
        os.replace(path, path + ".prev")
    os.replace(tmp, path)
    return {"ok": True, "sample_outputs": sample_out, "total": len(sample_cases) + len(hidden), "hidden": len(hidden),
            "slowest_ms": max([slowest] + [r["time_ms"] for r in res])}


class H(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.headers.get("x-auth-token") != TOKEN:
            return self.reply(403, {"error": "forbidden"})
        url = urllib.parse.urlparse(self.path)
        try:
            body = json.loads(self.rfile.read(int(self.headers["content-length"])))
            if url.path == "/gw/judge":
                return self.reply(200, judge(body))
            day = int(urllib.parse.parse_qs(url.query).get("day", ["0"])[0])
            if url.path == "/gw/tests":
                return self.reply(200, save_tests(day, body))
            if url.path == "/gw/tests-delete":
                for suffix in ("", ".prev"):
                    p = os.path.join(ADMIN_DAYS, f"{day}.json{suffix}")
                    if os.path.exists(p):
                        os.remove(p)
                return self.reply(200, {"ok": True})
            self.reply(404, {"error": "not found"})
        except Bad as e:
            self.reply(400, {"error": str(e)})
        except FileNotFoundError:
            self.reply(404, {"error": "problem not loaded on judge"})
        except Exception as e:
            print("error:", repr(e), flush=True)
            self.reply(500, {"error": "judge error"})

    def do_GET(self):
        self.reply(200, {"ok": True}) if self.path == "/gw/health" else self.reply(404, {})

    def reply(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("GW_PORT", "2400"))), H).serve_forever()

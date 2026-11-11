#!/usr/bin/env python3
"""Judge gateway, runs on the judge VM next to Judge0 (Caddy routes /gw/* here).

The Worker sends {day, lang, code, mode: "submit"|"run", input?}. Tests live on this VM in
/srv/leap/days/<day>.json (written by problems/build.py), so the Worker never ships megabytes of tests.
Each request becomes ONE Judge0 submission that compiles once and runs every test (see run.sh).
"""
import base64, io, json, os, time, urllib.request, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOKEN = os.environ["JUDGE_TOKEN"]
JUDGE0 = "http://127.0.0.1:2358"
HERE = os.path.dirname(os.path.abspath(__file__))
DAYS = os.path.join(HERE, "days")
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


def day_data(day):
    path = os.path.join(DAYS, f"{day}.json")
    mtime = os.path.getmtime(path)
    hit = _cache.get(day)
    if not hit or hit[0] != mtime:
        d = json.load(open(path))
        hit = (mtime, d, bundle(d["tests"]), bundle(d["samples"]))
        _cache[day] = hit
    return hit[1:]


def j0(method, path, body=None):
    req = urllib.request.Request(JUDGE0 + path, json.dumps(body).encode() if body else None,
                                 {"content-type": "application/json", "x-auth-token": TOKEN}, method=method)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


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
    tl_ms = int(d["time_limit"] * 1000 * MULT[lang])
    budget = min(60, 12 + n * tl_ms / 1000 * 1.3)  # compile + every test, CPU seconds
    sub = j0("POST", "/submissions?base64_encoded=true", {
        "language_id": 89, "additional_files": files,
        "stdin": base64.b64encode(f"{lang} {tl_ms} {d['memory_mb']} {mode}\n{req['code']}".encode()).decode(),
        "cpu_time_limit": budget, "wall_time_limit": min(150, budget * 2 + 10),
        "memory_limit": 512000, "max_processes_and_or_threads": 120, "max_file_size": 8192,
    })
    for _ in range(300):
        time.sleep(0.4)
        s = j0("GET", f"/submissions/{sub['token']}?base64_encoded=true&fields=status,stdout,stderr,message")
        if s["status"]["id"] > 2:
            break
    else:
        return {"error": "Judging took too long, try again."}
    out = base64.b64decode(s["stdout"] or "").decode(errors="replace")
    results = []
    for line in out.splitlines():
        p = line.split(" ")
        if len(p) != 4:
            continue
        dec = lambda x: "" if x == "-" else base64.b64decode(x).decode(errors="replace")
        results.append({"verdict": p[0], "time_ms": int(p[1]), "stdout": dec(p[2]), "message": dec(p[3])})
    if not results:  # the box itself died (budget exceeded or sandbox error)
        status = s["status"]["description"]
        verdict = "TLE" if s["status"]["id"] == 5 else "IE"
        print("judge0:", status, s.get("message"), flush=True)
        results = [{"verdict": verdict, "time_ms": 0, "stdout": "", "message": "" if verdict == "TLE" else "Judge error, try again."}]
    return {"total": n, "results": results}


class H(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.headers.get("x-auth-token") != TOKEN or self.path != "/gw/judge":
            return self.reply(403, {"error": "forbidden"})
        try:
            body = json.loads(self.rfile.read(int(self.headers["content-length"])))
            self.reply(200, judge(body))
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
    ThreadingHTTPServer(("127.0.0.1", 2400), H).serve_forever()

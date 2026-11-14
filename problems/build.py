#!/usr/bin/env python3
"""Build LEAP problems into a KV bulk file.

Each problems/dayNN/ (contest day NN) and problems/warmNN/ (warm-up on the practice rock, id -NN; day00 is warm-up 1) holds:
  meta.json     {"title", "difficulty", "time_limit" (s, C++), "memory_mb", "samples": [input strings], "tests": [size names],
                 "topic": optional key into public/videos.json, shown as a video on the Learn tab}
  statement.md  shown to participants (Markdown)
  gen.py        `gen.py SIZE SEED` prints one input; SIZE is a name from meta.tests, or "tiny"
  sol.py        reference solution (its output is the expected output)
  brute.py      obviously-correct slow solution, cross-checked against sol.py on tiny inputs
  lesson.md     the "Learn" tab: the one idea the problem needs
  hints.md      three hints separated by lines containing only ---
  solution.md   explanation + code, shown once the next day unlocks
  starter.py / starter.cpp / starter.java   starter code that already reads the input

  python3 problems/build.py                 build all days -> problems/dist/kv.json
  python3 problems/build.py 3 4 -2          build only days 3 and 4 and warm-up id -2 (warm02)
  python3 problems/build.py --checks 300    cross-check count per day (default 200)
  python3 problems/build.py --verify        submit each day's sol.py through the live judge gateway, require Accepted
                                            (needs JUDGE_URL and JUDGE_TOKEN env; run judge/sync.sh first)

Outputs: problems/dist/kv.json        statement + samples per day (public, goes to Cloudflare KV)
         problems/dist/judge/<day>.json  hidden tests as input + hash of expected output (goes to the judge VM only)
"""
import hashlib, json, os, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).parent
PY = sys.executable


def pid(d):  # problem id: dayNN -> NN, warmNN -> -NN
    return int(d.name[3:]) if d.name.startswith("day") else -int(d.name[4:])


def run(script, inp, timeout=60):
    r = subprocess.run([PY, str(script)], input=inp, capture_output=True, text=True, timeout=timeout)
    if r.returncode:
        raise SystemExit(f"{script} crashed:\n{r.stderr[-2000:]}\ninput head: {inp[:200]!r}")
    return r.stdout


def gen(d, size, seed):
    return subprocess.run([PY, str(d / "gen.py"), size, str(seed)], capture_output=True, text=True, check=True).stdout


def norm(s):  # judge compares ignoring trailing whitespace; do the same here
    return "\n".join(l.rstrip() for l in s.rstrip().splitlines())


def expected_hash(out):  # must match run.sh: tokens joined by newlines, each newline-terminated
    return hashlib.sha256("".join(t + "\n" for t in out.split()).encode()).hexdigest()


def verify(days):
    """sol.py and every code block in solution.md must be Accepted; every starter must compile and run."""
    import re
    url, tok = os.environ["JUDGE_URL"].rstrip("/") + "/gw/judge", os.environ["JUDGE_TOKEN"]
    def judge(day, lang, code, mode):
        body = json.dumps({"day": day, "lang": lang, "mode": mode, "code": code}).encode()
        return json.load(urllib.request.urlopen(urllib.request.Request(url, body, {"content-type": "application/json", "x-auth-token": tok}), timeout=300))
    for d in days:
        day = pid(d)
        progs = [("py", "sol.py", (d / "sol.py").read_text())]
        if (d / "solution.md").exists():
            for lang, code in re.findall(r"```(python|cpp|java)\n(.*?)```", (d / "solution.md").read_text(), re.S):
                progs.append(({"python": "py", "cpp": "cpp", "java": "java"}[lang], f"solution.md {lang}", code))
        for lang, name, code in progs:
            r = judge(day, lang, code, "submit")
            bad = [x for x in r["results"] if x["verdict"] != "AC"]
            if bad or len(r["results"]) != r["total"]:
                raise SystemExit(f"{d.name}: {name} is NOT accepted on the judge: {bad[:1]}")
            print(f"{d.name}: {name} Accepted on {r['total']} tests, slowest {max(x['time_ms'] for x in r['results'])} ms")
        for lang, ext in (("py", "py"), ("cpp", "cpp"), ("java", "java")):
            f = d / f"starter.{ext}"
            if f.exists():
                r = judge(day, lang, f.read_text(), "run")
                v = {x["verdict"] for x in r["results"]}
                if v & {"CE", "RE", "TLE", "IE"}:
                    raise SystemExit(f"{d.name}: starter.{ext} fails on the samples: {r['results'][0]}")
        print(f"{d.name}: starters compile and run")


# what a failing hidden test is about, shown to participants without revealing its data
LABELS = {
    "tiny": "a tiny input", "small": "a small random input", "large": "a very large input", "max": "maximum values (watch for overflow)",
    "one": "a single element", "single": "a single element", "tie": "ties for the top spot", "dups": "lots of duplicates",
    "neg": "negative numbers", "none": "a case with no answer", "all_same": "all values equal", "same": "all values equal",
    "equal": "all values equal", "zeros": "all zeros", "many": "many short cases", "mixed": "a mix of short and long cases",
    "long_yes": "one very long case", "long_no": "one very long case", "long_late": "one very long case",
    "long_none": "one very long case", "long_words": "long words", "large_hit": "a very large input",
    "large_narrow": "a very large input with small values", "big": "large numbers", "nested": "intervals inside each other",
    "chain": "intervals that touch end to end", "points": "zero-length intervals", "same_height": "everyone the same height",
    "large_names": "many similar names", "k1": "only one hop allowed", "kmax": "as many hops as pads",
    "large_k": "a very large input", "spread": "pads far apart", "deep_yes": "very deep nesting", "deep_no": "very deep nesting",
    "increasing": "increasing values", "decreasing": "decreasing values", "zigzag": "alternating values",
    "extremes": "extreme values", "all_fit": "every pair fits",
}


def build(d, checks):
    meta = json.loads((d / "meta.json").read_text())
    day = pid(d)
    # 1. cross-check the reference against brute force on tiny random inputs
    for seed in range(checks):
        inp = gen(d, "tiny", 10_000 + seed)
        a, b = norm(run(d / "sol.py", inp)), norm(run(d / "brute.py", inp))
        if a != b:
            raise SystemExit(f"{d.name}: sol.py and brute.py disagree on seed {10_000 + seed}\ninput:\n{inp}\nsol:\n{a}\nbrute:\n{b}")
    # 2. samples and hidden tests
    samples = [{"in": s, "out": run(d / "sol.py", s)} for s in meta["samples"]]
    tests = []
    for i, size in enumerate(meta["tests"], 1):
        inp = gen(d, size, i)
        tests.append({"in": inp, "out": run(d / "sol.py", inp, timeout=120)})
    tests = samples + tests  # samples count as the first tests
    mb = sum(len(t["in"]) + len(t["out"]) for t in tests) / 1e6
    print(f"{d.name}: {meta['title']}  {checks} cross-checks ok, {len(tests)} tests, {mb:.1f} MB")
    if mb > 20:
        raise SystemExit(f"{d.name}: tests total {mb:.1f} MB, keep it under 20 MB")
    lim = {"time_limit": meta["time_limit"], "memory_mb": meta.get("memory_mb", 256)}
    hidden = {**lim, "tests": [{"in": t["in"], "h": expected_hash(t["out"])} for t in tests],
              "samples": [{"in": t["in"], "h": expected_hash(t["out"])} for t in samples]}
    (ROOT / "dist" / "judge").mkdir(parents=True, exist_ok=True)
    (ROOT / "dist" / "judge" / f"{day}.json").write_text(json.dumps(hidden))
    read = lambda f: (d / f).read_text() if (d / f).exists() else None
    hints = [h.strip() for h in (read("hints.md") or "").split("\n---\n") if h.strip()]
    starters = {k: read(f"starter.{ext}") for k, ext in (("py", "py"), ("cpp", "cpp"), ("java", "java")) if read(f"starter.{ext}")}
    if "py" in starters:  # the Python starter must at least run on the samples without crashing
        for smp in samples:
            run(d / "starter.py", smp["in"])
    labels = [f"sample {i + 1}" for i in range(len(samples))] + [meta.get("labels", {}).get(t, LABELS.get(t, t)) for t in meta["tests"]]
    public = {"title": meta["title"], "difficulty": meta["difficulty"], "statement": (d / "statement.md").read_text(),
              **lim, "samples": samples, "test_count": len(tests), "test_labels": labels,
              "lesson": read("lesson.md"), "hints": hints, "solution": read("solution.md"), "starters": starters, "topic": meta.get("topic")}
    return {"key": f"p:{day}", "value": json.dumps(public)}


def main():
    args = sys.argv[1:]
    checks = int(args[args.index("--checks") + 1]) if "--checks" in args else 200
    only = {int(a) for i, a in enumerate(args) if re.fullmatch(r"-?\d+", a) and (i == 0 or args[i - 1] != "--checks")}
    every = sorted(ROOT.glob("day[0-9][0-9]")) + sorted(ROOT.glob("warm[0-9][0-9]"))
    days = [p for p in every if not only or pid(p) in only]
    if "--verify" in args:
        return verify(days)
    out = [build(d, checks) for d in days]
    # titles of ALL days in one key, so the pond can label pads with a single KV read
    index = {pid(d): {k: json.loads((d / "meta.json").read_text())[k] for k in ("title", "difficulty")} for d in every}
    out.append({"key": "index", "value": json.dumps(index)})
    # default reference solution for the admin question editor (admin-only key, never sent to participants)
    out += [{"key": f"ref0:{pid(d)}", "value": json.dumps({"lang": "py", "code": (d / "sol.py").read_text()})} for d in every if 1 <= pid(d) <= 30]
    (ROOT / "dist" / "kv.json").write_text(json.dumps(out))
    print(f"wrote problems/dist/kv.json and problems/dist/judge/*.json for {len(days)} days")


if __name__ == "__main__":
    main()

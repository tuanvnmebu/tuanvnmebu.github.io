"""Check: every rule ID W1.1..W12.23 defined exactly once in each output file, text verbatim.

Reads the chapters directly (independent of build.py / rules.json).
"""
import os, glob, re, sys

BOOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
files = sys.argv[1:] or [
    os.path.join(BOOK, "writing-agent.qmd"),
    os.path.join(BOOK, "agent", "WRITING-AGENT.md"),
]

src = {}
for path in sorted(glob.glob(os.path.join(BOOK, "[0-9][0-9]-*.qmd"))):
    text = open(path, encoding="utf-8").read()
    sec = text.split("## Rules for the writing agent", 1)[1]
    for m in re.finditer(r'^- \*\*(W\d+\.\d+)\*\* (.+)$', sec, flags=re.M):
        assert m.group(1) not in src
        src[m.group(1)] = m.group(2)
print("chapters:", len(src), "rules")

ok = True
for f in files:
    text = open(f, encoding="utf-8").read()
    bold = re.findall(r'\*\*(W\d+\.\d+)\*\*', text)
    counts = {i: bold.count(i) for i in set(bold)}
    missing = sorted(set(src) - set(counts))
    extra = sorted(set(counts) - set(src))
    multi = sorted(i for i, n in counts.items() if n != 1)
    mismatch, dups = [], 0
    for m in re.finditer(r'^- \*\*(W\d+\.\d+)\*\* (.+)$', text, flags=re.M):
        rid, body = m.group(1), m.group(2)
        d = re.search(r' \(= (W\d+\.\d+(?:, W\d+\.\d+)*)\)$', body)
        if d:
            dups += 1
            body = body[:d.start()]
        if body != src.get(rid):
            mismatch.append(rid)
    # rule lines must be the only place a bold ID appears
    print(f"{os.path.relpath(f, BOOK)}: bold IDs {len(bold)}, unique {len(counts)}, "
          f"missing {missing}, extra {extra}, not-once {multi}, text mismatch {mismatch}, "
          f"'(= ...)' marks {dups}")
    ok &= not (missing or extra or multi or mismatch) and len(bold) == len(src)
print("ALL OK" if ok else "FAILED")
sys.exit(0 if ok else 1)

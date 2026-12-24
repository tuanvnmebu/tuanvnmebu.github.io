"""Extract chapter titles, labels, key questions and writing-agent rules from the book."""
import os, json, re, sys, glob

BOOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
RULE_RE = re.compile(r'^- \*\*W(\d+)\.(\d+)\*\* (.+)$')


def chapters():
    out = []
    for path in sorted(glob.glob(os.path.join(BOOK, "[0-9][0-9]-*.qmd"))):
        lines = open(path, encoding="utf-8").read().split("\n")
        m = re.match(r'^# (.+?) \{#(sec-[\w-]+)\}', lines[0])
        title, label = m.group(1), m.group(2)
        kq = next(l for l in lines if l.startswith("**Key question:"))
        kq = re.match(r'^\*\*Key question: (.+)\*\*$', kq).group(1)
        start = lines.index("## Rules for the writing agent")
        rules = []
        for l in lines[start + 1:]:
            if re.match(r"^## (?!Rules W)", l):
                break
            if l.startswith((":::", "## Rules W")) or l.startswith("The complete rules of this chapter"):
                continue
            mm = RULE_RE.match(l)
            if mm:
                rules.append({"id": f"W{mm.group(1)}.{mm.group(2)}", "text": mm.group(3)})
            elif l.strip():
                sys.exit(f"unexpected line in rules of {path}: {l!r}")
        num = int(os.path.basename(path)[:2])
        for i, r in enumerate(rules, 1):
            assert r["id"] == f"W{num}.{i}", (path, r["id"])
        out.append({"num": num, "file": os.path.basename(path), "title": title,
                    "label": label, "key_question": kq, "rules": rules})
    return out


if __name__ == "__main__":
    ch = chapters()
    json.dump(ch, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "rules.json"), "w"), indent=1, ensure_ascii=False)
    print(sum(len(c["rules"]) for c in ch), "rules")
    for c in ch:
        print(c["num"], c["label"], c["title"], len(c["rules"]))

"""Build writing-agent.qmd and agent/WRITING-AGENT.md from the chapters' rules + templates."""
import os, json

HERE = os.path.dirname(os.path.abspath(__file__))
BOOK = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))

# later rule -> earlier rule(s) it repeats, fully or in part
DUPS = {
    "W2.2": ["W1.6"],
    "W2.23": ["W1.19"],
    "W3.4": ["W1.9"],
    "W3.14": ["W1.8"],
    "W4.20": ["W1.14"],
    "W5.1": ["W1.11"],
    "W6.4": ["W1.14"],
    "W6.13": ["W3.21"],
    "W6.25": ["W2.22"],
    "W7.16": ["W5.6"],
    "W7.19": ["W2.16"],
    "W7.24": ["W1.13"],
    "W8.6": ["W3.10", "W4.6", "W5.19"],
    "W8.17": ["W7.22"],
    "W8.18": ["W2.5"],
    "W8.25": ["W6.14", "W6.15", "W6.17", "W6.18"],
    "W9.2": ["W5.4"],
    "W10.14": ["W5.12"],
    "W10.16": ["W8.19"],
    "W10.21": ["W9.10"],
    "W11.1": ["W1.21"],
    "W11.3": ["W1.20"],
    "W11.9": ["W2.22"],
    "W11.10": ["W9.18", "W9.20", "W9.21"],
    "W11.21": ["W1.16"],
    "W12.21": ["W1.16", "W3.25"],
}


def key(rid):
    a, b = rid[1:].split(".")
    return int(a), int(b)


def rule_line(r):
    s = f"- **{r['id']}** {r['text']}"
    if r["id"] in DUPS:
        earlier = DUPS[r["id"]]
        assert all(key(e) < key(r["id"]) for e in earlier), r["id"]
        s += " (= " + ", ".join(earlier) + ")"
    return s


def rules_block(chapters, flavour):
    out = []
    for c in chapters:
        n = c["num"]
        if flavour == "qmd":
            out.append(f"### W{n} · {c['title']} {{#sec-wa-w{n}}}\n")
            out.append(f"Key question of @{c['label']}: {c['key_question']}\n")
            out.append('::: {.callout-note collapse="true"}')
            out.append(f"## Rules {c['rules'][0]['id']}–{c['rules'][-1]['id']}")
        else:
            out.append(f"### W{n} · Chapter {n} ({c['title']})\n")
            out.append(f"Key question: {c['key_question']}\n")
        out.extend(rule_line(r) for r in c["rules"])
        if flavour == "qmd":
            out.append(":::")
        out.append("")
    return "\n".join(out)


def main():
    chapters = json.load(open(os.path.join(HERE, "rules.json"), encoding="utf-8"))
    ids = {r["id"] for c in chapters for r in c["rules"]}
    for k, v in DUPS.items():
        assert k in ids and all(e in ids for e in v), k
    hard = open(os.path.join(HERE, "hard.md"), encoding="utf-8").read()
    for tpl, out, flavour in [
        ("writing-agent.qmd.tpl", os.path.join(BOOK, "writing-agent.qmd"), "qmd"),
        ("WRITING-AGENT.md.tpl", os.path.join(BOOK, "agent", "WRITING-AGENT.md"), "md"),
    ]:
        s = open(os.path.join(HERE, tpl), encoding="utf-8").read()
        assert s.count("<<RULES>>") == 1 and s.count("<<HARD>>") == 1
        n_rules = sum(len(c["rules"]) for c in chapters); last = max((r["id"] for c in chapters for r in c["rules"]), key=key)
        s = s.replace("<<HARD>>", hard).replace("<<RULES>>", rules_block(chapters, flavour)).replace("<<N>>", str(n_rules)).replace("<<LAST>>", last)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, "w", encoding="utf-8").write(s)
        print("wrote", out, len(s), "chars")


if __name__ == "__main__":
    main()

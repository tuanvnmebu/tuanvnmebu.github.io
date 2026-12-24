#!/usr/bin/env python3
"""Compare chapters with an older git version: length of the visible text, and nothing lost.
   python3 tools/text_check.py [--base REV] books/<book>/*.qmd      (default REV: HEAD)"""
import re, subprocess, sys, os
from collections import Counter

def split(s):
    """Return (visible text, visible table lines, collapsed text). Handles nested ::: blocks."""
    vis, hid, stack = [], [], []
    for l in s.split('\n'):
        m = re.match(r'^\s*(:{3,})\s*(.*)$', l)
        if m and m[2].strip():
            stack.append('collapse="true"' in m[2]); continue
        if m:
            if stack: stack.pop()
            else: print('   ! closing ::: without an opening')
            continue
        (hid if any(stack) else vis).append(l)
    if stack: print('   ! unclosed ::: block')
    return '\n'.join(vis), '\n'.join(hid)

def words(t):
    t = re.sub(r'\$\$.*?\$\$(\s*\{#.*?\})?', '', t, flags=re.S)
    t = re.sub(r'\{\{<.*?>\}\}', '', t, flags=re.S)
    t = re.sub(r'\]\(http[^)]*\)', ']', t)
    tab = sum(len(re.findall(r'\w+', l)) for l in t.split('\n') if l.startswith('|'))
    return len(re.sub(r'^\|.*$', '', t, flags=re.M).split()), tab

norm = lambda x: re.sub(r'\s+', '', x)
eqs = lambda s: Counter(norm(x).rstrip('.,;:') for x in re.findall(r'\$\$(.*?)\$\$', s, flags=re.S))
items = {
  'label': lambda s: Counter(re.findall(r'\{#((?:sec|eq|tbl|fig)-[\w-]+)', s)),
  'equation': eqs,
  'sim': lambda s: Counter(re.findall(r'sim file="([^"]+)"', s)),
  'link': lambda s: Counter(set(re.findall(r'\]\((https?://[^)]+)\)', s))),
  'image': lambda s: Counter(re.findall(r'!\[[^\]]*\]\(([^)]+)\)', s)),
  'ref': lambda s: Counter(set(re.findall(r'@((?:sec|eq|tbl|fig)-[\w-]*\w)', s))),
  'cite': lambda s: Counter(set(re.findall(r'(?<![\w])@(?!sec-|eq-|tbl-|fig-)([A-Za-z][\w:-]*\d[\w:-]*)', s))),
  'rule': lambda s: Counter(set(re.findall(r'\bW\d+\.\d+\b', s))),
}
base, files = 'HEAD', sys.argv[1:]
if files[:1] == ['--base']: base, files = files[1], files[2:]
for f in files:
    new = open(f, encoding='utf-8').read()
    r = subprocess.run(['git', 'show', f'{base}:./{os.path.basename(f)}'], cwd=os.path.dirname(f) or '.', capture_output=True, text=True)
    old = r.stdout
    print(f'{f}')
    (vo, _), (vn, hn) = split(old), split(new)
    a, b = words(vo), words(vn)
    print(f'   visible {a[0]} -> {b[0]} words, visible tables {a[1]} -> {b[1]}, arrows visible {vo.count("→")} -> {vn.count("→")}, collapsed {hn.count("→")}')
    for k, fn in items.items():
        lost = fn(old) - fn(new)
        if lost: print(f'   LOST {k}: ' + ' | '.join(x[:110] for x in lost))
        if k in ('label', 'sim'):
            d = [x for x, n in fn(new).items() if n > 1]
            if d: print(f'   DUPLICATE {k}: {d}')
    num = lambda s: set(re.findall(r'\d+(?:\.\d+)?', re.sub(r'\{\{<.*?>\}\}|^\d+\.', '', s, flags=re.S | re.M)))
    extra = sorted(n for n in num(new) - num(old) if len(n) > 1)
    if extra: print(f'   NEW numbers (check): {extra}')
    chains = [l for l in vn.split('\n') if l.count('→') > 1 and not l.startswith('|')]
    if chains: print(f'   {len(chains)} visible arrow chains, e.g. {chains[0][:90]}')

#!/usr/bin/env python3
"""Add the enclosure asterisms Wikidata lists and hoshi did not, from a dump extract already on disk.

Source: Wikidata (https://www.wikidata.org), CC0 1.0, through the dump named on the first line of
data-sources/enclosure-asterism-stars.jsonl. Each following line is one item that is part of one of
these asterisms, or the asterism itself: its id, its Chinese labels, its Bright Star Catalogue code
(P528 qualified by the Bright Star Catalogue, Q499138) and which of these asterisms it is part of (P361).
A star that does not state part of is still a member when a Chinese label or alias is the asterism's
name, or that name plus a Chinese number (a bracketed note such as `(恆星)` taken off). A name with 增
before the number is an added star and is left out, the same rule as scripts/make-culture-data.py.

The lines are our own minimum spanning tree, the same rule as scripts/make-culture-data.py. A name
already in the sky (五諸侯, 御女, 斗) is not added again. 五諸侯 stays unassigned. Ursa Major is a
western constellation, not one of these asterisms, and is not added. An asterism with no Bright
Star Catalogue member in the extract is left out: the script does not invent stars.

    python3 -I scripts/make-enclosure-asterisms.py           # rewrites src/data/culture-chinese.ts
    python3 -I scripts/make-enclosure-asterisms.py --check   # exits 1 if the file is not what it would write

Nothing here reads the network. Run scripts/make-culture-parts.py afterwards so the new rows take
their enclosure and Japanese label from data-sources/chinese-constellations-wikidata.jsonl.
"""
import json
import math
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "culture-chinese.ts"
STARS = ROOT / "src" / "data" / "stars.ts"
MEMBERS = ROOT / "data-sources" / "enclosure-asterism-stars.jsonl"
LINK_DEGREES = 30
SPREAD_DEGREES = 64
STAR = "Q523"
NUMERAL = "[一二三四五六七八九十廿卅]"
NOTE = re.compile(r"\s*[(（][^)）]*[)）]\s*$")
DIGITS = {"一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}

# Traditional, Simplified, pinyin, English (Wikidata's label), the enclosure Wikidata gives.
ASTERISMS = {
    "Q3141224": ("候", "候", "hòu", "Astrologer", "heavenly-market"),
    "Q3032665": ("帝座", "帝座", "dì zuò", "Emperor's Seat", "heavenly-market"),
    "Q10936785": ("大理", "大理", "dà lǐ", "Chief Judge", "purple-forbidden"),
    "Q10941827": ("太陽守", "太阳守", "tài yáng shǒu", "Guard of the Sun", "purple-forbidden"),
    "Q17066482": ("相", "相", "xiàng", "Prime Minister", "purple-forbidden"),
    "Q10939049": ("天乙", "天乙", "tiān yǐ", "Celestial Great One", "purple-forbidden"),
    "Q10941225": ("太尊", "太尊", "tài zūn", "Royals", "purple-forbidden"),
    "Q17023714": ("天皇大帝", "天皇大帝", "tiān huáng dà dì", "Tianhuang Emperor", "purple-forbidden"),
    "Q3571068": ("玄戈", "玄戈", "xuán gē", "Sombre Lance", "purple-forbidden"),
    "Q10940984": ("太乙", "太乙", "tài yǐ", "First Great One", "purple-forbidden"),
    "Q15476734": ("輔", "辅", "fǔ", "Assistant", "purple-forbidden"),
    "Q10865367": ("三公", "三公", "sān gōng", "Three Excellencies", "purple-forbidden"),
    "Q10881760": ("五帝內座", "五帝内座", "wǔ dì nèi zuò", "Interior Seats of the Five Emperors", "purple-forbidden"),
    "Q10942725": ("女史", "女史", "nǚ shǐ", "Female Protocol", "purple-forbidden"),
    "Q11109296": ("柱史", "柱史", "zhù shǐ", "Official of Royal Archives", "purple-forbidden"),
    "Q10881766": ("五帝座", "五帝座", "wǔ dì zuò", "Seats of the Five Emperors", "supreme-palace"),
    "Q17026191": ("謁者", "谒者", "yè zhě", "Usher to the Court", "supreme-palace"),
    "Q17060986": ("郎將", "郎将", "láng jiàng", "Captain of the Bodyguards", "supreme-palace"),
    "Q17039457": ("靈臺", "灵台", "líng tái", "Astronomical Observatory", "supreme-palace"),
    "Q10891267": ("內屏", "内屏", "nèi píng", "Inner Screen", "supreme-palace"),
    "Q17030135": ("長垣", "长垣", "cháng yuán", "Long Wall", "supreme-palace"),
    "Q11036535": ("少微", "少微", "shǎo wēi", "Junior Officers", "supreme-palace"),
    "Q11000041": ("紫微右垣", "紫微右垣", "zǐ wēi yòu yuán", "Right Wall of the Purple Forbidden Enclosure", "purple-forbidden"),
    "Q7213904": ("紫微左垣", "紫微左垣", "zǐ wēi zuǒ yuán", "Left Wall of the Purple Forbidden Enclosure", "purple-forbidden"),
}


def number(text):
    total = 0
    for ch in text:
        if ch == "廿":
            total += 20
        elif ch == "卅":
            total += 30
        elif ch == "十":
            total = total + 10 if total == 0 or total % 10 else total * 10
        else:
            total += DIGITS[ch]
    return total


def positions():
    out = {}
    for line in STARS.read_text(encoding="utf-8").split("`")[1].split("\n"):
        fields = line.split("|")
        out[int(fields[0])] = (int(fields[4]) / 10 / 3600 * 15, int(fields[5]) / 3600)
    return out


def separation(a, b):
    ra1, d1, ra2, d2 = (math.radians(x) for x in (*a, *b))
    c = math.sin(d1) * math.sin(d2) + math.cos(d1) * math.cos(d2) * math.cos(ra1 - ra2)
    return math.degrees(math.acos(max(-1.0, min(1.0, c))))


def groups(hrs, where, limit):
    parent = {h: h for h in hrs}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for i, a in enumerate(hrs):
        for b in hrs[i + 1 :]:
            if separation(where[a], where[b]) <= limit:
                parent[find(a)] = find(b)
    found = defaultdict(list)
    for h in hrs:
        found[find(h)].append(h)
    return sorted((sorted(g) for g in found.values()), key=lambda g: g[0])


def spread(hrs, where):
    far = 0
    for i, a in enumerate(hrs):
        for b in hrs[i + 1 :]:
            far = max(far, separation(where[a], where[b]))
    return far


def tree(hrs, where):
    if len(hrs) < 2:
        return []
    inside = {hrs[0]}
    edges = []
    while len(inside) < len(hrs):
        best = min((separation(where[a], where[b]), a, b) for a in inside for b in hrs if b not in inside)
        edges.append((best[1], best[2]))
        inside.add(best[2])
    return edges


def runs(edges):
    around = defaultdict(list)
    for a, b in edges:
        around[a].append(b)
        around[b].append(a)
    seen = set()
    out = []
    ends = sorted(x for x in around if len(around[x]) == 1) + sorted(x for x in around if len(around[x]) > 2)
    for start in ends:
        for nxt in around[start]:
            if (min(start, nxt), max(start, nxt)) in seen:
                continue
            chain = [start, nxt]
            seen.add((min(start, nxt), max(start, nxt)))
            while len(around[chain[-1]]) == 2:
                more = [x for x in around[chain[-1]] if (min(chain[-1], x), max(chain[-1], x)) not in seen]
                if not more:
                    break
                seen.add((min(chain[-1], more[0]), max(chain[-1], more[0])))
                chain.append(more[0])
            out.append(chain)
    return out


def plain(pinyin):
    tones = {"\u0304": "1", "\u0301": "2", "\u030c": "3", "\u0300": "4"}
    words = []
    for word in pinyin.split():
        letters, tone = "", ""
        for c in unicodedata.normalize("NFD", word):
            if c in tones:
                tone = tones[c]
            elif not unicodedata.combining(c):
                letters += c
        words.append(letters.lower() + tone)
    return "-".join(words)


def hr_of(codes):
    found = []
    for code in codes:
        match = re.search(r"(\d+)", str(code))
        if match:
            found.append(int(match.group(1)))
    return found


def star_number(names, traditional):
    pattern = re.compile("^" + re.escape(traditional) + "(增?)(" + NUMERAL + "+)$")
    best = 0
    for name in names:
        match = pattern.match(NOTE.sub("", name).strip())
        if match and not match.group(1):
            best = max(best, number(match.group(2)))
    return best


def named_asterisms(name):
    """The asterisms this Chinese name belongs to: the name itself, or the name plus a number, never 增."""
    cleaned = NOTE.sub("", str(name)).strip()
    found = []
    if not cleaned:
        return found
    for qid, (traditional, simplified, *_) in ASTERISMS.items():
        for form in (traditional, simplified):
            if cleaned == form:
                found.append(qid)
                break
            match = re.match("^" + re.escape(form) + "(增?)(" + NUMERAL + "+)$", cleaned)
            if match and not match.group(1):
                found.append(qid)
                break
    return found


def load_members():
    lines = [json.loads(line) for line in MEMBERS.read_text(encoding="utf-8").splitlines() if line.strip()]
    if not lines or "dump" not in lines[0]:
        raise SystemExit("enclosure-asterism-stars.jsonl has no dump header")
    return lines[0], lines[1:]


def build():
    header, rows_in = load_members()
    where = positions()
    by_asterism = defaultdict(list)
    for row in rows_in:
        qids = [qid for qid in row.get("partOf") or [] if qid in ASTERISMS]
        if not qids:
            seen = set()
            for name in (row.get("labels") or []) + (row.get("aliases") or []):
                for qid in named_asterisms(name):
                    if qid not in seen:
                        seen.add(qid)
                        qids.append(qid)
        for qid in qids:
            by_asterism[qid].append(row)
    text = DATA.read_text(encoding="utf-8")
    body = re.search(r"CHINESE_ROWS = `(.*?)`;", text, re.S).group(1)
    existing = body.split("\n")
    used = {line.split("|")[0] for line in existing}
    names = {line.split("|")[1] for line in existing}
    added = []
    for qid, (traditional, simplified, pinyin, english, part) in ASTERISMS.items():
        if traditional in names:
            continue
        members = by_asterism.get(qid, [])
        held = {}
        numbered = {}
        for member in members:
            n = star_number((member.get("labels") or []) + (member.get("aliases") or []), traditional)
            for hr in hr_of(member.get("hr") or []):
                if hr in where and hr not in held:
                    held[hr] = n
                    numbered[hr] = max(numbered.get(hr, 0), n)
        if not held:
            # The dump pass kept the asterism item and no catalogue member. Do not invent stars.
            print(f"skipped {traditional} ({qid}): no Bright Star Catalogue star in the extract", file=sys.stderr)
            continue
        largest = max([star_number((m.get("labels") or []) + (m.get("aliases") or []), traditional) for m in members] + [0])
        star_items = [m for m in members if STAR in (m.get("p31") or []) or m.get("hr")]
        missing = max(0, largest - len(held), len(star_items) - len(held))
        limit = LINK_DEGREES
        found = groups(list(held), where, limit)
        while any(spread(group, where) >= SPREAD_DEGREES for group in found) and limit > 5:
            limit -= 5
            found = groups(list(held), where, limit)
        base = plain(pinyin)
        for group in found:
            if spread(group, where) >= SPREAD_DEGREES:
                raise SystemExit(f"{traditional} still spreads {spread(group, where):.0f} degrees")
            ident, n = base, 1
            while ident in used:
                n += 1
                ident = f"{base}-{n}"
            used.add(ident)
            chains = runs(tree(group, where)) or [[group[0]]]
            covered = {h for chain in chains for h in chain}
            chains += [[h] for h in group if h not in covered]
            order = []
            for chain in chains:
                for hr in chain:
                    if hr not in order:
                        order.append(hr)
            numbers = " ".join(str(numbered.get(hr, 0)) for hr in order)
            chain_text = ";".join("-".join(str(h) for h in chain) for chain in chains)
            added.append("|".join([ident, traditional, simplified, pinyin, english, "", part, str(missing), chain_text, numbers]))
    if not added:
        raise SystemExit("no enclosure asterism was added")
    # The read date of this extract joins the header the parts script keeps.
    note = text.split("CHINESE_ROWS", 1)[0]
    if header.get("read") and header["read"] not in note:
        note = note.replace(
            "read 2026-11-09; read again with the star numbers 2026-11-12.\n",
            "read 2026-11-09; read again with the star numbers 2026-11-12. The enclosure asterisms' member stars were read from the Wikidata dump of " + header["read"] + " (see NOTICE.md).\n",
        )
    out = note + "CHINESE_ROWS = `" + "\n".join(existing + added) + "`;\n"
    return out, added


def main():
    text, added = build()
    if "--check" in sys.argv:
        sys.exit(0 if DATA.read_text(encoding="utf-8") == text else 1)
    DATA.write_text(text, encoding="utf-8")
    print(f"{len(added)} rows")
    for row in added:
        print(row.split("|")[1], row.split("|")[0], row.split("|")[8])


if __name__ == "__main__":
    main()

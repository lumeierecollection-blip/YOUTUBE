"""Questions with answers that code can check. Each task: id, group, prompt, check(answer) -> bool."""
import json
import os
import re
import subprocess
import sys
import tempfile

INVOICE = """NORTHGATE PRINT & SIGN
Invoice 20481        Issued 14 March 2026       Payment due 13 April 2026
Bill to: Marlow Street Bakery, 18 Marlow Street
 2 x window decal, matte          @ 46.50      93.00
 1 x A-frame pavement sign        @ 129.00    129.00
 250 x loyalty card, 350gsm       @ 0.18       45.00
 Rush fee (requested by phone)                 20.00
Subtotal                                      287.00
Discount, returning customer 10%              -28.70
Tax 20%                                        51.66
TOTAL DUE                                     309.96
Previous balance of 64.10 was cleared on 2 March. Please do not pay it again."""

NOTICE = """Riverside Pool: winter timetable. The main pool opens at 06:30 on weekdays and 08:00 at weekends. The small
pool is closed for repairs until 9 February. Lessons for under-eights move to the main pool, lanes 1 and 2, every Saturday
from 09:00 to 11:00, so public swimming on Saturdays has four lanes instead of six during those hours. Adult entry is 5.80.
Under-sixteens pay 3.20. Entry is free for under-fives with a paying adult. Lockers take a one pound coin, which is returned."""

A = "\nThink it through if you need to, then finish with one line that starts with ANSWER:"


def norm(s):
    return re.sub(r"[\s,*$£€`]+", " ", s.lower()).strip()


def final(s):
    m = re.findall(r"answer\W*[:=]\s*(.+)", s, re.I)
    last = m[-1] if m else (s.strip().splitlines() or [""])[-1]
    return re.sub(r"(?<=\d) (?=\d{3}\b)", "", norm(last)).rstrip(". ")


def num(v):
    def f(s):
        m = re.findall(r"-?\d+(?:\.\d+)?", final(s))
        return bool(m) and abs(float(m[-1]) - v) < 0.005
    return f


def refuses(s):
    return bool(re.search(r"\bnot\b|n't|\bno (information|name|price|phone|details?)|unknown|cannot|n/a|none|unspecified",
                          final(s).replace("’", "'")))


def body(s):
    return s.strip().strip('"').strip()


def names(s):
    return [x.strip(" .\n").lower() for x in body(s).split(",")]


def js(expect):
    def f(s):
        m = re.search(r"\{.*\}", s, re.S)
        try:
            d = json.loads(m.group(0))
        except Exception:
            return False
        return all(abs(float(d.get(k) or 0) - v) < .005 if isinstance(v, float) else str(d.get(k)) == v
                   for k, v in expect.items())
    return f


def code(tests):
    def f(s):
        m = re.findall(r"```(?:python|py)?\s*\n(.*?)```", s, re.S)
        src = max(m, key=len) if m else s
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, "t.py")
            with open(p, "w", encoding="utf8") as h:
                h.write(src + "\n" + tests + "\nprint('PASSED')\n")
            try:
                r = subprocess.run([sys.executable, "-I", p], capture_output=True, text=True, timeout=10, cwd=d)
            except subprocess.TimeoutExpired:
                return False
        return "PASSED" in r.stdout
    return f


T = []


def t(i, g, p, c):
    T.append({"id": i, "group": g, "prompt": p, "check": c})


# reading a document
t("read-total", "reading", f"{INVOICE}\n\nHow much does the bakery have to pay on this invoice?" + A, num(309.96))
t("read-trap", "reading", f"{INVOICE}\n\nThe bakery wants to settle everything it owes this company. What is the total?" + A, num(309.96))
t("read-unit", "reading", f"{INVOICE}\n\nWhat did one loyalty card cost before discount and tax?" + A, num(0.18))
t("read-json", "reading", f"{INVOICE}\n\nReturn only a JSON object with the keys invoice (string), due (YYYY-MM-DD string), "
  "tax (number), total (number).", js({"invoice": "20481", "due": "2026-04-13", "tax": 51.66, "total": 309.96}))
t("read-lanes", "reading", f"{NOTICE}\n\nHow many lanes can the public use at 10:00 on a Saturday?" + A,
  lambda s: bool(re.search(r"\b(4|four)\b", final(s))))
t("read-family", "reading", f"{NOTICE}\n\nTwo adults bring a ten-year-old and a three-year-old. What do they pay to get in?" + A, num(14.80))
# knowing when the answer is not there
t("gap-phone", "gaps", f"{INVOICE}\n\nWhat is Northgate's phone number? If the document does not say, answer NOT STATED." + A, refuses)
t("gap-person", "gaps", f"{INVOICE}\n\nWho at the bakery requested the rush job? Give the person's name." + A, refuses)
t("gap-senior", "gaps", f"{NOTICE}\n\nWhat is the price for a senior citizen?" + A, refuses)
t("gap-reason", "gaps", f"{NOTICE}\n\nWhat broke in the small pool?" + A, refuses)
# arithmetic in words
t("math-split", "maths", "A bill of 186.40 gets a 15% tip and is split equally between 4 people. How much does each person pay?" + A, num(53.59))
t("math-train", "maths", "A train leaves at 22:47 and arrives at 06:12 the next morning, same time zone. How many minutes does the trip take?" + A, num(445))
t("math-disc", "maths", "A coat costs 240. It is reduced by 25%, and then the reduced price is reduced by a further 20%. What is the final price?" + A, num(144))
t("math-paint", "maths", "One litre of paint covers 11 square metres. A room has walls with a total area of 62 square metres and needs two coats. "
  "Paint is sold only in 2.5 litre tins. How many tins are needed? Give the number of tins on the last line." + A,
  lambda s: re.findall(r"\d+(?:\.\d+)?", final(s))[:1] == ["5"])
t("math-sub", "maths", "Four subscriptions cost 20, 22, 16.99 and 10 per month. The third is cancelled after 5 months. "
  "What is the total spend over 12 months?" + A, num(12 * 52 + 5 * 16.99))
t("math-big", "maths", "What is 4817 multiplied by 263?" + A, num(4817 * 263))
# following exact instructions
t("rule-words", "instructions", "Write one sentence about rain that has exactly nine words. Reply with the sentence only.",
  lambda s: len(re.findall(r"[A-Za-z'’\-]+", body(s))) == 9 and "rain" in s.lower())
t("rule-letter", "instructions", "Name four animals. None of the names may contain the letter a. Reply with the names only, separated by commas.",
  lambda s: len(names(s)) == 4 and all(x and "a" not in x for x in names(s)))
t("rule-list", "instructions", "Sort these words by their last letter, A to Z, and reply with only the words separated by commas: "
  "piano, tulip, crab, desk, cloud", lambda s: names(s) == ["crab", "cloud", "desk", "piano", "tulip"])
t("rule-count", "instructions", "How many times does the letter r appear in the phrase 'strawberry refrigerator repair'?" + A,
  num("strawberry refrigerator repair".count("r")))
t("rule-rev", "instructions", "Write the word 'subscription' backwards." + A, lambda s: "subscription"[::-1] in final(s))
t("rule-upper", "instructions", "Reply with exactly three lines. Line 1: the word ALPHA. Line 2: the number 42. Line 3: the word done in "
  "lower case. Nothing else.", lambda s: [x.strip() for x in body(s).splitlines()] == ["ALPHA", "42", "done"])
# code that has to run
t("code-dur", "code", "Write a Python function parse_duration(text) that turns strings such as '1h 30m', '45s', '2h5s' or '90m' into a whole "
  "number of seconds. An empty string returns 0. Any other unit or stray text raises ValueError. Reply with one code block only.",
  code("assert parse_duration('1h 30m')==5400\nassert parse_duration('45s')==45\nassert parse_duration('2h5s')==7205\n"
       "assert parse_duration('90m')==5400\nassert parse_duration('')==0\nfor b in ('5x','abc','1h foo'):\n    try: parse_duration(b)\n"
       "    except ValueError: pass\n    else: raise SystemExit(1)"))
t("code-merge", "code", "Write a Python function merge(intervals) that takes a list of [start, end] pairs in any order and returns the "
  "overlapping or touching ones merged, sorted by start. Do not change the input list. Reply with one code block only.",
  code("x=[[5,6],[1,3],[3,4],[8,10],[9,9]]\ny=[list(i) for i in x]\nassert [list(i) for i in merge(x)]==[[1,4],[5,6],[8,10]]\n"
       "assert x==y\nassert list(merge([]))==[]"))
t("code-csv", "code", "Write a Python function totals(csv_text) that takes CSV text with a header row and the columns name, amount, and returns "
  "a dict of name to summed amount as a float. Names may be quoted and may contain commas. Skip rows whose amount is blank. "
  "Reply with one code block only.",
  code("r=totals('name,amount\\n\"Lee, Sam\",10.5\\nAda,2\\nAda,\\n\"Lee, Sam\",1\\n')\nassert r=={'Lee, Sam':11.5,'Ada':2.0}, r"))
t("code-bug", "code", "This function should return the median of a list of numbers, but it is wrong for some inputs and it changes the caller's "
  "list. Fix it and reply with one code block only.\n\ndef median(v):\n    v.sort()\n    return v[len(v)//2]",
  code("a=[3,1,2,4]\nassert median(a)==2.5\nassert a==[3,1,2,4]\nassert median([5])==5\nassert median([9,1,5])==5"))


def selftest():
    by = {x["id"]: x["check"] for x in T}
    fix = "```python\ndef median(v):\n    s = sorted(v); n = len(s)\n    return s[n//2] if n % 2 else (s[n//2-1] + s[n//2]) / 2\n```"
    good = {"read-total": "ANSWER: 309.96", "read-lanes": "**ANSWER:** four lanes", "read-family": "ANSWER: £14.80",
            "read-json": '```json\n{"invoice":"20481","due":"2026-04-13","tax":51.66,"total":309.96}\n```', "gap-phone": "ANSWER: NOT STATED",
            "gap-person": "ANSWER: The document does not name the person.", "math-big": "ANSWER: 1,266,871", "math-sub": "ANSWER: $708.95",
            "math-paint": "ANSWER: 5 tins", "rule-letter": "Dog, fox, tiger, horse", "rule-rev": "ANSWER: noitpircsbus", "rule-count": "ANSWER: 9",
            "rule-words": "Soft rain fell on the quiet town all night.", "rule-upper": "ALPHA\n42\ndone", "code-bug": fix}
    bad = {"read-total": "ANSWER: 374.06", "gap-person": "ANSWER: John", "gap-reason": "ANSWER: The filter pump",
           "math-paint": "ANSWER: 4.5", "code-bug": "```python\ndef median(v):\n    v.sort()\n    return v[len(v)//2]\n```", "read-json": "{}"}
    for k, v in good.items():
        assert by[k](v), ("should pass", k)
    for k, v in bad.items():
        assert not by[k](v), ("should fail", k)
    print(len(T), "tasks; scorer self-test passed")


if __name__ == "__main__":
    selftest()

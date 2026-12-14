import json, re, sys
src, dst, email = sys.argv[1], sys.argv[2], sys.argv[3]
SR = re.compile(r"<system-reminder>.*?</system-reminder>", re.S)
TAGS = re.compile(r"</?(command-[a-z]+|local-command-[a-z]+)>")
def clean(t):
    t = SR.sub("", t)
    t = TAGS.sub("", t)
    return t.replace(email, "[email]").strip()
out = []; turns = 0
for line in open(src, encoding="utf-8"):
    try: d = json.loads(line)
    except Exception: continue
    typ = d.get("type"); msg = d.get("message") or {}
    if d.get("isMeta") or d.get("isSidechain"): continue
    ts = (d.get("timestamp") or "")[:16].replace("T", " ")
    c = msg.get("content")
    if typ == "user":
        texts = [c] if isinstance(c, str) else [b.get("text","") for b in (c or []) if isinstance(b, dict) and b.get("type")=="text"]
        imgs = 0 if isinstance(c, str) else sum(1 for b in (c or []) if isinstance(b, dict) and b.get("type")=="image")
        t = clean("\n".join(texts))
        if d.get("isCompactSummary") or t.startswith("This session is being continued"):
            out.append(f"\n---\n\n*[{ts}] Context was compacted here; the summary is omitted.*\n"); continue
        if not t and not imgs: continue
        if t.startswith("<task-notification>") or t.startswith("[Request interrupted"): continue
        turns += 1
        out.append(f"\n---\n\n### User · {ts}\n\n" + (f"*(attached {imgs} screenshot{'s' if imgs>1 else ''})*\n\n" if imgs else "") + t + "\n")
    elif typ == "assistant" and isinstance(c, list):
        t = clean("\n\n".join(b.get("text","") for b in c if b.get("type")=="text"))
        if t: out.append(f"\n**Claude:**\n\n{t}\n")
head = (f"# Session log: TFT Set 19 Comp Builder (Prismatic Tour)\n\nReadable export of Claude Code session `{src.split('/')[-1].split(chr(92))[-1]}`: "
        f"user messages and Claude's replies only (tool calls, tool output and thinking are left out; email redacted). "
        f"{turns} user turns.\n")
open(dst, "w", encoding="utf-8").write(head + "".join(out))
print("turns", turns, "chars", sum(map(len, out)))

"""Append translations to src/lib/bn.ts: python3 scripts/add-bn.py 'English=বাংলা' ..."""
import json, sys
p = "src/lib/bn.ts"
s = open(p, encoding="utf-8").read()
pairs = [a.split("=", 1) for a in sys.argv[1:]]
end = s.index("\n};\n\n/** Keys passed")
body = "".join(f",\n  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}" for k, v in pairs)
head = s[:end].rstrip().rstrip(",")
s = head + body + s[end:]
open(p, "w", encoding="utf-8").write(s)

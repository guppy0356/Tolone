"""ノードへの依頼文を作る。prompts/<名前>.md の {{ }} を埋めて、標準出力に出す。

    python3 build.py <名前> キー=値 ...

名前は theme、backend、frontend、implementation、evaluation のどれか。
埋まっていない {{ }} が残ると失敗する。
"""
import os
import re
import sys

name = sys.argv[1]
text = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "prompts", name + ".md")).read().rstrip("\n")
for arg in sys.argv[2:]:
    key, value = arg.split("=", 1)
    text = text.replace("{{" + key + "}}", value)
left = re.findall(r"\{\{.*?\}\}", text)
if left:
    sys.exit(f"埋まっていない所がある: {left}")
sys.stdout.write(text)

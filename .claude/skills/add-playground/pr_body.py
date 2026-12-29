"""Draft PR の本文のうち、ノードの文書から写す部分を作って、標準出力に出す。

    python3 pr_body.py theme=<ID> frontend=<ID> implementation=<ID>
    python3 pr_body.py --check

ID は tote の文書の ID。進行役が手で写すと要約や直しが混ざるので、スクリプトでそのまま写す。
"""
import json
import subprocess
import sys

# 写す節。(ノードの名前, 文書の中の見出し, PR の本文での見出し)
SECTIONS = [
    ("frontend", "ガイドで決まらなかった所", "ガイドで決まらなかった所（frontend）"),
    ("implementation", "ガイドで決まらなかった所", "ガイドで決まらなかった所（implementation）"),
    ("implementation", "確かめられなかった受け入れ条件", "確かめられなかった受け入れ条件"),
]


def section(text, heading):
    """`## heading` の次の行から、次の `## ` の手前までを返す。見出しが無ければ None。"""
    # ponytail: コードブロックの中の `## ` も見出しとして数える。写す節にコードブロックを書かせるようになったら直す。
    found, inside, lines = False, False, []
    for line in text.splitlines():
        if line.startswith("## "):
            inside = line[3:].strip() == heading
            found = found or inside
        elif inside:
            lines.append(line)
    return "\n".join(lines).strip() if found else None


def show(doc_id):
    out = subprocess.run(["tote", "show", doc_id], capture_output=True, text=True, check=True).stdout
    return json.loads(out)["data"]["content"]


def check():
    text = "## 設計メモ\n\nメモ\n\n## ガイドで決まらなかった所\n\n- 機能: 予約\n- 候補: A、B\n\n## 足した依存\n\nなし\n"
    assert section(text, "ガイドで決まらなかった所") == "- 機能: 予約\n- 候補: A、B"
    assert section(text, "足した依存") == "なし"
    assert section(text, "無い見出し") is None
    print("ok")


def main():
    ids = dict(arg.split("=", 1) for arg in sys.argv[1:])
    missing = [name for name in ("theme", "frontend", "implementation") if name not in ids]
    if missing:
        sys.exit(f"ID が足りない: {missing}")
    docs = {name: show(doc_id) for name, doc_id in ids.items()}
    parts = []
    for name, heading, title in SECTIONS:
        body = section(docs[name], heading)
        if body is None:
            sys.exit(f"{name}.md に「## {heading}」が無い")
        parts.append(f"## {title}\n\n{body}")
    parts.append("---\n\n" + docs["theme"].strip())
    sys.stdout.write("\n\n".join(parts) + "\n")


if __name__ == "__main__":
    check() if sys.argv[1:] == ["--check"] else main()

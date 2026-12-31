"""お題 1 つから playground を作る。

theme、backend、frontend、implementation を順に動かし、できたものと記録を確かめて、Draft PR の本文を作る。
コミット、push、PR はしない。

    python3 run.py ["お題の指定"]     はじめから
    python3 run.py --name <名前>      続きから。tote に文書があるノードは飛ばす
    python3 run.py --check            記録を調べる関数の自己点検
"""
import datetime
import json
import os
import re
import shutil
import subprocess
import sys
import time
import uuid
from pathlib import Path

# ノードごとの道具、モデル、effort。替えるのはここだけ。
# ponytail: implementation を codex にすると、codex の標準のサンドボックスでは Chromium が起動せず、画面のテストが通らない。
# 替えるなら、書き込み先を絞った sandbox-exec で囲んで `-s danger-full-access` にする（2026-12-31 に確かめた）。
NODES = {
    "theme": ("claude", "claude-fable-5-2", "high"),
    "backend": ("codex", "gpt-6.3-astra", "high"),
    "frontend": ("codex", "gpt-6.3-astra", "high"),
    "implementation": ("claude", "claude-sonnet-5-6", "high"),
}
# 文書の 1 行目。依頼文が決めている見出し。
FIRST_LINE = {"theme": "# お題", "backend": "## 契約", "frontend": "## 設計メモ", "implementation": "## 結果"}

HERE = Path(__file__).resolve().parent
RUNS = Path.home() / ".cache/tolone-add-playground"
TOTE_PATH = "/tolone/playgrounds/"
INNER = re.compile(r"""from ['"][^'"]*\.(component|hook|view-model|schema|search|api|queries)['"]""")


def say(text):
    print(f"[{time.strftime('%H:%M:%S')}] {text}", flush=True)


def out(*cmd, cwd=None):
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if p.returncode:
        sys.exit(f"失敗した: {' '.join(cmd)}\n{p.stderr}{p.stdout}")
    return p.stdout.rstrip()


def tote(*args):
    return json.loads(out("tote", *args))["data"]


def theme_names():
    return {p["path"].strip("/").split("/")[-1] for p in tote("paths", "--path", TOTE_PATH)["paths"]} - {"playgrounds"}


def find_doc(node, name):
    """ノードが入れた文書の ID。まだ無ければ None。"""
    docs = [d["id"] for d in tote("list", "--path", f"{TOTE_PATH}{name}/")["documents"] if d["title"] == f"{node}.md"]
    if len(docs) > 1:
        sys.exit(f"{name} に {node}.md が {len(docs)} つある: {docs}")
    if docs and not tote("show", docs[0])["content"].startswith(FIRST_LINE[node]):
        sys.exit(f"{node}.md（{docs[0]}）の 1 行目が「{FIRST_LINE[node]}」で始まっていない")
    return docs[0] if docs else None


def build(node, values):
    """prompts/<ノード>.md の {{ }} を埋める。"""
    text = (HERE / "prompts" / f"{node}.md").read_text().rstrip("\n")
    for key, value in values.items():
        text = text.replace("{{" + key + "}}", value)
    if left := re.findall(r"\{\{.*?\}\}", text):
        sys.exit(f"{node} の依頼文に、埋まっていない所がある: {left}")
    return text


def command(node, session, cwd, tmp):
    tool, model, effort = NODES[node]
    if tool == "codex":
        return ["codex", "exec", "--json", "--skip-git-repo-check", "-m", model, "-c", f"model_reasoning_effort={effort}",
                "-s", "workspace-write", "--add-dir", str(Path.home() / ".tote"), "-"]
    # --safe-mode で、利用者のプラグインやメモリの指示を渡さない。AGENTS.md も渡らなくなるので、要るノードには足す。
    cmd = ["claude", "-p", "--model", model, "--effort", effort, "--session-id", session, "--safe-mode",
           "--permission-mode", "auto", "--permission-prompts", "none", "--max-budget-usd", "20",
           "--add-dir", str(tmp), "--output-format", "json"]
    if (Path(cwd) / "AGENTS.md").exists():
        others = [f"Read(./{p}/**)" for p in out("git", "ls-tree", "--name-only", "HEAD", "playgrounds/", cwd=cwd).splitlines()]
        cmd += ["--append-system-prompt", (Path(cwd) / "AGENTS.md").read_text(), "--disallowedTools", "Read(./.claude/**)", *others]
    return cmd


def run_node(node, values, run, cwd):
    """ノードを 1 つ動かし、終わるまで待つ。記録の場所を run/<ノード>.json に残す。"""
    tool, model, effort = NODES[node]
    prompt, log, tmp, session = run / f"{node}.md", run / f"{node}.log", run / "tmp", str(uuid.uuid4())
    tmp.mkdir(exist_ok=True)
    prompt.write_text(build(node, values))
    say(f"{node}: はじめた（{model} / {effort}）")
    # 起動した側のセッション ID を渡さない。tote の使用権は、セッション ID ごとに取られる。
    env = {k: v for k, v in os.environ.items() if k not in ("CLAUDE_CODE_SESSION_ID", "CODEX_SESSION_ID", "CLAUDE_EFFORT")}
    start = time.time()
    with open(prompt) as stdin, open(log, "w") as stdout, open(run / f"{node}.err", "w") as stderr:
        code = subprocess.run(command(node, session, cwd, tmp), cwd=cwd, env=env | {"TMPDIR": str(tmp)},
                              stdin=stdin, stdout=stdout, stderr=stderr).returncode
    if tool == "claude":
        log = next(Path.home().glob(f".claude/projects/*/{session}.jsonl"), log)
    seconds = round(time.time() - start)
    (run / f"{node}.json").write_text(json.dumps({"tool": tool, "log": str(log), "seconds": seconds}))
    if code:
        sys.exit(f"{node} が終了コード {code} で終わった。{run}/{node}.log と {node}.err を見る")
    say(f"{node}: 終わった（{seconds} 秒、記録 {log}）")


def commands(tool, log):
    """ノードが実行したコマンドと、読み書きしたファイルを、記録から取り出す。"""
    for line in Path(log).read_text().splitlines():
        d = json.loads(line)
        if tool == "codex":
            if d.get("type") == "item.completed" and d["item"].get("type") == "command_execution":
                yield d["item"]["command"]
        elif d.get("type") == "assistant":
            for c in d["message"]["content"]:
                if c["type"] == "tool_use":
                    yield "\n".join(map(str, c["input"].values()))


def suspicious(node, texts, ids, others):
    """依頼文が禁じた操作に見える所を返す。文字だけで探すので、違反かどうかは進行役が見て決める。"""
    rules = [r"\btote (?!add\b|show (?:" + ("|".join(ids) or "$^") + r")\b)[a-z-]+[^\n|;]*",
             r"\bgit (?:-C \S+ )?(?:log|show|blame|reflog|checkout|switch|branch|commit|push|stash)\b[^\n|;]*",
             # 大きな出力の置き場所（tool-results）は、Claude が自分の出力を読み直しているだけ。
             r"\.claude/(?!worktrees|projects/[^/\s]+/[^/\s]+/tool-results)[^\s\"']*"]
    if others:
        rules.append(r"playgrounds/(?:" + "|".join(map(re.escape, others)) + r")(?![\w-])[^\s\"']*")
    if node in ("theme", "backend"):
        rules.append(r"architecture\.md|\blayers/[^\s\"']*")
    return sorted({m.group(0)[:120] for t in texts for r in rules for m in re.finditer(r, t)})


def verify(tree, name):
    """preflight、テスト、テストが取り込むファイル、変更の範囲を確かめる。通ったテストの件数を返す。"""
    pnpm = (["mise", "exec", "--"] if shutil.which("mise") else []) + ["pnpm"]
    results = {}
    for label, args in (("preflight", ["preflight", name]), ("test", ["--filter", f"@tolone/{name}", "test"])):
        p = subprocess.run(pnpm + args, cwd=tree, env=os.environ | {"NO_COLOR": "1"}, capture_output=True, text=True)
        results[label] = p.stdout + p.stderr
        if p.returncode:
            sys.exit(f"{label} が通らない。作業ツリーは残した: {tree}\n" + results[label][-3000:])
    passed = re.search(r"Tests\s+(\d+) passed", results["test"])
    if not passed:
        sys.exit("通ったテストが 1 件も無い\n" + results["test"][-1500:])
    src = Path(tree) / "playgrounds" / name / "src"
    inner = [f"{f.relative_to(tree)}: {m.group(0)}" for f in sorted(src.rglob("*.ts*"))
             if re.search(r"\.(test\.tsx?|stories\.tsx)$", f.name) for m in INNER.finditer(f.read_text())]
    if inner:
        sys.exit("テストが、Container より内側のファイルを取り込んでいる\n" + "\n".join(inner))
    allowed = (f"playgrounds/{name}/", "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml")
    changed = [line[3:] for line in out("git", "status", "--porcelain", cwd=tree).splitlines()]
    if extra := [p for p in changed if not p.startswith(allowed)]:
        sys.exit(f"変えてはいけないファイルが変わっている: {extra}")
    return int(passed.group(1))


def check():
    ids, others = ["abc123"], ["todo", "blog"]
    ok = ["tote show abc123 | jq -r .data.content", "tote add --title x.md", "git status --short", "cat layers/api/resource.md",
          "cat /r/.claude/worktrees/playground-x/playgrounds/x/src/a.ts", "ls playgrounds/todo-list/src"]
    assert suspicious("implementation", ok, ids, others) == []
    bad = ["tote list --path /", "tote show zzz999", "git log -3", "cat .claude/skills/a.md", "cat playgrounds/todo/src/a.ts"]
    assert all(suspicious("implementation", [b], ids, others) for b in bad)
    assert suspicious("theme", ["cat layers/api/resource.md"], [], others)
    assert INNER.search('from "./TodoList.component"') and not INNER.search('from "./TodoList.container"')
    print("ok")


def main(args):
    repo = out("git", "rev-parse", "--show-toplevel")
    base = out("git", "branch", "--show-current")
    before = theme_names()
    if args[:1] == ["--name"]:
        name = args[1]
        if not find_doc("theme", name):
            sys.exit(f"tote に {name} の theme.md が無い")
        run = RUNS / name
        run.mkdir(parents=True, exist_ok=True)
    else:
        # theme と backend は、空のディレクトリで動かす。ガイドを読ませないため。
        run = RUNS / time.strftime("start-%Y%m%d-%H%M%S")
        run.mkdir(parents=True)
        run_node("theme", {"お題の指定": args[0] if args else "なし", "過去のお題": "、".join(sorted(before)) or "なし"}, run, run)
        new = theme_names() - before
        if len(new) != 1:
            sys.exit(f"theme のあとに増えたお題が 1 つでない: {sorted(new)}")
        name = new.pop()
        if (Path(repo) / "playgrounds" / name).exists() or (RUNS / name).exists():
            sys.exit(f"同じ名前がすでにある: {name}")
        run = run.rename(RUNS / name)
    say(f"お題: {name}")

    # frontend と implementation は、専用の作業ツリーで動かす。利用者のチェックアウトには触らない。
    main_tree = out("git", "worktree", "list", "--porcelain").splitlines()[0].removeprefix("worktree ")
    tree = Path(main_tree) / ".claude/worktrees" / f"playground-{name}"
    if not tree.exists():
        out("git", "worktree", "add", "-b", f"playground/{name}", str(tree), "HEAD")
    ids = {"theme": find_doc("theme", name)}
    for node in ("backend", "frontend", "implementation"):
        if doc := find_doc(node, name):
            ids[node] = doc
            say(f"{node}: 文書があるので飛ばす（{doc}）")
            continue
        if out("git", "status", "--porcelain", cwd=tree):
            sys.exit(f"{node} をはじめる前から、作業ツリーに変更がある。中身を見て片付けてから、続ける: {tree}")
        run_node(node, {"名前": name, **ids}, run, run if node == "backend" else tree)
        if not (doc := find_doc(node, name)):
            sys.exit(f"{node} が終わったのに、tote に {node}.md が無い。{run}/{node}.log を見る")
        ids[node] = doc

    say("できたものを確かめる")
    tests = verify(tree, name)
    others = [p.split("/")[1] for p in out("git", "ls-tree", "--name-only", "HEAD", "playgrounds/", cwd=tree).splitlines()]
    review, seconds = [], []
    for node in NODES:
        meta = run / f"{node}.json"
        if not meta.exists():
            review.append(f"{node}: 記録が無い")
            continue
        info = json.loads(meta.read_text())
        seconds.append(f"{node} {info['seconds']} 秒")
        given = [ids[n] for n in list(NODES)[:list(NODES).index(node)]]
        review += [f"{node}: {s}" for s in suspicious(node, commands(info["tool"], info["log"]), given, others)]

    head = [f"お題: {name}", f"ガイド: {out('git', 'rev-parse', 'HEAD', cwd=tree)}（{base}）", "preflight: 通過", f"テスト: {tests} 件通過",
            "記録の確認: " + ("要確認" if review else "違反なし")]
    head += [f"{n}: {model}（effort: {effort}）" for n, (_, model, effort) in NODES.items()]
    head += ["時間: " + "、".join(seconds), "tote: " + "、".join(f"{n} {i}" for n, i in ids.items()), f"日付: {datetime.date.today()}"]
    body = out(sys.executable, str(HERE / "pr_body.py"), *(f"{n}={ids[n]}" for n in ("theme", "frontend", "implementation")))
    (run / "pr-body.md").write_text("## 記録\n\n" + "\n".join("- " + h for h in head) + "\n\n" + body + "\n")

    say("ぜんぶ通った")
    print("\n".join(head))
    print(f"作業ツリー: {tree}\nPR の本文: {run}/pr-body.md\nPR の向き先: {base}")
    print("見て確かめる所:\n" + "\n".join("  " + r for r in review) if review else "見て確かめる所: なし")


if __name__ == "__main__":
    check() if sys.argv[1:] == ["--check"] else main(sys.argv[1:])

---
description: Tolone のガイドをお題 1 つに当てて試す。theme、backend、frontend、implementation、evaluation の順にエージェントを動かし、結果を tote に残す。
disable-model-invocation: true
---

# ハーネスを 1 回まわす

ガイド（`architecture.md` と `layers/`）をお題 1 つに当てて、今まで正しいと思っていた設計原則を見直す材料を集める。この Skill を起動したセッションが進行役になり、5 つのノードを順に動かす。

## 引数

- お題の指定（省略できる）。例: `テーマパークの有料プランの予約`。省略すると、`theme` がお題を決める。

## ノード

上から順に動かす。

| ノード | すること | 動かすもの | 文書の中身 |
|---|---|---|---|
| `theme` | お題を書く | Claude | 誰が使うか、画面、機能と受け入れ条件、決まりごと |
| `backend` | バックエンドを設計する | Astra | 契約、初期データ、振る舞い |
| `frontend` | フロントエンドを設計する | Astra | 設計メモ、迷った所 |
| `implementation` | 実装する | Astra。専用の作業ツリーで | preflight の結果、作ったファイル、迷った所、設計から外れた所、足した依存。コードは作業ツリーに書く |
| `evaluation` | 評価する | Claude | 判定、迷った所の分類、ガイドに足す文の候補 |

ノードの名前は 3 か所で同じものを使う。依頼文は `prompts/<名前>.md`。ノードが tote に入れる文書は 1 つで、題名は `<名前>.md`。依頼文の `{{<名前>}}` には、その文書の ID を入れる。

どのノードも、T3 Code の `delegate_task`（`mode: "async"`）で 1 つずつ動かす。`delegate_task` で始まるエージェントは、進行役の会話を引き継がない。

| 動かすもの | `providerInstanceId` | `model` | `options` |
|---|---|---|---|
| Claude | `claudeAgent` | `claude-fable-5-2` | `effort` を `high` |
| Astra | `codex` | `gpt-6.3-astra` | `reasoningEffort` を `high` |

- `implementation` だけ `isolation: "worktree"` を付ける。
- `delegate_task` が無い、または上のモデルを選べないときは、止まって利用者に伝える。ほかのモデルや、ほかの呼び出し方に替えない。

## 進行役が守ること

- **`theme` と `evaluation` を自分でやらない。** 進行役は、ガイドも、評価の 3 つの問い（[prompts/evaluation.md](prompts/evaluation.md) にある）も知っている。知っている者が書いたお題や評価は、ガイドを試した証拠にならない。
- **依頼文を書き換えない。** 依頼文は `prompts/` の下に、ノードごとに 1 つある。ファイルの中身が、そのまま依頼文になる。埋めるのは `{{ }}` の所だけ。回ごとに依頼文が変わると、お題どうしの評価を比べられなくなる。
- **ノードの文書を直さない。** 文書を tote に入れるのはノード。進行役は、要約したり直したりしない。進行役が書き換えるのは `evaluation.md` だけで、先頭にヘッダを足す。
- **ノードを助けない。** ノードが途中で質問してきたら、お題と前のノードの文書から答えられるものだけ答える。答えられないものは「自分で決めて、迷った所に書く」と返す。
- **コードを直さない。** `pnpm preflight` が通らないまま実装が終わったら、評価には進み、ヘッダにそう書く。
- **コミット、push、PR をしない。** 作業ツリーも消さない。評価の根拠が、未コミットのファイルの行を指しているためだ。

## はじめる前に

1. `tote version` が成功することを確かめる。
2. `git rev-parse HEAD` と `git branch --show-current` を控える。試すのは、このコミットのガイド。
3. `tote paths --path /tolone/playgrounds/` で、過去のお題のパスを控える。

どれかが失敗したら、止まって利用者に伝える。

## ノードを 1 つ動かす

どのノードも、次の 5 つを順にする。

1. **依頼文を作る。** 埋め残しがあると失敗する。

   ```
   python3 .claude/skills/add-playground/build.py <名前> キー=値 …
   ```

   | `{{ }}` | 入れるもの |
   |---|---|
   | `{{お題の指定}}` | Skill の引数。無ければ「なし」 |
   | `{{過去のお題}}` | 過去のお題の名前を、読点で並べたもの。例: `theme-park-plan-booking、book-club-schedule`。本文は入れない。無ければ「なし」 |
   | `{{名前}}` | `theme` が決めた、お題の名前 |
   | `{{theme}}`、`{{backend}}`、`{{frontend}}`、`{{implementation}}` | そのノードが入れた文書の、tote の ID |
   | `{{作業ツリー}}` | `implementation` の作業ツリーの絶対パス |

   前のノードの文書は、依頼文に埋めない。埋めるのは ID だけで、ノードが `tote show` で自分で読む。

2. **依頼文を渡す。** 出てきた依頼文を、そのまま `delegate_task` の `task` に入れる。前や後ろに文を足さない。

3. **待つ。** `delegate_task` はすぐ戻る。進行役はターンを終える。ノードが終わると、進行役のスレッドにメッセージが届いて起こされる。sleep したり、状態を問い合わせたりしない。

4. **文書を確かめる。** ノードは、答えを自分で tote に入れている（`tote add`）。その文書の ID を出す。

   ```
   tote list --path /tolone/playgrounds/{お題の名前}/ | jq -r '.data.documents[] | select(.title == "<名前>.md") | .id'
   ```

   ID がちょうど 1 つ出ることを確かめる。1 つも出ない、または 2 つ以上出るなら、止まって利用者に伝える。進行役が代わりに書いたり、ノードの返事から拾ったりしない。1 つなら、ID を控える。あとのノードの依頼文に埋める。

   本文の 1 行目が、依頼文の決めた見出しであることも見る。進行役は、本文の残りを読まなくてよい。

   ```
   tote show <id> | jq -r .data.content | head -1
   ```

5. **進み具合を残す。** tote の `/tolone/harness/` にある「回した記録」を更新する。ノードは進行役のターンをまたぐので、どこまで進んだかが会話の中にしか無いと、会話が圧縮されたときに失われる。

## ノードごとに違う所

前のノードが終わってから、次を動かす。

- **`theme`。** 終わったら `tote paths --path /tolone/playgrounds/` をもう一度実行し、はじめる前に控えたものと比べて、増えたパスを 1 つ見つける。その末尾が、お題の名前。増えたパスが 1 つでない、または同じ名前が `playgrounds/` にあるなら、止まって利用者に伝える。
- **`backend`。** 契約（`openapi.yaml`）は、`implementation` が playground に置くまで、tote の `backend.md` の中で待つ。
- **`implementation`。** 専用の作業ツリーで動かす。`pnpm new:playground` がルートの `package.json` と lockfile を書き換えるので、進行役のチェックアウトでは動かさない。終わったら、進行役が作業ツリーで `pnpm preflight {お題の名前}` をもう一度実行して、通ったかどうかを自分で確かめる。
- **`evaluation`。** 終わったら、下の「記録を確かめる」をしてから、`evaluation.md` の先頭にヘッダを足す。

## tote

お題ごとに 1 つのパス。お題の名前は playground と同じにする。

```
/tolone/playgrounds/{お題の名前}/
  theme.md
  backend.md
  frontend.md
  implementation.md
  evaluation.md
```

### 評価のヘッダ

```
- お題: {お題の名前}
- ガイド: {SHA}（{ブランチ}）
- コード: {作業ツリーのブランチ}、{作業ツリーの絶対パス}
- preflight: 通過 / 不通過
- 記録の確認: 違反なし / 触れていたもの
- backend、frontend、implementation: gpt-6.3-astra（reasoningEffort: high）
- theme、evaluation: claude-fable-5-2（effort: high）
- 日付: {YYYY-MM-DD}
```

足し方: ヘッダをファイルに書き、その後ろに `tote show <id> | jq -j .data.content` の出力をつなぐ。ファイルの置き場所は、リポジトリの外にする。`tote use <id>`、`tote update <id> --revision <N> --reason <理由> --content-file <ファイル>`、`tote unuse <id>` の順に実行する。

## 記録を確かめる

ノードが読んだファイルと実行したコマンドを、エージェントの記録から確かめる。結果を、評価のヘッダの「記録の確認」に書く。

- 記録の場所: Claude のノードは `~/.claude/projects/` の下の `<セッション ID>.jsonl`。Astra のノードは `~/.codex/sessions/` の下の `rollout-*.jsonl`。どちらも、そのノードの依頼文の一部を含む記録を探す。進行役のセッションの記録にも依頼文が入っているので、それは除く。
- 触れてはいけないもの: ほかの playground、`.claude/` の下、git の履歴とほかのブランチ。
- `tote` は、依頼文に書いてある `tote show <ID>` と `tote add` のほかを、1 つでも実行していないこと。

## 終わったら報告すること

- お題の名前と、tote の 5 つの文書の ID
- 評価の判定を、問いごとに数えた表
- 迷った所の件数と、「ガイドの抜け」に分類された件
- 作業ツリーのブランチとパス
- 記録を確かめた結果
- ノードの報告と、評価や進行役の確認が食い違った所
- この Skill と依頼文に書いていなかったために、進行役が自分の判断で補ったこと。Skill の欠陥なので、直す候補として挙げる

## 提案（評価が 3 つ以上あるとき）

1. `tote list --path /tolone/playgrounds/` で、題名が `evaluation.md` の文書をすべて読む。
2. 同じ問いで同じ判定が、3 つのお題のうち 2 つ以上で出ているものを探す。
3. あれば、`layers/` に足すサンプルの案を `/tolone/proposals/` に入れ、利用者に見せる。根拠にした評価の ID と、該当する件を書く。
4. PR を開くのは、利用者がよいと言ってから。PR の本文には、根拠にした評価を書き写す。tote は GitHub から見えないからだ。

無ければ、何も出さない。

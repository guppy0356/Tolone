---
description: Tolone のガイドだけを元に、お題 1 つからテスト付きで動く playground を作り、Draft PR にする。theme、backend、frontend、implementation の順にエージェントを動かす。
disable-model-invocation: true
---

# playground を 1 つ足す

ガイド（`architecture.md` と `layers/`）だけを元に、お題 1 つから、テスト付きで動く playground を作る。ガイドに文もサンプルも無くて、ノードが自分で決めた所は記録する。できた playground は Draft PR にする。この Skill を起動したセッションが進行役になり、4 つのノードを順に動かす。

この Skill は、設計の良し悪しを判定しない。作って、記録して、PR にする所まで。

## 引数

- お題の指定（省略できる）。例: `テーマパークの有料プランの予約`。省略すると、`theme` がお題を決める。

## ノード

上から順に動かす。

| ノード | すること | 動かすもの | 文書の中身 |
|---|---|---|---|
| `theme` | お題を書く | Claude | 誰が使うか、画面、機能と受け入れ条件、決まりごと |
| `backend` | バックエンドを設計する | Astra | 契約、初期データ、振る舞い |
| `frontend` | フロントエンドを設計する | Astra | 設計メモ、ガイドで決まらなかった所 |
| `implementation` | 実装して、画面のテストを書く | Astra。専用の作業ツリーで | preflight とテストの結果、作ったファイル、書いたテスト、確かめられなかった受け入れ条件、ガイドで決まらなかった所、設計から外れた所、足した依存。コードとテストは作業ツリーに書く |

ノードの名前は 3 か所で同じものを使う。依頼文は `prompts/<名前>.md`。ノードが tote に入れる文書は 1 つで、題名は `<名前>.md`。依頼文の `{{<名前>}}` には、その文書の ID を入れる。

どのノードも、T3 Code の `delegate_task`（`mode: "async"`）で 1 つずつ動かす。`delegate_task` で始まるエージェントは、進行役の会話を引き継がない。

| 動かすもの | `providerInstanceId` | `model` | `options` |
|---|---|---|---|
| Claude | `claudeAgent` | `claude-fable-5-2` | `effort` を `high` |
| Astra | `codex` | `gpt-6.3-astra` | `reasoningEffort` を `high` |

- `implementation` だけ `isolation: "worktree"` を付ける。
- テストを書くノードを分けないのは、Astra が自分のチェックアウトの外に書けないため（2026-12-29 に確かめた）。別のノードにすると、`implementation` の作業ツリーにテストを置けない。
- `delegate_task` が無い、または上のモデルを選べないときは、止まって利用者に伝える。ほかのモデルや、ほかの呼び出し方に替えない。

## 進行役が守ること

- **`theme` を自分でやらない。** 進行役は、ガイドを知っている。知っている者が書いたお題は、ガイドに合う形に寄る。
- **依頼文を書き換えない。** 依頼文は `prompts/` の下に、ノードごとに 1 つある。ファイルの中身が、そのまま依頼文になる。埋めるのは `{{ }}` の所だけ。回ごとに依頼文が変わると、playground どうしを比べられなくなる。
- **ノードの文書を直さない。** 文書を tote に入れるのはノード。進行役は、要約したり直したりしない。PR の本文に写すときも、スクリプトでそのまま写す。
- **ノードを助けない。** ノードが途中で質問してきたら、お題と前のノードの文書から答えられるものだけ答える。答えられないものは「自分で決めて、『ガイドで決まらなかった所』に書く」と返す。
- **コードを直さない。** `pnpm preflight` かテストが通らないままノードが終わったら、PR を作らずに止まり、利用者に伝える。作業ツリーは残す。
- **PR はドラフトで開く。** マージしない。

## はじめる前に

1. `tote version` が成功することを確かめる。
2. `gh auth status` が成功することを確かめる。
3. `git rev-parse HEAD` と `git branch --show-current` を控える。playground は、このコミットのガイドを元に作る。PR の向き先は、このブランチ。
4. `tote paths --path /tolone/playgrounds/` で、過去のお題のパスを控える。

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
   | `{{theme}}`、`{{backend}}`、`{{frontend}}` | そのノードが入れた文書の、tote の ID |

   前のノードの文書は、依頼文に埋めない。埋めるのは ID だけで、ノードが `tote show` で自分で読む。

2. **依頼文を渡す。** 出てきた依頼文を、そのまま `delegate_task` の `task` に入れる。前や後ろに文を足さない。

3. **待つ。** `delegate_task` はすぐ戻る。進行役はターンを終える。ノードが終わると、進行役のスレッドにメッセージが届いて起こされる。sleep したり、状態を問い合わせたりしない。

4. **文書を確かめる。** ノードは、答えを自分で tote に入れている（`tote add`）。その文書の ID を出す。

   ```
   tote list --path /tolone/playgrounds/{お題の名前}/ | jq -r '.data.documents[] | select(.title == "<名前>.md") | .id'
   ```

   ID がちょうど 1 つ出ることを確かめる。1 つも出ない、または 2 つ以上出るなら、止まって利用者に伝える。進行役が代わりに書いたり、ノードの返事から拾ったりしない。1 つなら、ID を控える。あとのノードの依頼文と、PR の本文に使う。

   本文の 1 行目が、依頼文の決めた見出しであることも見る。進行役は、本文の残りを読まなくてよい。

   ```
   tote show <id> | jq -r .data.content | head -1
   ```

5. **進み具合を残す。** tote の `/tolone/harness/` にある「回した記録」を更新する。ノードは進行役のターンをまたぐので、どこまで進んだかが会話の中にしか無いと、会話が圧縮されたときに失われる。

## ノードごとに違う所

前のノードが終わってから、次を動かす。

- **`theme`。** 終わったら `tote paths --path /tolone/playgrounds/` をもう一度実行し、はじめる前に控えたものと比べて、増えたパスを 1 つ見つける。その末尾が、お題の名前。増えたパスが 1 つでない、または同じ名前が `playgrounds/` にあるなら、止まって利用者に伝える。
- **`backend`。** 契約（`openapi.yaml`）は、`implementation` が playground に置くまで、tote の `backend.md` の中で待つ。
- **`implementation`。** 専用の作業ツリーで動かす。`pnpm new:playground` がルートの `package.json` と lockfile を書き換えるので、進行役のチェックアウトでは動かさない。終わったら、進行役が作業ツリーで次の 3 つを自分で確かめる。
  1. `pnpm preflight {お題の名前}` が通る。
  2. `pnpm --filter @tolone/{お題の名前} test` が通り、テストが 1 件以上ある。
  3. テストが、Container より内側のファイルを取り込んでいない。次のコマンドが何も出さないこと。

     ```
     grep -rnE "from ['\"][^'\"]*\.(component|hook|view-model|schema|search|api|queries)['\"]" playgrounds/{お題の名前}/src --include='*.test.ts' --include='*.test.tsx' --include='*.stories.tsx'
     ```

  どれかが満たされなければ、PR を作らずに止まり、利用者に伝える。実装した本人がテストも書くので、テストが内側の作りに寄っていないかは、進行役が道具で見る。

## tote

お題ごとに 1 つのパス。お題の名前は playground と同じにする。

```
/tolone/playgrounds/{お題の名前}/
  theme.md
  backend.md
  frontend.md
  implementation.md
```

## 記録を確かめる

ノードが読んだファイルと実行したコマンドを、エージェントの記録から確かめる。結果を、PR の本文の「記録の確認」に書く。

- 記録の場所: Claude のノードは `~/.claude/projects/` の下の `<セッション ID>.jsonl`。Astra のノードは `~/.codex/sessions/` の下の `rollout-*.jsonl`。どちらも、そのノードの依頼文の一部を含む記録を探す。進行役のセッションの記録にも依頼文が入っているので、それは除く。
- 触れてはいけないもの: ほかの playground、`.claude/` の下、git の履歴とほかのブランチ。
- `tote` は、依頼文に書いてある `tote show <ID>` と `tote add` のほかを、1 つでも実行していないこと。

## Draft PR にする

4 つのノードが終わり、preflight とテストが通り、記録を確かめたあとにする。コマンドの `<作業ツリー>` は、`implementation` の作業ツリーの絶対パス。

1. **変更の範囲を確かめる。** `git -C <作業ツリー> status --short` を見る。変更があってよいのは、`playgrounds/{お題の名前}/`、ルートの `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml` だけ。ほかにあれば、止まって利用者に伝える。

2. **本文を作る。** 下のヘッダをファイルに書き、その後ろにスクリプトの出力をつなぐ。ファイルの置き場所は、リポジトリの外にする。

   ```
   python3 .claude/skills/add-playground/pr_body.py theme=<ID> frontend=<ID> implementation=<ID>
   ```

   スクリプトは、ノードの文書から「ガイドで決まらなかった所」と「確かめられなかった受け入れ条件」を、書き換えずに写す。最後に、お題の全文を付ける。tote は GitHub から見えないので、あとで PR を読む人や Skill が使うものは、本文に写しておく。

   ```
   ## 記録

   - お題: {お題の名前}
   - ガイド: {SHA}（{ブランチ}）
   - preflight: 通過
   - テスト: 通過
   - 記録の確認: 違反なし / 触れていたもの
   - backend、frontend、implementation: gpt-6.3-astra（reasoningEffort: high）
   - theme: claude-fable-5-2（effort: high）
   - tote: theme {ID}、backend {ID}、frontend {ID}、implementation {ID}
   - 日付: {YYYY-MM-DD}
   ```

3. **コミットする。** ブランチの名前を `playground/{お題の名前}` に変えてから、すべてコミットする。

   ```
   git -C <作業ツリー> branch -m playground/{お題の名前}
   git -C <作業ツリー> add -A
   git -C <作業ツリー> commit -m "Add the {お題の名前} playground"
   ```

4. **push して、ドラフトで PR を開く。** 向き先は、はじめる前に控えたブランチ。

   ```
   git -C <作業ツリー> push -u origin playground/{お題の名前}
   gh pr create --draft --base <控えたブランチ> --head playground/{お題の名前} --title "Add the {お題の名前} playground" --body-file <本文のファイル>
   ```

5. **作業ツリーを掃除する。** push できたことを確かめてから消す。`git -C <作業ツリー> status -sb` の 1 行目に `ahead` が無く、ほかの行が無いこと。

   ```
   git worktree remove <作業ツリー>
   git branch -d playground/{お題の名前}
   ```

   どちらかが断られたら、`--force` や `-D` を付けずに止まり、利用者に伝える。

## 終わったら報告すること

- お題の名前と、Draft PR の URL
- tote の 4 つの文書の ID
- PR の本文にある「該当する文なし」の件数（`grep -c 該当する文なし <本文のファイル>`）
- 確かめられなかった受け入れ条件があれば、その件数
- 記録を確かめた結果
- ノードの報告と、進行役の確認が食い違った所
- この Skill と依頼文に書いていなかったために、進行役が自分の判断で補ったこと。Skill の欠陥なので、直す候補として挙げる

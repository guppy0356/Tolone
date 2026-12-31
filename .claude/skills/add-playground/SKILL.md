---
description: Tolone のガイドだけを元に、お題 1 つからテスト付きで動く playground を作り、Draft PR にする。theme、backend、frontend、implementation の順にエージェントを動かす。
disable-model-invocation: true
---

# playground を 1 つ足す

ガイド（`architecture.md` と `layers/`）だけを元に、お題 1 つから、テスト付きで動く playground を作る。ガイドに文もサンプルも無くて、ノードが自分で決めた所は記録する。できた playground は Draft PR にする。

`run.py` が 4 つのノードを順に動かし、できたものと記録を確かめて、PR の本文を作る。この Skill を起動したセッションが進行役になり、`run.py` を起動して、結果を見て、Draft PR を開く。

この Skill は、設計の良し悪しを判定しない。作って、記録して、PR にする所まで。

## ノード

| ノード | すること | 動く場所 |
|---|---|---|
| `theme` | お題を書く | 空のディレクトリ |
| `backend` | バックエンドを設計する | 空のディレクトリ |
| `frontend` | フロントエンドを設計する | 専用の作業ツリー |
| `implementation` | 実装して、画面のテストを書く | 専用の作業ツリー |

- 道具（`claude -p` か `codex exec`）、モデル、effort は、`run.py` の `NODES` にある。替えるのはそこだけ。
- 依頼文は `prompts/<ノード>.md`。ノードは答えを `tote` の `/tolone/playgrounds/{お題の名前}/<ノード>.md` に自分で入れ、次のノードは `tote show` で自分で読む。
- `theme` と `backend` を空のディレクトリで動かすのは、ガイドを読ませないため。ガイドを知っている者が書いたお題は、ガイドに合う形に寄る。
- ノードごとにセッションが分かれる。

## 進行役が守ること

- **ノードの仕事を代わりにしない。** お題を書かない。依頼文とノードの文書とコードを直さない。`run.py` が止まったら、理由を利用者に伝えて止まる。
- **ほかのモデルや、ほかの呼び出し方に替えない。** 選べないときは、止まって利用者に伝える。
- **PR はドラフトで開く。** マージしない。

## 手順

1. **はじめる前に確かめる。** `tote version`、`gh auth status`、`claude --version`、`codex --version` が成功すること。playground は、今のコミットのガイドを元に作る。PR の向き先は、今のブランチ。

2. **`run.py` をバックグラウンドで動かす。** 引数はお題の指定（例: `テーマパークの有料プランの予約`）。省略すると `theme` がお題を決める。30 分前後かかる。終わると知らされるので、sleep したり、状態を問い合わせたりしない。

   ```
   python3 .claude/skills/add-playground/run.py "<お題の指定>"
   ```

   途中で止まったら、理由を利用者に伝える。直してから続けるときは、次のコマンドを使う。文書がもう tote にあるノードは飛ばす。

   ```
   python3 .claude/skills/add-playground/run.py --name <お題の名前>
   ```

3. **「見て確かめる所」を見る。** 依頼文が禁じた操作（ほかの playground、`.claude/` の下、git の履歴とほかのブランチ、決めた以外の `tote`）に見える所が、文字だけで抜き出してある。ノードの記録で前後を読み、本当に触れたのかを決める。PR の本文の「記録の確認: 要確認」を、「違反なし」か、触れていたものに書き換える。

4. **コミットして、Draft PR を開く。** `<作業ツリー>`、`<PR の本文>`、`<向き先>` は、`run.py` の最後の出力にある。

   ```
   git -C <作業ツリー> add -A
   git -C <作業ツリー> commit -m "Add the {お題の名前} playground"
   git -C <作業ツリー> push -u origin playground/{お題の名前}
   gh pr create --draft --base <向き先> --head playground/{お題の名前} --title "Add the {お題の名前} playground" --body-file <PR の本文>
   ```

5. **作業ツリーを掃除する。** `git -C <作業ツリー> status -sb` の 1 行目に `ahead` が無く、ほかの行が無いことを確かめてから消す。断られたら、`--force` や `-D` を付けずに止まり、利用者に伝える。

   ```
   git worktree remove <作業ツリー>
   git branch -d playground/{お題の名前}
   ```

6. **記録を残す。** `run.py` の最後の出力と PR の URL を、tote の `/tolone/harness/` にある「回した記録」に足す。

## 終わったら報告すること

- お題の名前と、Draft PR の URL
- PR の本文にある「該当する文なし」の件数（`grep -c 該当する文なし <PR の本文>`）
- 確かめられなかった受け入れ条件があれば、その件数
- 「見て確かめる所」を見た結果
- この Skill に書いていなかったために、進行役が自分の判断で補ったこと。Skill の欠陥なので、直す候補として挙げる

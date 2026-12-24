[繁體中文](README.md) ｜ [English](README.en.md) ｜ **日本語**

# Unofficial LINE Claude Assistant

LINE のメッセージを Claude に読んでもらい、返信もまかせられます。送るメッセージは毎回先に見せてくれて、あなたが OK したものだけが送られます。

> **LINE や Anthropic の公式のものではありません。** この方法で LINE につなぐと、アカウントが制限・停止されることがあります。**まずはなくなっても困らないアカウントで試してください**。

## 1. インストール（最初の 1 回だけ）

プログラムとクラウドの環境を用意します。次からは不要です。

**用意するもの**：Chrome が入ったパソコン、Claude の有料アカウント（[使えるプラン](https://code.claude.com/docs/en/claude-code-on-the-web)）、[Claude in Chrome](https://claude.com/claude-in-chrome)。GitHub のアカウントがなくても大丈夫です。インストールの途中で作り方を案内します。

次の文を Claude in Chrome に貼り付けると、インストールして最初の会話まで開いてくれます。そのあと、下の「起動する」の手順 3 のとおり QR コードを読み取ってください。

<details>
<summary><b>インストール用の文を表示</b></summary>

```text
Unofficial LINE Claude Assistant のインストールを手伝ってください。確定ボタンを押す前には毎回教えてください。メールアドレス、パスワード、確認コード、ロボットでないことの確認が出てきたら、止まって私に入力させてください。
1. https://github.com を開く。アカウントがなければ https://github.com/signup を開いて私に登録させ、ログインしていなければログインさせる。
2. https://github.com/LightChang/unofficial-line-claude-assistant を開き、Fork ボタンの横の一覧で、私がもうコピーしているか確かめる。コピー済みならそれを使い、古いと表示されていたら「Sync fork」で更新する。まだなら「Fork」を押して、名前はそのままで私の GitHub にコピーする。
3. https://claude.ai/code を開く。GitHub との連携を求められたら画面のとおりに進め、アクセス範囲は「Only select repositories」を選んで、さっきコピーした unofficial-line-claude-assistant だけにチェックする。
4. 環境メニューを開く。line-assistant がすでにあれば手順 7 へ。なければ「Add environment」を選び、名前を line-assistant にして、リポジトリに unofficial-line-claude-assistant を追加する。
5. ネットワークアクセスは「Limited」を選び、許可するドメインに次の 4 行を貼り付け、「Allow package managers」にチェックを入れて「Done」を押す：
*.line-apps.com
*.line.naver.jp
*.line.me
*.line-scdn.net
6. 環境変数は空のまま「Add environment」を押す。
7. 新しい会話を開き、環境は line-assistant、リポジトリは unofficial-line-claude-assistant を選んで「LINE を設定して」と送る。Claude が返事を始めたらそこまでで大丈夫です。あとは自分でやります。
```

</details>

Claude in Chrome がない、または自分で一つずつ設定したい場合は[こちらの説明](docs/cloud.md)（繁體中文）を見てください。

## 2. 起動する（使うたび）

インストールが済んだら、毎回 3 ステップです：

1. [claude.ai/code](https://claude.ai/code) で新しい会話を開き、環境で `line-assistant` を選ぶ。
2. 「LINE にログインして」と送る。最初の起動には数分かかります。
3. **パソコンの画面**に出た QR コードをスマホの LINE で読み取る（スクリーンショットでは読み取れません）。PIN が出たらスマホで入力する。

ログインしたら「新しいメッセージはある？」のように、してほしいことをそのまま伝えてください。同じ会話ならふつう読み取り直しは不要で、新しい会話を開いたときだけもう一度読み取ります。

## そのほかの説明

| 知りたいこと | 見るところ |
|---|---|
| QR を読み取る前にプログラムが安全か確かめる（はじめてのときにおすすめ） | [安全チェック](docs/safety.ja.md) |
| しくみ、自分好みに変える方法 | [しくみと自分好みに変える方法](docs/about.ja.md) |
| 新しい版への更新、ログインできないとき | [クラウドの説明](docs/cloud.md)（繁體中文） |
| 設定、API、コマンドなどの技術的な内容 | [技術リファレンス](docs/reference.ja.md) |

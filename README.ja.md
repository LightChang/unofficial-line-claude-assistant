[繁體中文](README.md) ｜ [English](README.en.md) ｜ **日本語**

# Unofficial LINE Claude Assistant

Claude に LINE のメッセージ管理を任せられます。Claude Code のクラウド session でチャットの検索、メッセージの読み取り、返信の下書きを行い、送信はすべてあなたが確認してからです。自分のコンピューターで LINE の Web クライアントとして使うこともできます。

> **非公式プロジェクト**であり、LINE および Anthropic とは関係ありません。非公式の LINE API を使用しているため、アカウントの制限や停止につながる可能性があります。**まずサブアカウントで試してください**。

**クイックナビ**：[Claude Code クラウドで使う](#claude-code-クラウドで使う)｜[セキュリティの自己チェック](#セキュリティの自己チェックログイン前に一度推奨)｜[機能](#機能)｜[自分のコンピューターで実行する](#自分のコンピューターで実行する)｜[セキュリティ上の注意](#セキュリティ上の注意)｜[技術リファレンス](docs/reference.ja.md)｜[セキュリティポリシー](SECURITY.md)

## Claude Code クラウドで使う

自分のコンピューターは不要です。[claude.ai/code](https://claude.ai/code) のクラウド session で、Claude がチャットの検索、メッセージの読み取り、返信の下書きを行います（送信はすべて、あなたが確認してからです）。

1. このリポジトリを自分の GitHub アカウントに **Fork** します。
2. [claude.ai/code](https://claude.ai/code) で新しい session を開き、リポジトリに fork を選んで（一覧にない場合は画面の案内に従い Claude GitHub App にアクセスを許可）、「LINE を設定して」などのメッセージを送ります。
3. インストールは自動です。クラウド環境がまだ LINE への接続を許可していない場合（新しいアカウントの既定の環境はそうです）、Claude が環境の作成を一歩ずつ案内します（約 1 分）。以後の session ではその環境を選びます。
4. Claude から QR コードが届いたら、**パソコン**で claude.ai を開いて QR を表示し、スマートフォンの LINE でその画面を読み取ります（LINE はスマートフォンのスクリーンショットやアルバムから選んだ画像でのログインを受け付けません）。PIN が表示されたらスマートフォンで入力します。

同じ session 内では再度読み取る必要はありません。新しい session ごとに 1 回読み取りが必要です。

**更新**：GitHub の fork のページで **Sync fork** を押します。すでに開いている session では「最新版に更新して」と送ります。詳しくは [docs/cloud.md（更新）](docs/cloud.md#更新到新版)。

**Claude in Chrome 拡張機能をお使いですか？** 次の文を貼り付けると、手順 1～3 を自動で行えます：

```text
Unofficial LINE Claude Assistant の設定を手伝ってください。確定のクリックの前には毎回知らせてください：
1. https://github.com/LightChang/unofficial-line-claude-assistant を開いて Fork を押し、名前を変えずに私の GitHub アカウントに作成する。
2. https://claude.ai/code を開き、入力欄の下の環境メニューから「Add environment」を選ぶ。
3. 名前は line-assistant。Repositories の「Add」で、fork した unofficial-line-claude-assistant を追加する（見つからない場合は画面の案内に従い Claude GitHub App を許可）。
4. Network access で「Limited」を選び、Allowed domains に次の 4 行を入れ、「Allow package managers」をオンにして「Done」を押す：
*.line-apps.com
*.line.naver.jp
*.line.me
*.line-scdn.net
5. Environment variables は空のまま「Add environment」を押す。
```

終わったら claude.ai/code で、環境に `line-assistant`、リポジトリに fork を選んで新しい session を開き、「LINE を設定して」と送って手順 4 に進みます。

詳細、注意事項、上級者向け設定は [docs/cloud.md](docs/cloud.md)（繁體中文）を参照してください。

## セキュリティの自己チェック（ログイン前に一度推奨）

このプロジェクトはあなたの LINE アカウントを扱うため、この README だけを信用しないでください。session を開いたら、**QR コードを読み取る前に**次の文を Claude に送り、コードを実際に調べてもらいます：

```text
LINE にログインする前に、README の記述を引用するのではなく、あなたのツールでこのリポジトリを実際に調べてください：
1. src、web、scripts、.claude/settings.json、package.json はどの URL に接続しますか？LINE のドメインとローカルの 127.0.0.1 以外に、データを送っている場所はありますか？
2. session.json（ログイン情報）、メッセージ内容、QR コード、PIN が、ログ、ファイル、git、その他の場所に出ることはありますか？
3. SessionStart hook（scripts/cloud-start.sh）と npm のインストールは実際に何を実行しますか？install スクリプトを持つ依存はありますか？
4. 依存のバージョンはすべて固定されていますか？npm audit を実行し、high 以上の脆弱性はありますか？
5. 最近のコミットは何を変更しましたか？不審な点はありますか？
問題があれば根拠とともに挙げてください。なければ、確認したファイルと実行したコマンドを示してください。
```

もう一つの保護：「Claude Code クラウドで使う」のとおりに設定した環境は、LINE のドメインとパッケージマネージャーしか許可しないため、コードが接続できる範囲を大きく狭めます。ただし完全な隔離ではありません。パッケージマネージャーの既定リストにはクラウドストレージや GitHub などのドメインも含まれ、Anthropic API と有効にした MCP connector はこの一覧の制限を受けません。問題を見つけたら [SECURITY.md](SECURITY.md) に従って非公開で報告してください。

## 機能

- **Claude による代理操作**：チャットの検索、最近のメッセージの読み取り、新着の監視（既定では個別チャット、自分への @ メンション、@All だけを報告）、返信の下書きを行い、あなたの確認後に送信します。読み取っても既読は送りません。
- **Web クライアント**：QR ログイン、チャットと友だちの一覧、リアルタイム・履歴メッセージ、テキスト／画像／動画／スタンプの送信、受信した画像／GIF／動画／音声の埋め込み表示、既読と未読、@ メンション、返信、リアクション、送信取消、メッセージ検索、デスクトップ通知、モバイル表示、PWA としてのインストール。
- **ボット API**（`/api/ws`、既定では無効）と**ターミナル CLI**。

各機能の詳しい動作と制限は[技術リファレンス](docs/reference.ja.md)を参照してください。

## 自分のコンピューターで実行する

Node.js **≥ 22** と npm が必要です。

```sh
git clone https://github.com/<あなたのアカウント>/unofficial-line-claude-assistant.git
cd unofficial-line-claude-assistant
./linejs.sh start        # Windows：.\linejs.ps1 start。フォアグラウンドで動くので、下のコマンドは別のターミナルで。必要に応じて自動でインストール・ビルドします
```

`http://127.0.0.1:3789` を開き、「產生登入 QR code」（ログイン用 QR コードを生成）を押して、スマートフォンの LINE で読み取り、画面の PIN を入力します。

```sh
./linejs.sh stop         # サービスを停止
./linejs.sh restart      # 再起動
./linejs.sh login        # ターミナルに表示した QR コードでログイン（サービス起動中のみ）
./linejs.sh logout       # ログアウトしてローカルのログイン情報を削除
./linejs.sh help         # 使い方を表示
```

自分のコンピューター上の Claude Code からも `node scripts/agent.mjs` で操作できます。ルールは [CLAUDE.md](CLAUDE.md)（繁體中文）を参照してください。設定、ボット API、CLI は[技術リファレンス](docs/reference.ja.md)にあります。

## セキュリティ上の注意

- `session.json`（ログイン情報）は LINE アカウント全体の認証情報です。権限 `600` で保存し、コミットや共有をしないでください。
- ボット API を有効にすると `config.yaml` に平文の Token が含まれます。こちらもコミットや共有をしないでください。
- サービスは既定で `127.0.0.1` だけで待ち受けます。Web 画面にはパスワードがないため、待ち受けアドレスを変更すると、そこに接続できる人があなたの LINE を操作できます。
- クラウド利用時の注意は [docs/cloud.md](docs/cloud.md)（繁體中文）、脆弱性の報告方法は [SECURITY.md](SECURITY.md) を参照してください。

## 開発とライセンス

エンジニアリングとセキュリティの規約は [AGENTS.md](AGENTS.md)（繁體中文）を参照してください。

本プロジェクトは [LINE.js](https://github.com/JS-PACKAGE/LINE.js) を改変したもので、**Apache-2.0** で提供され、ルートの [LICENSE](LICENSE) が優先されます。変更内容は [NOTICE](NOTICE) を参照してください。使用しているパッケージ **@evex/linejs** と **@evex/linejs-types** は **MIT** で、本作品とは独立したライセンスです。詳しくは[上流のライセンス](https://github.com/evex-dev/linejs/blob/v3.5.0/LICENSE)を参照してください。npm／JSR パッケージは公開しません。

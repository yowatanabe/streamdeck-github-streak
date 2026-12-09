# GitHub Contribution Streak for Stream Deck

[English](README.md)

GitHubの本日のコントリビューション状況と連続コントリビューション日数をStream Deckに表示するmacOS用プラグインです。

## Contribution Streak（連続日数）

| 本日未達成 | 本日達成 | 取得エラー |
| :---: | :---: | :---: |
| ![黄色の炎](docs/images/pending.svg) | ![赤橙色の連続日数：1282日](docs/images/achieved.svg) | ![グレーのERRアイコン](docs/images/error.svg) |
| 本日のコントリビューションなし | 本日を含む連続日数 | APIまたは認証エラー |

連続日数（1282日）は表示例です。

## Today's Contributions（本日のコントリビューション数）

| 本日未達成 | 本日達成 | 取得エラー |
| :---: | :---: | :---: |
| ![黄色：本日0件](docs/images/today-pending.svg) | ![緑色：本日11件](docs/images/today-achieved.svg) | ![グレーのERRアイコン](docs/images/today-error.svg) |
| 本日0件 | 本日のコントリビューション数 | APIまたは認証エラー |

11件は表示例です。

本プロジェクトはGitHub・Elgatoの公式製品ではありません。

## 機能

- 自動更新：初期値60分（5、15、30、60、120、360分から選択）
- ボタン押下で即時更新
- 日付変更時およびスリープ復帰検知時にも更新

## 動作環境

- macOS 13以上
- Stream Deck 7.1以上（7.6.1でボタン表示・手動更新を確認）
- GitHub CLI

## インストール手順

### 1. GitHub CLIの認証確認

```bash
gh auth status --hostname github.com
```

未インストール・未認証の場合：

```bash
brew install gh
gh auth login
```

### 2. プラグインの取得

以下のいずれかの方法で取得してください。

**方法1：Download ZIP**

1. [リポジトリのページ](https://github.com/yowatanabe/streamdeck-github-streak) で **Code > Download ZIP** を選択します。
2. ZIPファイルを解凍し、ターミナルで解凍先のフォルダに移動します。Downloadsに解凍した場合の例：

```bash
cd ~/Downloads/streamdeck-github-streak-main
```

**方法2：Git Clone**

```bash
git clone https://github.com/yowatanabe/streamdeck-github-streak.git
cd streamdeck-github-streak
```

### 3. プラグインの配置

以降の手順はどちらの取得方法でも共通です。`io.github.yowatanabe.github-streak.sdPlugin` があるフォルダでコマンドを実行してください。

Stream Deckアプリをメニューから完全に終了してください。ウィンドウを閉じるだけでは不十分です。

```bash
mkdir -p "$HOME/Library/Application Support/com.elgato.StreamDeck/Plugins"
cp -R io.github.yowatanabe.github-streak.sdPlugin \
  "$HOME/Library/Application Support/com.elgato.StreamDeck/Plugins/"
```

### 4. Stream Deckを起動

Stream Deckを起動し、アクション一覧の **GitHub Streak > Contribution Streak** または **GitHub Streak > Today's Contributions** を任意のボタンにドラッグ＆ドロップします。両方同時に利用できます。既存環境を更新する場合は、Stream Deckを完全終了してから配置コマンドを再実行してください。新UUID版からのアップデートではアクションIDを維持します。

### 5. 更新間隔の設定

配置したボタンを選択して更新間隔を指定します。初期値は60分です。ボタンを押すと即時更新します。

### 開発版からの移行

旧 `com.local.github-streak.sdPlugin` を使用している場合は、Stream Deckを完全終了し、Pluginsディレクトリから旧プラグインを削除して新プラグインを配置してください。再起動後、両アクションを再配置してください。初回正式リリース前のUUID変更により、旧ボタンや設定は自動移行されません。

## 実装と注意事項

Stream DeckのWebSocket APIと内蔵Node.js 24、GitHub CLI経由のGraphQL APIを使用します。npm依存パッケージやトークンの直接保存は不要です。GitHub CLIの現在のgithub.com認証アカウントを使用します。

本日の日付は日本時間（Asia/Tokyo）で判定しますが、GitHub側の集計日付と深夜付近でずれる可能性があります。プライベートリポジトリの集計は認証権限やGitHub側の公開・集計条件に依存し、反映が遅れることがあります。

180日単位で過去のデータを取得し、未達成日またはアカウント作成日まで遡るため、連続日数は1年に制限されません。

同時に更新する場合はカレンダーのAPI取得結果を共有します。本日の件数取得は過去の連続日数取得の成否に依存しません。従来の連続日数アクションのボタン表示と手動更新は実機で確認済みですが、今回の2アクション版、自動更新、日付変更時の表示、実際の件数との厳密な一致は実機での確認が必要です。

## トラブルシューティング

- アクションが表示されない：アプリを完全に終了して再起動し、配置先とバージョンを確認します。
- ERRが表示される：GitHub CLIの認証状態とネットワーク接続を確認します。
- ログ：`~/Library/Logs/ElgatoStreamDeck/StreamDeck.log`（バージョンによって異なる場合があります）

## アンインストール

Stream Deckを完全終了し、Pluginsディレクトリ内の `io.github.yowatanabe.github-streak.sdPlugin` を削除してから再起動します。

## 開発・リリース

Node.js 24で `node --test tests/*.test.js` を実行できます。自動パッケージ化とリリースについては [リリース手順](docs/release.md) を参照してください。

## ライセンス

本プロジェクトは [MIT License](LICENSE) のもとで公開されています。

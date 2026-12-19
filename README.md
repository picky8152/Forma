# Forma

[Forma](https://ぴっきぃ.com/forma/) は、PCのブラウザで静的サイトを編集できるサイトエディタです。URL、ZIP、HTML、保存済みフォルダから取り込み、デザインとコードの両方から編集できます。プロジェクトはブラウザ内に保存されます。

## ビルド

Node.js 24 で動作確認しています。リポジトリ直下で次のコマンドを実行します。

```sh
node build.mjs
```

生成される `dist/server/index.js` は Web 標準の Fetch API を使う Worker 用エントリーポイントです。

## 構成

- `public/` にエディタ本体、サンプル、フォント、ライブラリとライセンスを収録しています。
- `worker.mjs` は静的ファイルの配信と URL 取り込み用の `/api/inspect` を処理します。
- `build.mjs` は配信ファイルを Worker にまとめます。

静的ファイルだけを配信する場合、URL 取り込みには別途 API が必要です。外部サイトの JavaScript は取り込み時に除去されます。

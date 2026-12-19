# Forma

[Forma](https://picky8152.github.io/Forma/) は、PCのブラウザで静的サイトを編集できるサイトエディタです。URL、ZIP、HTML、保存済みフォルダから取り込み、デザインとコードの両方から編集できます。プロジェクトはブラウザ内に保存されます。

## ビルド

Node.js 24 で動作確認しています。リポジトリ直下で次のコマンドを実行します。

```sh
node build.mjs
```

生成される `dist/server/index.js` は Web 標準の Fetch API を使う Worker 用エントリーポイントです。

## 構成

- リポジトリ直下にエディタ本体、サンプル、フォント、ライブラリとライセンスを収録しています。
- `worker.mjs` はURL 取り込み用の `/api/inspect` を処理します。
- `build.mjs` はURL 検査用のコードを Worker にまとめます。

GitHub Pages は main のルートディレクトリ から配信します。URL 取り込み用 API は Sites で別途デプロイします。

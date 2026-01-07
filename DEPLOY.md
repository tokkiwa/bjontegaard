# GitHub Pages デプロイ手順

## 方法1: GitHub Actions（推奨）

### 初回セットアップ

1. GitHubリポジトリを作成してコードをプッシュ:
```bash
git init
git add .
git commit -m "Initial commit: BDBR Calculator"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/bjontegaard.git
git push -u origin main
```

2. GitHubリポジトリの設定を変更:
   - リポジトリの `Settings` → `Pages` を開く
   - `Source` を `GitHub Actions` に変更

3. 自動デプロイ:
   - mainブランチにプッシュすると自動的にビルド&デプロイされます
   - デプロイ完了後、`https://YOUR_USERNAME.github.io/bjontegaard/` でアクセス可能

### リポジトリ名がユーザー名.github.ioの場合

リポジトリ名を `YOUR_USERNAME.github.io` にした場合は、vite.config.jsを修正してください:

```javascript
export default defineConfig({
  plugins: [react()],
  base: '/', // ルートパスに変更
})
```

この場合、`https://YOUR_USERNAME.github.io/` でアクセス可能になります。

---

## 方法2: 手動デプロイ（gh-pagesパッケージ使用）

### セットアップ

```bash
npm install -D gh-pages
```

### デプロイコマンド

```bash
npm run deploy
```

このコマンドは以下を実行します:
1. `npm run build` でプロジェクトをビルド
2. `dist` フォルダの内容を `gh-pages` ブランチにプッシュ

### GitHubの設定

1. リポジトリの `Settings` → `Pages` を開く
2. `Source` を `Deploy from a branch` に変更
3. `Branch` を `gh-pages` / `/ (root)` に設定

---

## デプロイ後の確認

- GitHub Actionsの場合: リポジトリの `Actions` タブでビルド状況を確認
- デプロイURL: `https://YOUR_USERNAME.github.io/bjontegaard/`
- 初回デプロイは数分かかる場合があります

---

## トラブルシューティング

### 404エラーが出る場合

vite.config.jsの `base` 設定を確認:
- リポジトリ名が `bjontegaard` の場合: `base: '/bjontegaard/'`
- リポジトリ名が `USERNAME.github.io` の場合: `base: '/'`

### CSSが読み込まれない場合

1. ビルドを再実行: `npm run build`
2. dist/index.htmlでパスが正しいか確認
3. vite.config.jsの `base` 設定を見直す

---

## ローカルでのビルド確認

デプロイ前にローカルで確認する場合:

```bash
npm run build
npm run preview
```

`http://localhost:4173/` でビルド済みアプリを確認できます。

# GitHub 命名、首次推送與日常更新

## Repo 名稱建議

最推薦：**`quizforge`**

原因：與 UI 品牌一致；不綁定「滲透測試」；之後加會計、網絡、程式設計等學科都自然。應用程式目前叫 QuizForge，`base` 用相對路徑，所以 repo 改名也不影響執行。

其他可用名稱：

| 名稱 | 風格 | 備註 |
| --- | --- | --- |
| `quizforge` | 品牌感、直接 | **推薦**，與介面一致 |
| `drilldeck` | 刷題卡、較活潑 | 之後改 UI 品牌時要一起改 |
| `examlab` | 考試實驗室 | 偏正式；技術平台感較弱 |
| `practicehub` | 通用 | 好懂，但較不獨特 |

GitHub repo 名稱只需要在你的 account 下唯一，不需要全球唯一。選定後不用改程式；如果你選的名稱不是 `quizforge`，只有文件與 README 內文提到品牌的地方需要留意（或保持 UI 品牌不變，repo 用另一個名字也完全可以）。

## 本機目前的狀態

這個工作目錄已經初始化為 Git repository，預設分支 `main`，並且建立好第一個 commit。

> 你原本打算「建立 repo 後 clone 下來再 push」。因為本機已經是一個完整的 Git repo，最省步驟的是**不要先 clone**：直接在 GitHub 建立空的 repo，然後把本機 repo 加上 remote 再 push。若先 clone 再覆蓋檔案，反而會產生不必要的合併衝突。

> **目前沒有啟用 workflow。** CI／Pages 的 YAML 模板放在 `docs/optional-workflows/`，不在 `.github/workflows/`，所以不會執行。原因是初始推送使用的 PAT 沒有 GitHub 的 `workflow` scope；先以不含 workflow 的版本完成首次推送。日後要啟用時，見下方「Workflow 內容」。

## 首次發佈

### 1. 在 GitHub 建立空 repo

在 GitHub 按 **New repository**：

- Repository name：`quizforge`（或你選的其他名稱）
- 不要勾選 Add a README file
- 不要勾選 Add .gitignore
- 不要選 License（目前 repo 尚未決定授權）

這樣 GitHub 只會建立一個空 repository，不會多出一個你沒有的 commit。

### 2. 加上 remote

SSH（若你已設定 GitHub SSH key）：

```bash
cd /Users/jacky/Documents/deepseek-harness/exercise-site
git remote add origin git@github.com:<你的帳號>/quizforge.git
git push -u origin main
```

HTTPS（若用 Personal Access Token）：

```bash
git remote add origin https://github.com/<你的帳號>/quizforge.git
git push -u origin main
```

### 3. 確認

```bash
git remote -v
git log --oneline -1
```

打開 `https://github.com/<你的帳號>/quizforge`，應看到專案檔案與第一個 commit。

### 如果 remote 已存在

```bash
git remote -v
# 若要改網址：
git remote set-url origin <新網址>
git push -u origin main
```

### 如果 GitHub 上已經有 README 之類的初始內容

最乾淨的做法是刪掉那個 repo，或用 GitHub UI 建立時取消勾選 README。若一定要保留：

```bash
git pull --rebase origin main
# 有衝突就解衝突，再 git rebase --continue
git push -u origin main
```

## 每次更新都要做的三件事

```bash
npm run check
git add .
git commit -m "content: add X question"
git push
```

`npm run check` 會跑：

1. `npm run validate:content`
2. `npm test`
3. `npm run build`（含 TypeScript）

> 這是這個 repo 的品質門檻。不要為了快而跳過；題庫 JSON 的 index 錯誤通常會在 build 或測試階段才發現。

### Commit message 慣例

| 前綴 | 用在 |
| --- | --- |
| `content:` | 新增/修改題目、選項、解析 |
| `feat:` | 新功能（例如新的專練分類） |
| `fix:` | 修正 bug |
| `docs:` | 文件 |
| `style:` | 只改樣式 |
| `refactor:` | 不改行為的程式重構 |
| `test:` | 測試 |
| `chore:` | 工具、依賴、workflow |

例子：

```bash
git commit -m "content: add three CVSS vector questions"
git commit -m "feat: add a new subject card"
git commit -m "fix: keep wrongbook answer matching in shuffled order"
```

### 查看狀態與差異

```bash
git status
git diff
git diff --stat
```

### 推送後

- 目前因為 workflow 尚未啟用，push 後不會自動跑 CI 或部署 Pages。
- 有需要時可在本機執行 `npm run check` 驗證。
- 如果只是本機測試，`npm run dev` 或 `npm run preview` 就夠了；也可以用 `npm run build` 後執行 `python -m http.server 8003 --directory dist`。

## 開啟 GitHub Pages（需先啟用 workflow）

1. 將 `docs/optional-workflows/ci.yml` 與 `docs/optional-workflows/pages.yml` 複製到 `.github/workflows/`。
2. 用具有 `workflow` scope 的 PAT／SSH，或經 GitHub 網頁提交這兩個檔案。
3. 到 repo **Settings → Pages → Build and deployment**，Source 選 **GitHub Actions**。
4. 推送到 `main` 後，到 Actions 分頁確認 **Deploy to GitHub Pages** 成功。
5. 預設網址：`https://<你的帳號>.github.io/<repo-名稱>/`。

App 內是 hash 路由，例如：

```
https://<你的帳號>.github.io/quizforge/#/penetration-testing
```

因此不需要 `404.html` 或 SPA rewrite 設定。

## Workflow 內容（目前未啟用）

- `docs/optional-workflows/ci.yml`：啟用後每次 push / pull request 跑 `npm ci` + `npm run check`。
- `docs/optional-workflows/pages.yml`：啟用後 push 到 `main` 或手動觸發時 build 並部署 `dist/`。

兩者都使用 Node 22，與 `package.json` 的 `engines` 一致。要啟用時把它們移到 `.github/workflows/`，並確保推送 credential 有 `workflow` scope。

## 之後 clone 到另一部電腦

當 repo 已經存在且 push 成功後，另一部電腦用：

```bash
git clone git@github.com:<你的帳號>/quizforge.git
cd quizforge
npm install
npm run dev
```

若要繼續開發，新電腦必須設定 git user.name 與 user.email；若用 HTTPS，要準備 PAT；若用 SSH，要設定 key。

## 不要把這些 commit 進去

`.gitignore` 已排除：

```
node_modules/
dist/
coverage/
.DS_Store
*.local
```

不要把 `dist/` commit；啟用 Pages workflow 後，它會在建置時產生。`package-lock.json` 則要保留，讓 CI 用 `npm ci` 得到一致依賴。

## 如果 push 被拒

原因通常是 remote 較新：

```bash
git pull --rebase origin main
npm run check
git push
```

若 `pull --rebase` 有衝突：

```bash
git status
# 編輯衝突檔，然後
git add <衝突檔>
git rebase --continue
```

如果 push 仍被拒，先 `git pull --rebase origin main` 再 push，不要用 `--force` 覆蓋遠端。

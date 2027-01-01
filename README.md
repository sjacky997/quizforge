# QuizForge

> 一個以題庫為本的多學科練習平台。先刷題，再靠錯題本集中補洞；加入新學科時，只需新增一個 JSON pack，不用重做這個平台。

目前收錄三個學科：

- **03CIT4062 滲透測試筆試題庫**：823 題，提供端口、CVSS v3.1 與 CWE 弱點專項訓練。
- **03MSA4002 Engineering Math I**：105 題，涵蓋邏輯、集合、計數、圖論、機率與統計。
- **Digital Forensics**：112 題，涵蓋證據處理、檔案系統、記憶體、物聯網、文件、惡意程式、Android 與網絡鑑證。

介面支援 **繁體中文／English**，右上角可切換；英文版包含 UI、題目、選項、解析、專練名稱與速查表。切換語言不會中斷進行中的測驗。

![QuizForge 首頁](docs/screenshots/landing.png)

## 功能

- **中英雙語**：繁體中文與 English 即時切換；三個學科合共 1040 題均有英文題幹、選項與解析。
- **三個難度 + 混合模式**：各學科獨立設定難度（滲透測試 312／299／212 題；工程數學 51／40／14 題；Digital Forensics 45／50／17 題）；可選題型、題數與是否洗牌。
- **練習模式 / 考試模式**：練習即時顯示答案與解析；考試模式下，單選可先改答案，按「下一題」後前進，交卷後才看解析。
- **四種題型**：單選、判斷（T/F）、多選（全對才給分）、填空（大小寫、引號與參數順序可忽略，個別題目可設為順序敏感）。
- **錯題本**：答錯自動收集，答對自動移出；可複習整本錯題，或只練剛結束那次的錯題。
- **專項訓練**：由題庫 pack 定義分類與速查表。滲透測試有端口雙向專練、CVSS v3.1 專練與 CWE 弱點專練；工程數學與 Digital Forensics 目前直接由首頁進入混合練習，不設子分類。
- **鍵盤操作**：`1–9` / `A–I` 選答，`Enter` 下一題或確認填空。
- **本地保存**：錯題本與最佳分數存在 `localStorage`，依學科分開，不需要帳號。
- **多學科入口**：首頁自動列出 `src/content/packs/` 內所有學科 pack。
- **響應式**：手機與桌面皆可用；桌面題庫畫面如以下預覽。

![QuizForge 練習畫面](docs/screenshots/practice.png)

![QuizForge English practice](docs/screenshots/practice-en.png)

## 快速開始

這個專案是 **Node.js + Vite**。啟動開發版本需要 Node.js `^20.19.0` 或 `>=22.12.0`。

第一次啟動前不需要建立任何 API key、資料庫或環境變數。

### 方式 A：Vite 開發伺服器（推薦）

```bash
npm install
npm run dev
```

開啟終端顯示的本地網址；修改程式或題庫後會即時更新。

### 方式 B：venv + Python 靜態伺服器（port 8003）

Python 與 venv **不是這個專案的必需品**，`http.server` 只用 Python 標準庫，不需要 `pip install`。如果你習慣用 venv 啟動，可以先把網站建置好，再服務 `dist/`：

```bash
# 第一次：安裝 Node 依賴、建立 Python 虛擬環境
npm install
python3 -m venv .venv

# 之後每次啟動
source .venv/bin/activate
npm run build
python -m http.server 8003 --directory dist
```

開啟 <http://localhost:8003/>。Windows 的啟用指令是 `.venv\Scripts\activate`。

注意：

- 必須服務 `dist/`（建置後的靜態檔），不要直接在專案根目錄開 `python -m http.server`；根目錄的 `index.html` 指向未建置的 TypeScript，Python 無法處理。
- Python 方式是「看建置結果」，不會即時更新；改完程式或題庫後要重新執行 `npm run build`。
- 正確的 Python 標準庫指令是 `python -m http.server 8003 --directory dist`，不是 `python -c http.server port8003`。
- venv 可以省略：如果只是想快速看建置結果，直接執行 `python3 -m http.server 8003 --directory dist` 也可以。

### 常用指令

| 指令 | 用途 |
| --- | --- |
| `npm run dev` | 啟動 Vite 開發伺服器 |
| `npm run build` | 型別檢查並建置到 `dist/` |
| `npm run preview` | 預覽建置結果 |
| `npm test` | 跑 Vitest（答題、計分、錯題本、題庫完整性、雙語翻譯） |
| `npm run validate:content` | 獨立驗證題庫 pack 格式 |
| `npm run check` | 依序驗證內容、跑測試、建置 |
| `python -m http.server 8003 --directory dist` | 用 Python 標準庫服務建置後的靜態網站（venv 可選） |

每次改完內容或程式，建議先跑 `npm run check`，再 commit 與 push。

## 題庫架構

```
src/content/packs/
├── penetration-testing.json   # 滲透測試題庫
├── engineering-math.json      # 工程數學 I 題庫
└── digital-forensics.json     # Digital Forensics 題庫
```

每個 JSON 檔代表一個學科，內含：

- 學科資訊（名稱、代碼、圖示、來源、更新日期、主題色）
- `questions`：題目本體（四種題型、難度、解析）
- `difficulties`：四個難度選項的顯示文字與說明
- `focusGroups`：專項訓練分類，透過 `skill` / `tags` 篩選題目
- `references`：專項速查表

介面文字在 `src/i18n/strings.ts`，題庫的英文版本則放在 `src/content/translations/`。目前 `penetration-testing.en.json`、`engineering-math.en.json` 與 `digital-forensics.en.json` 分別覆蓋 823、105 與 112 題的題幹、選項、解析與所有顯示文字；英文 pack 以 overlay 方式疊在中文原題上，不重複維護題目結構。

Vite 以 `import.meta.glob` 自動發現所有 pack 與翻譯檔；新增檔案就會出現在首頁。詳細欄位見 [docs/CONTENT_SCHEMA.md](docs/CONTENT_SCHEMA.md)，加入流程見 [docs/ADDING_A_SUBJECT.md](docs/ADDING_A_SUBJECT.md)。

## CWE 專練

「專項訓練」區提供 **CWE 專練**，只保留「全部 CWE 題」一個入口，混合練習全部 38 題 CWE 題目。題目涵蓋 16 種弱點類型：

- CWE-79 XSS、CWE-89 SQLi、CWE-78 命令注入、CWE-22 路徑遍歷
- CWE-787 越界寫入、CWE-125 越界讀取、CWE-416 UAF、CWE-94 程式碼注入
- CWE-327 弱加密、CWE-798 硬編碼憑證、CWE-352 CSRF、CWE-434 任意上傳
- CWE-918 SSRF、CWE-502 反序列化、CWE-362 競態條件、CWE-476 空指標

- 不提供逐個 CWE 的分類按鈕，統一由「All CWE questions」進入。
- 全部 CWE 題共 38 題（其中 29 題為新增，9 題由原有題庫標記加入）。
- 新增題目涵蓋單選、判斷與多選，並有完整英文翻譯。
- 附 **CWE 速查表**（CWE 編號、名稱、常見影響），可在專練區展開。
- 新題使用獨立的 `pt-cwe<cwe>-<n>` id，並以 `tags: ["cwe", "cwe-<n>"]` 與 `skill: "cwe-<n>"` 標記。

> 新增的 CWE 題目為配合專練而編寫；原有題目的題幹、選項、答案與解析沒有改寫。全庫已於 2027-01-01 去重，重複副本改為保留第一次出現的版本。

![CWE 專練](docs/screenshots/cwe-drill.png)

## 題庫去重

2027-01-01 檢查全庫並移除 **47 題重複題目**，題庫由 870 題調整為 **823 題**：

- 端口專練重複：27 題（保留並轉移 `skill`／`tags`，端口專練仍有 39 + 39 題）
- CVSS 重複：11 題（重複的權重、向量計算與指標定義題）
- CWE 重複：3 題（與原有 CWE 題目重複）
- 一般重複：6 題（例如 QEMU 映像格式、報告附錄、OSINT 來源等）

去重規則：

- 只刪除「同一題、相同知識點」的重複副本；不同數值、CVSS 向量、CWE 類型或題型的變體會保留。
- 每組重複保留較早出現的一題，並把被刪題目的 `skill`／`tags` 轉移到保留題，確保專練分類不缺題。
- 英文 overlay 同步刪除對應翻譯；目前 823 題全數有英文版。

## Engineering Math I 題庫

新增 **03MSA4002 Engineering Math I** 學科，共 105 題：

- 命題邏輯 8、蘊含與邏輯等價 8、謂詞邏輯 8
- 集合 8、計數 8、圖論 8
- 機率基礎 8、條件機率與貝葉斯 8
- 機率分佈 11、隨機變數 10、假設檢定 10、迴歸 10

其他資訊：

- 題型：單選 79、判斷 12、多選 5、填空 9。
- 難度：基礎 51、中等 40、困難 14。
- 全部題目均有英文翻譯（[engineering-math.en.json](src/content/translations/engineering-math.en.json)）。
- 目前不設專項訓練分類與速查表，直接使用首頁的標準練習／考試模式。
- 題目依附件課件、練習題與測驗解答整理；僅供個人學科練習。

![Engineering Math I](docs/screenshots/engineering-math.png)

## Digital Forensics 題庫

新增 **Digital Forensics** 學科，共 112 題，依 13 份課程 PDF 整理：

- 鑑證基礎與證據取得 10、資料 carving 10、證據搜尋 10
- 檔案系統與 USB 10、Windows Registry 10
- 記憶體分析 12（Volatility、memdumpWin7、Otter、MemLabs）
- 物聯網鑑證（Eufy HomeBase／Doorbell）11
- 文件分析與隱寫術 10、惡意程式分析 11
- Android 鑑證 10、網絡鑑證 8

其他資訊：

- 題型：單選 85、判斷 9、多選 8、填空 10。
- 難度：基礎 45、中等 50、困難 17。
- 全部題目均有英文翻譯（[digital-forensics.en.json](src/content/translations/digital-forensics.en.json)）。
- 目前不設專項訓練分類與速查表，直接使用標準練習／考試模式。
- 內容整理自課程講義與實驗教材；僅供個人學習。

![Digital Forensics](docs/screenshots/digital-forensics.png)

## 專案結構

```
.
├── docs/optional-workflows/    # 尚未啟用的 CI／Pages workflow 模板
├── docs/                       # 架構、內容格式、來源分析、Git 流程
├── scripts/                    # 內容驗證等工具
├── src/
│   ├── App.tsx                 # Hash 路由與首頁/學科切換
│   ├── components/             # 共用 UI（品牌、RichText、速查表）
│   ├── content/                # 題庫 packs、翻譯 overlay 與自動登錄
│   ├── features/
│   │   ├── home/               # 學科入口首頁
│   │   └── subject/            # 開始 / 作答 / 結果
│   ├── hooks/                  # 進度、路由、計時
│   ├── i18n/                   # UI 字串、語言 provider 與切換邏輯
│   ├── lib/                    # 純邏輯：出題、計分、錯題本、驗證、本地化
│   ├── tests/                  # Vitest 單元與內容測試
│   ├── types/                  # 型別
│   └── styles.css              # 全站樣式
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 三層設計

1. **內容層**：JSON pack，只描述資料，不寫 UI 邏輯。
2. **領域層**：`src/lib/` 的純函式，處理出題、答案比對、計分、錯題本更新、統計。
3. **介面層**：React 元件只負責呈現與觸發動作；狀態集中在 `SubjectPage`，進度由 hook 管理。

答題流程：`建立 session → 作答（鎖定/洗牌）→ 交卷 → 計分 → 更新錯題本與最佳分數`。更完整的資料流與設計取舍見 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

## 新增下一個學科

最短流程：

1. 複製 `penetration-testing.json` 的結構，建立 `src/content/packs/<你的-id>.json`。
2. 改 `id`（必須與檔名一致）、標題、問題與 `focusGroups`／`references`。
3. 如需英文介面，建立 `src/content/translations/<你的-id>.en.json`（格式見文件）。
4. `npm run validate:content`。
5. `npm test` 與 `npm run build`。
6. 首頁會自動多一張學科卡，不需要改任何 React 程式。

完整模板、各題型 JSON 範例與檢查清單見 [docs/ADDING_A_SUBJECT.md](docs/ADDING_A_SUBJECT.md)。

## 部署到 GitHub Pages

`base` 設為 `./`，且頁面使用 hash 路由（`#/penetration-testing`），因此放在任何 repo 子路徑都能運作，不需要改路徑。

目前 repo **未啟用** GitHub Actions workflow。CI 與 Pages 的 YAML 模板放在 `docs/optional-workflows/`，不會自動執行；這是因為建立 repo 時使用的 PAT 沒有 `workflow` scope，先把模板移出 `.github/workflows/`。

日後要啟用時：

1. 把 `docs/optional-workflows/ci.yml` 與 `pages.yml` 複製到 `.github/workflows/`。
2. 用有 `workflow` scope 的 PAT／SSH，或直接經 GitHub 網頁提交這兩個檔案。
3. 在 repo 的 **Settings → Pages → Build and deployment**，把 Source 設為 **GitHub Actions**。
4. 之後 push 到 `main` 便會自動驗證、建置並部署。

短期內若只想手動發佈，可執行 `npm run build`，再把 `dist/` 上傳到任何靜態主機。GitHub Pages 網址通常是 `https://<你的帳號>.github.io/<repo-名稱>/`。

## GitHub 流程

本機已經是一個 Git repository，預設分支 `main`，可直接建立空 repo 後加上 remote 並 push。詳細步驟、SSH/HTTPS 選擇與日常 commit 慣例見 [docs/GITHUB_WORKFLOW.md](docs/GITHUB_WORKFLOW.md)。

```bash
npm run check
git add .
git commit -m "content: add CVSS vector question"
git push
```

## 文件

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — 模組、資料流、狀態與擴展策略
- [docs/CONTENT_SCHEMA.md](docs/CONTENT_SCHEMA.md) — subject pack 的完整格式
- [docs/ADDING_A_SUBJECT.md](docs/ADDING_A_SUBJECT.md) — 加入新學科逐步指南
- [docs/SOURCE_ANALYSIS.md](docs/SOURCE_ANALYSIS.md) — 原網站分析、功能對照與資料轉換
- [docs/GITHUB_WORKFLOW.md](docs/GITHUB_WORKFLOW.md) — 命名建議、首次推送、日常更新、Pages 設定

## 語言與翻譯

- 預設語言依瀏覽器語言判斷，之後以右上角切換，選擇會存在 `localStorage`。
- 英文題庫由 AI 輔助翻譯，已做完整性、選項數、答案索引與「不含中文」自動測試；正式用於高風險考試前，仍建議抽查少數題目的用語與答案。
- 英文題目使用 `src/content/translations/penetration-testing.en.json`；UI 字串使用 `src/i18n/strings.ts`。

![QuizForge English interface](docs/screenshots/landing-en.png)

## 已知限制

- 目前只有本地 `localStorage`，不同裝置／瀏覽器不會同步，也沒有帳號。
- 題庫與翻譯檔全部以 JSON 打包進前端；學科或語言變多、內容變大時，應改成按學科／語言 lazy load。
- 沒有後台、題目編輯器或版本審核流程；內容更新目前以 Git 為準。
- 圖形、圖片與數學式尚未有專用欄位；現有內容不需要。
- 這個版本沒有提供 LICENSE；是否公開發佈、採用哪種授權，需由 repo 所有者決定。

## 內容來源

原始滲透測試題庫由 [03CIT4062 滲透測試筆試題庫](https://ucn4tcy7cpyp.doubao.link/app/app_17mpqeajgbp) 整理，頁面標示內容整理自課程課件與 Exam Master Notes。題目文字、選項與解析的權利屬於原內容作者；本 repo 的程式碼只是承載與練習介面。若要將題庫公開再分發，請先確認課程與原內容的使用範圍。

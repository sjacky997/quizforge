# 架構

## 目標

QuizForge 是一個純前端的練習平台。設計目標只有三個：

1. **題庫可擴展**：新增學科是加資料，不是複製整個 app。
2. **答題邏輯可測試**：出題、選項洗牌、比對、計分、錯題本都不依賴 React 或瀏覽器。
3. **部署零後端**：靜態檔案可放 GitHub Pages、Cloudflare Pages 或任何靜態主機。

不是目標：使用者帳號、雲端同步、多人競爭、線上題目編輯器。這些可以之後加，但不應污染目前的題庫模型。

## 技術棧

| 層 | 選擇 | 原因 |
| --- | --- | --- |
| UI | React 19 + TypeScript | 足夠表達四種題型與多個畫面狀態；型別可檢查題庫格式 |
| 建置 | Vite 8 | 快速、`import.meta.glob` 可自動探索 pack |
| 測試 | Vitest 5 | 與 Vite 同一套解析器，適合測試純邏輯 |
| 路由 | 瀏覽器 hash | 不需伺服器 rewrite，適合 GitHub Pages |
| 進度 | `localStorage` | 零後端、零登入；按學科 namespace 分開 |
| 樣式 | 手寫 CSS + CSS variables | 不引入 UI framework；避免和題庫內容耦合 |

## 目錄與責任

```
src/
├── types/
│   ├── content.ts          # SubjectPack / Question / FocusGroup / ReferenceTable
│   ├── i18n.ts             # Locale / SubjectTranslation / QuestionTranslation
│   └── progress.ts         # WrongBook / Stats
├── content/
│   ├── packs/*.json        # 每個學科一個 base pack（繁體中文）
│   ├── translations/*.json # 各 locale 的 overlay（目前有英文）
│   └── index.ts            # glob 自動登錄 + 啟動時驗證
├── lib/
│   ├── validatePack.ts     # 執行期與測試用的 pack 驗證器
│   ├── validateTranslation.ts # locale overlay 完整性驗證
│   ├── localize.ts         # pack / session 的語言 overlay
│   ├── fill.ts             # 填空正規化與比對
│   ├── questions.ts        # 題型、難度 pool、選項洗牌、答案判定
│   ├── session.ts          # 建立 session、計分
│   ├── results.ts          # 錯題本與最佳分數更新
│   ├── storage.ts          # localStorage 讀寫與清理
│   └── format.ts           # 時間與結果文案
├── hooks/
│   ├── useHashRoute.ts     # #/ 與 #/<subject-id>
│   ├── useSubjectProgress.ts
│   └── useElapsedSeconds.ts
├── i18n/
│   ├── strings.ts          # zh-Hant / en UI 字典
│   └── LocaleProvider.tsx  # 語言狀態、localStorage、t()
├── components/             # 無狀態或低狀態共用 UI
├── features/
│   ├── home/HomePage.tsx
│   └── subject/
│       ├── SubjectPage.tsx # 畫面狀態、session 操作、進度 hook
│       ├── StartView.tsx
│       ├── QuizView.tsx
│       └── ResultView.tsx
├── tests/                  # 37 個測試
├── App.tsx
├── main.tsx
└── styles.css
```

## 核心資料模型

### Question

四種題型是 discriminated union，避免「單選卻有 `acceptedAnswers`」這種不可能狀態：

```ts
type Question =
  | { type: 'single'; choices: string[]; answer: number }
  | { type: 'tf'; answer: boolean }
  | { type: 'multi'; choices: string[]; answer: number[] }
  | { type: 'fill'; acceptedAnswers: string[]; ignoreTokenOrder?: boolean };
```

共同欄位（`id`、`difficulty`、`prompt`、`explanation`、`hint`、`snippet`、`tags`、`skill`）定義在 `QuestionBase`。

### SubjectPack

`SubjectPack` 是平台的邊界。UI 不知道「端口」或「CVSS」是什麼，它只知道：

- `questions`：要練的題目。
- `focusGroups[].categories[].filter`：一個 `skill` 或 `tags` 篩選條件。
- `references`：可展開的表格。

原本題庫中的端口／CVSS 專練，因而被轉成通用的 `focusGroups`，不是寫死在畫面裡的分支。

### QuizSession

一次作答的所有可變狀態集中在 `QuizSession`：

```ts
interface QuizSession {
  origin: SessionOrigin;      // 如何重建同一個範圍
  title: string;              // badge：基礎 EASY / 端口 → 服務 / 錯題本
  tone: 'e' | 'm' | 'h' | 'x';
  mode: 'practice' | 'exam';
  items: PreparedQuestion[];  // 題目 + 該次洗牌後的正確選項索引
  answers: Answer[];
  locked: boolean[];
  index: number;
  startedAt: number;
  finishedAt?: number;
  statKey: string;            // 最佳分數寫入哪個 key
}
```

`origin` 是「再練一次」的依據：標準測驗保留難度／題數／題型／模式；專練保留 group/category；錯題重練保留 question ids。

### 為什麼需要 PreparedQuestion

原始題庫用「原始選項索引」表示答案。選項洗牌後，答案索引也要跟著映射。`PreparedQuestion` 把兩者分開：

```ts
interface PreparedQuestion {
  question: Question;  // 原始資料
  choices: string[];   // 本次顯示順序
  correct: number[];   // 本次顯示順序中的正解索引
  order: number[];     // 顯示第 i 個選項 → 原始 options 的第幾個
}
```

所有 UI 與計分都只看 `PreparedQuestion.correct`，不會再碰 `question.answer`。這讓「答案判定」與「選項洗牌」不會互相污染。

## 資料流

```mermaid
flowchart TD
    A["src/content/packs/*.json"] --> B["import.meta.glob（eager）"]
    T["src/content/translations/*.json"] --> U["validateSubjectTranslation"]
    U --> V["SUBJECT_TRANSLATIONS"]
    B --> C["validateSubjectPack"]
    C --> D["SUBJECTS"]
    V --> W["localizePack（依 locale）"]
    D --> W
    W --> E["HomePage 學科卡"]
    W --> F["SubjectPage"]
    F --> G["StartView：setup / focus / wrongbook"]
    G --> H["createSession"]
    H --> I["QuizView"]
    I --> J["answers / locked 更新"]
    J --> K["finish"]
    K --> L["scoreSession"]
    K --> M["applyWrongBookResult"]
    K --> N["applyStatsResult"]
    M --> O["localStorage: wrongbook"]
    N --> P["localStorage: stats"]
    L --> Q["ResultView"]
```

### 一次 session 的生命週期

1. `StartView` 發出「開始標準測驗 / 焦點分類 / 錯題本」。
2. `SubjectPage.begin(origin)` 呼叫 `createSession(pack, origin, wrongbook)`。
3. `createSession`：
   - 標準：先依難度與題型篩選，再洗牌，再按 count 取前 N 題（0 代表全部）。
   - 焦點：以 skill / tags 篩選，全部取出。
   - 錯題本：以 wrongbook 的 question ids 取出。
   - 錯題重練：以指定 ids 取出，全部取出。
4. 每個題目經 `prepareQuestion` 建立該次選項順序。
5. `QuizView` 每次操作只用 `setSession` 產生新物件；不會直接修改 pack 或 localStorage。
6. 最後一題按下交卷，或中途按「結束」確認後，`SubjectPage.finish()`：
   - 設 `finishedAt`；
   - `scoreSession` 計分；
   - `useSubjectProgress.recordSession` 更新錯題本與最佳分數；
   - 把 `SessionOutcome` 丟給 `ResultView`。
7. 重練、只練錯題、回首頁都從目前的 `session.origin` 或 wrongbook 重新建立，不重用已作答的 session。

### 語言切換不丟 session

`QuizSession` 的答案、鎖定與選項順序是語言無關的。顯示時，`SubjectPage` 會用目前的 `pack` 呼叫 `localizeSession`：

- 以 question id 找回當前語言的題目；
- 用原本的 `order` 重建選項文字，因此答案索引不變；
- 重建標準／專練／錯題本的顯示標題；
- 保留 `answers`、`locked`、`index` 與 `startedAt`。

所以進行中測驗也可以切換中／英，分數與錯題本仍按相同 id 記錄。

## 作答規則

| 題型 | 練習模式 | 考試模式 | 快捷鍵 |
| --- | --- | --- | --- |
| 單選 / 判斷 | 點選即鎖定並顯示解析 | 點選後可改；按下一題後前進，不顯示解析 | `1–9` / `A–I` |
| 多選 | 可多選，按「確認答案」鎖定，全部正確才得分 | 可多選，按「確認答案」鎖定，但不顯示解析 | `1–9` / `A–I` 可切換選項 |
| 填空 | 輸入後按「確認答案」或 Enter，立即看解析 | 輸入後按「確認答案」或 Enter 鎖定，不顯示解析 | 輸入框 Enter 確認 |

`locking` 的意義是「本題不能再改」。多選在考試模式也需要明確確認，因為它是一個多步操作。

### 計分與錯題本

- 每題全對得分，多選沒有部分分。
- 未作答在交卷時仍算答錯，計入分數，但**不會**加入錯題本（避免中途結束把整份未答題塞進錯題本）。
- 有作答且答錯：加入 or 累加 `{ n, ts }`。
- 有作答且答對：如果在錯題本內就移除。
- 統計只更新 `attempts` 與最高 `best`。

## 狀態與持久化

`useSubjectProgress(pack)` 管理：

```ts
const [stats, setStats] = useState<Stats>(() => loadStats(pack.id));
const [wrongbook, setWrongbook] = useState<WrongBook>(() => loadWrongBook(pack));
```

儲存 key：

```
quizforge:v1:<subject-id>:stats
quizforge:v1:<subject-id>:wrongbook
```

`loadWrongBook` 會丟棄 pack 內不存在的 question id，因此題庫刪題後不會留下孤兒資料。儲存失敗（隱私模式、配額滿）會被吞掉，當前分頁仍可練習。

主體狀態只放在 `SubjectPage`，畫面間切換以 `view` 控制：

```
start ──createSession──▶ quiz ──finish──▶ result
  ▲                                        │
  └────────────── 回首頁 ──────────────────┘
```

不會引入 Redux 或 context：這個規模不需要全域 store，且 `pack` 之間沒有共享狀態。

## 內容自動登錄與驗證

`src/content/index.ts` 使用：

```ts
const packModules = import.meta.glob<{ default: unknown }>('./packs/*.json', {
  eager: true,
});
```

流程是：

1. 所有 JSON 被 Vite 打包進 bundle。
2. `validateSubjectPack` 在啟動時檢查必填欄位、答案索引、重複 id、參考表與 focus filter。
3. 若 pack 有錯，整個 app 會丟出明確錯誤，而不是在練習途中炸掉。
4. `SUBJECTS` 依 `order` 排序，首頁與路由共用這份清單。

`npm run validate:content` 是給內容作者的快速 standalone 檢查；完整型別驗證由 `npm test` 與 `npm run build` 負責。

### 目前取捨：eager load

所有 base pack 與 translation overlay 目前都以 `eager: true` 打包，因為：

- 首頁卡片需要每科的題數、題型與 focus 標籤。
- 目前有三個學科（滲透測試、工程數學與 Digital Forensics），各有英文翻譯。
- 設定簡單，不會出現載入時的閃爍或 Suspense 邊界。

代價是 JS 約 953 KB（gzip 299 KB），其中大多數是滲透測試 823 題、工程數學 105 題與 Digital Forensics 112 題的中文 base pack 與英文 overlay。若未來有更多大型學科或語言，應改成：

- 首頁只讀小型的 `subject-summary.json` / metadata；
- 進入 `#/<id>` 時才動態 import 該 pack 與目前語言的 translation；
- 或使用 `import.meta.glob` 的非 eager 版本。

這是一個已標記的擴充點，不需要改動 `createSession` 與 UI 層。

## 本地化（i18n）

採兩層設計：

1. **UI 字串**：`src/i18n/strings.ts` 的 `zh-Hant` / `en` 字典，以 key 查找並支援 `{count}` 插值；`LocaleProvider` 管理目前語言、`<html lang>` 與 localStorage。
2. **題庫內容**：繁中 base pack + locale overlay。`src/content/translations/<subject-id>.<locale>.json` 只放可翻譯欄位；`localizePack` 疊回 base pack，保持 id、答案索引、選項數與主題色不變。

`validateSubjectTranslation` 會檢查每個題目是否有題幹／解析、選項數是否一致、原本有 hint／snippet 的題目是否提供翻譯、focus categories 與 reference table 的列數。`src/tests/i18n.test.ts` 另外檢查 823 題全數覆蓋、英文內容不含中文，以及切換語言不影響 session 的答案與鎖定狀態。

新增語言時，不需要改 UI 元件：在 `Locale` 型別、`LOCALES`、UI 字典與對應 translation JSON 增加該 locale 即可；詳見 [CONTENT_SCHEMA.md](CONTENT_SCHEMA.md)。

## 路由與部署

- 路由格式：`#/`、`#/penetration-testing`。
- `App.tsx` 用 `useHashRoute` 監聽 `hashchange`；沒有 react-router。
- `vite.config.ts` 的 `base: './'` 讓靜態資源可放在任意子路徑。
- 不使用 browser history，所以 GitHub Pages 不需要 `404.html` rewrite。
- CI／Pages 的 workflow 模板放在 `docs/optional-workflows/`；目前未啟用。啟用後，`main` push 會建置 `dist/` 並部署。

## 測試策略

`src/tests/` 的測試不掛載 React，直接驗證領域層：

- `fill.test.ts`：正規化、大小寫、引號、順序敏感。
- `questions.test.ts`：選項洗牌後正解映射、T/F、多選全對才給分、標籤。
- `session.test.ts`：標準/混合/篩選/專練/錯題本 session 的出題數量與組成、計分。
- `results.test.ts`：錯題本新增/移除/未作答、最佳分數。
- `content.test.ts`：pack 自動發現、格式驗證、823 題與各分佈、參考表。
- `i18n.test.ts`：英文註冊與完整性、823 題全覆蓋、答案索引不變、語言切換不影響 session、UI 插值。

未覆蓋：實際 DOM 與視覺回歸。原因是這個 repo 沒有加入 Playwright；互動曾以本機 Chrome 手動/腳本驗證。若要長期維護 UI，下一步建議加一個小型的 Playwright smoke test，至少涵蓋中／英切換與四種題型。

## 擴充點

| 想加什麼 | 從哪裡下手 |
| --- | --- |
| 新題型 | `types/content.ts` → `prepareQuestion` / `isCorrect` → UI 的新 renderer |
| 新專練分類 | 只需在 pack 的 `focusGroups` 加資料，不改程式 |
| 新學科 | 新增 JSON pack；`src/content/index.ts` 自動發現 |
| 雲端同步 | 保持 `useSubjectProgress` 的介面，把 storage 換成 API；session 形狀不用變 |
| 多語系 | 先把 pack 的顯示欄位與 UI 文案抽成 locale；目前是繁體中文硬編碼 |
| 題目編輯器 | 以 pack 為單一寫入格式，輸出同一個 JSON schema |

## 設計決定摘要

- **Pack 是唯一內容真相**：不把題庫散在 TSX 或資料庫初始化腳本中。
- **UI 不知道學科細節**：端口、CVSS 只是資料標籤與篩選條件。
- **Session 是可重建的**：只保留 origin 與題目 ids，不持久化整份 session；重新整理會回到開始畫面（目前取捨）。
- **未作答 ≠ 已答錯**：分數會算錯，但錯題本不會被未作答題淹沒。
- **本地優先**：沒有帳號也能完整使用；未來同步是加值，不是前提。

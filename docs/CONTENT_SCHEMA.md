# Subject pack 格式

一個學科 = 一個 JSON 檔：

```
src/content/packs/<subject-id>.json
```

檔名（去掉 `.json`）必須等於 pack 的 `id`。`src/content/index.ts` 會自動發現所有 `.json`，所以新增學科不需要改 TypeScript。

目前的完整範例是 [penetration-testing.json](../src/content/packs/penetration-testing.json)。

## 頂層欄位

| 欄位 | 型別 | 必填 | 說明 |
| --- | --- | --- | --- |
| `schemaVersion` | `1` | 是 | 格式版本；目前只接受 `1`。 |
| `id` | string | 是 | lowercase kebab-case slug，必須等於檔名。用於 URL 與 localStorage namespace。 |
| `order` | number | 是 | 首頁排序，小的在前。 |
| `code` | string | 是 | 課程代碼或簡稱，例如 `03CIT4062`。 |
| `icon` | string | 是 | 首頁與標題旁的 2–4 字母圖示，例如 `PT`。 |
| `title` | string | 是 | 完整標題，例如「滲透測試筆試題庫」。 |
| `shortTitle` | string | 是 | 短名稱，用於 footer。 |
| `tagline` | string | 是 | 標題下的簡短說明。 |
| `description` | string | 是 | 首頁卡片描述。 |
| `sourceNote` | string | 是 | 內容來源備註，會顯示於 footer。 |
| `sourceUrl` | string | 否 | 原始內容網址。 |
| `updatedAt` | string | 是 | `YYYY-MM-DD`。 |
| `theme` | `{ from, to }` | 是 | 卡片／圖示的兩個漸層色。 |
| `difficulties` | object | 是 | 必須有 `easy`、`medium`、`hard`、`mixed`。 |
| `questions` | array | 是 | 至少一題。 |
| `focusGroups` | array | 是 | 可為空陣列。 |
| `references` | array | 是 | 可為空陣列。 |

### difficulties

```json
"difficulties": {
  "easy": {
    "label": "基礎",
    "tag": "EASY",
    "description": "定義概念、埠號對應、工具用途、CVSS 等級"
  },
  "medium": { "label": "中等", "tag": "MEDIUM", "description": "..." },
  "hard": { "label": "困難", "tag": "HARD", "description": "..." },
  "mixed": { "label": "混合", "tag": "MIXED", "description": "..." }
}
```

`mixed` 不是題目上的 difficulty；它代表「全部難度混出」。

## Question

### 共同欄位

| 欄位 | 型別 | 必填 | 說明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 整個 pack 內唯一。建議用 `<前綴>-<編號>` 或 hash；不要用陣列位置。 |
| `type` | `single` / `tf` / `multi` / `fill` | 是 | 題型。 |
| `difficulty` | `easy` / `medium` / `hard` | 是 | 題目難度。 |
| `prompt` | string | 是 | 題幹。支援反引號 inline code，例如 `` `nmap -sS` ``。 |
| `explanation` | string | 是 | 解析。可使用換行與反引號。 |
| `snippet` | string | 否 | 顯示在題幹下的預格式化文字（scan 結果、程式碼），保留空白與換行。 |
| `hint` | string | 否 | 填空輸入框的 placeholder／提示。 |
| `tags` | string[] | 否 | 供 focus filter 使用的標籤。 |
| `skill` | string | 否 | 供 focus filter 使用的技能識別；一題通常只有一個。 |

`tags` 和 `skill` 只影響專練分類，不影響一般難度練習。

### single

```json
{
  "id": "pt-example-single",
  "type": "single",
  "difficulty": "easy",
  "prompt": "TCP 埠 25 對應哪個服務？",
  "choices": ["SMTP（電子郵件）", "DNS", "POP3", "Telnet"],
  "answer": 0,
  "explanation": "25/TCP 是 SMTP。",
  "tags": ["port"],
  "skill": "port-forward"
}
```

`answer` 是 `choices` 的 0-based index。選項會依設定洗牌，程式會重新映射答案。

### tf

```json
{
  "id": "pt-example-tf",
  "type": "tf",
  "difficulty": "easy",
  "prompt": "執行摘要（Executive Summary）應該放入完整技術細節與 CVE 編號。",
  "answer": false,
  "explanation": "執行摘要給高層看；技術細節放 findings 與附錄。"
}
```

`answer` 是 boolean。畫面固定顯示「正確／錯誤」，不洗牌。`prompt` 本身是一句陳述；被問的是它正確還是錯誤。

### multi

```json
{
  "id": "pt-example-multi",
  "type": "multi",
  "difficulty": "medium",
  "prompt": "下列哪些屬於 CIA 三元組？",
  "choices": ["機密性", "完整性", "可用性", "不可否認性"],
  "answer": [0, 1, 2],
  "explanation": "CIA 只有機密性、完整性、可用性。"
}
```

`answer` 是 unique 的 0-based index 陣列。必須全部選對且不漏選才得分。

### fill

```json
{
  "id": "pt-example-fill",
  "type": "fill",
  "difficulty": "medium",
  "prompt": "寫出指令：用 Nmap 對 10.0.2.15 做 TCP SYN 掃描。",
  "acceptedAnswers": ["nmap -sS 10.0.2.15"],
  "ignoreTokenOrder": true,
  "hint": "nmap …",
  "explanation": "-sS 是 SYN 掃描。"
}
```

- `acceptedAnswers` 必須是非空字串陣列，命中其中任一個即可。
- 預設忽略大小寫、單雙引號、多餘空白、結尾分號與 token 順序。
- 設 `"ignoreTokenOrder": false` 時，token 順序必須與其中一個 accepted answer 完全相同（大小寫與引號仍忽略）。這適合對參數順序敏感的指令。
- 目前不支援 regex 或部分匹配。

正規化實作在 `src/lib/fill.ts`，測試在 `src/tests/fill.test.ts`。

### 答案格式對照

| 題型 | JSON `answer` | session 中的 `Answer` |
| --- | --- | --- |
| single | `number` | `number`（洗牌後索引） |
| tf | `boolean` | `number`（0=正確，1=錯誤） |
| multi | `number[]` | `number[]`（洗牌後索引） |
| fill | `acceptedAnswers[]` | `string` |

## focusGroups

一個 focus group 是首頁上的一個專練區塊，例如「端口專練」。分類按鈕只做兩件事：把 filter 丟給題庫，然後建立 session。

```json
{
  "id": "ports",
  "title": "端口專練",
  "description": "端口與服務的雙向對應",
  "referenceIds": ["ports"],
  "categories": [
    {
      "id": "forward",
      "label": "端口 → 服務",
      "filter": { "skill": "port-forward" }
    },
    {
      "id": "reverse",
      "label": "服務 → 端口",
      "filter": { "skill": "port-reverse" }
    },
    {
      "id": "all",
      "label": "全部端口題",
      "filter": { "tags": ["port"] }
    }
  ]
}
```

### filter

```ts
interface QuestionFilter {
  skill?: string;
  tags?: string[];
}
```

- 有 `skill`：題目的 `skill` 必須完全相等。
- 有 `tags`：題目必須包含**全部**列出的 tags（AND）。
- 兩者都有：兩個條件都要成立。
- 至少要指定其中一個。

`id` 在 group 與 category 各自範圍內都要唯一。`referenceIds` 必須指向存在的 reference。

## references

可展開的速查表，例如端口表、CVSS 權重表。

```json
{
  "id": "ports",
  "title": "端口速查表",
  "summaryPrefix": "展開端口速查表",
  "rowUnit": "個端口",
  "columns": ["端口", "協議", "服務"],
  "rows": [
    ["20", "TCP", "FTP 資料通道（data）"],
    ["21", "TCP", "FTP 控制通道（control）"]
  ]
}
```

- `title` 用於表格的無障礙 caption。
- `summaryPrefix` 是 `<summary>` 的文字；若有 `rowUnit`，畫面會自動加上「（N 個端口）」。
- 每個 `row` 的 cell 數量必須等於 `columns` 的數量。
- cell 以字串呈現，不做 HTML 解析。

## 題目 id 的穩定性

錯題本以 `question.id` 記住題目，所以：

- 新題請分配新的唯一 id，並先搜尋是否已有相同或等價題目；重複題只保留第一次出現的 id。
- 2027-01-01 已做過全庫去重：移除重複副本，並把被刪題目的 `skill`／`tags` 轉移到保留題。
- 修改題幹時，如果語意仍然是同一題，**保留 id**，這樣使用者不會失去錯題記錄。
- 不要用 `q1`、`q2` 依陣列位置產生 id；插入一題會讓後面全部錯位。
- 如果刪題，使用者的舊錯題記錄會被 `loadWrongBook` 自動忽略。
- 原始題庫的 id 是由題幹 hash 得來（`pt-<hash>`），已經確保原始 838 題唯一；CWE 專練題使用 `pt-cwe<cwe>-<序號>`（例如 `pt-cwe787-1`），兩者不重疊。

## 驗證

```bash
npm run validate:content
npm test
npm run build
```

- `validate:content`：快速檢查 JSON 結構、重複 id、答案索引、參考表欄數等。
- 完整驗證器在 `src/lib/validatePack.ts`，啟動 app 時也會跑；有錯會直接列出 index。
- `src/tests/content.test.ts` 另外檢查目前滲透測試 pack 的 823 題與分佈；新增其他學科不會影響這些斷言。

## 最小空骨架

```json
{
  "schemaVersion": 1,
  "id": "new-subject",
  "order": 2,
  "code": "NEW101",
  "icon": "NS",
  "title": "新學科練習",
  "shortTitle": "新學科",
  "tagline": "題庫型練習",
  "description": "新學科描述。",
  "sourceNote": "內容來源。",
  "updatedAt": "2026-12-30",
  "theme": { "from": "#22c1a5", "to": "#2d8cff" },
  "difficulties": {
    "easy": { "label": "基礎", "tag": "EASY", "description": "基礎題。" },
    "medium": { "label": "中等", "tag": "MEDIUM", "description": "中等題。" },
    "hard": { "label": "困難", "tag": "HARD", "description": "困難題。" },
    "mixed": { "label": "混合", "tag": "MIXED", "description": "全部難度。" }
  },
  "questions": [],
  "focusGroups": [],
  "references": []
}
```

`questions` 不可為空；至少要放一題才能通過驗證。

## Translation overlay（i18n）

避免為每種語言複製一整套題庫，翻譯以 overlay 檔案描述：

```
src/content/translations/<subject-id>.<locale>.json
```

目前檔案：

```
src/content/translations/penetration-testing.en.json
```

Base pack 是繁體中文；`en` overlay 只存放可翻譯欄位。載入時會先驗證 base pack，再用 overlay 覆寫，因此：

- 題目 `id`、`answer` indexes、`difficulty`、`tags`、`skill`、`theme` 不變。
- UI 會在同一個 session 內即時切換語言，不必重新開始。
- 錯題本與最佳分數以相同 id／difficulty 繼續使用。

### 最外層

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `schemaVersion` | `1` | 格式版本。 |
| `locale` | `en` 等 | 必須是支援的 locale。 |
| `subjectId` | string | 必須對應 base pack 的 `id`。 |
| `title` | string | 英文標題，**不要再包含課程代碼**，因為 UI 已顯示 `code`。 |
| `shortTitle` | string | footer 用短名稱。 |
| `tagline` | string | 標題下的說明。 |
| `description` | string | 首頁卡片描述。 |
| `sourceNote` | string | 內容來源。 |
| `difficulties` | object | `easy`/`medium`/`hard`/`mixed`，每個有 `label`、`tag`、`description`。 |
| `focusGroups` | object | key 為 group id，含 `title`、`description`、`categories`（category id → label）。 |
| `references` | object | key 為 table id，含 `title`、`summaryPrefix`、`rowUnit`、`columns`、`rows`。 |
| `questions` | object | key 為 question id，value 見下。 |

### Question translation

```json
{
  "pt-example": {
    "prompt": "Which service corresponds to TCP port 25?",
    "choices": ["SMTP (email)", "DNS", "POP3", "Telnet"],
    "explanation": "25/TCP is SMTP...",
    "hint": "nmap …"
  }
}
```

- `prompt`、`explanation`：必填。
- `choices`：若原題有 choices，必須提供相同數量、相同順序的英文選項；答案索引不會被翻譯。
- `hint`、`snippet`：若原題有，翻譯檔也必須提供，避免英文介面混入中文。
- `acceptedAnswers`：命令與數值通常不需翻譯；如某語言真的需要改寫可接受答案，可在此欄提供（未提供時沿用 base）。
- 不包含 `answer`：選項順序與正解索引由 base pack 負責。

### 完整性與測試

- `validateSubjectTranslation` 會檢查所有 823 個 question id、選項數、hint／snippet、focus categories 與 reference rows。
- `src/tests/i18n.test.ts` 檢查：
  - 英文翻譯所有題目都被覆蓋；
  - 英文 UI／題幹／選項／解析不含 CJK；
  - 選項數量與答案索引保持不變；
  - 語言切換不影響進行中 session 的答案與鎖定狀態。
- 新增語言時，除了 translation JSON，還需要在 `src/types/i18n.ts` 的 `LOCALES`、`src/i18n/strings.ts` 的字典，以及 `getSubjectTranslation` 的分支加入該 locale。UI 元件本身不用改。

### Base 語言

目前 base pack 是繁體中文，UI 也是繁中／英文雙語。如果某個新學科的 base 內容本身不是中文，仍建議保留一個完整 base pack；overlay 只負責該學科的英語（或其他語言）顯示。不要把 UI 字串寫進 pack，否則同一段文字會在多個學科重複。

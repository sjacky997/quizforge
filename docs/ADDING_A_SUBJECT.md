# 加入新學科

不需要改 React 程式，也不需要改 `src/content/index.ts`。只要加一個 JSON pack。

## 1. 建立檔案

```bash
cp src/content/packs/penetration-testing.json \
   src/content/packs/networking-basics.json
```

把 `id` 改成 `networking-basics`。檔名、`id` 與網址 slug 必須一致。

> `cp` 只是最快得到正確欄位的方式；複製後請清空 `questions`、`focusGroups`、`references`，再填入新內容。

## 2. 填頂層資訊

最少要改：

- `id`、`order`、`code`、`icon`
- `title`、`shortTitle`、`tagline`、`description`
- `sourceNote`、`updatedAt`
- `theme.from` / `theme.to`

`difficulties` 的四個 key（`easy`、`medium`、`hard`、`mixed`）必須都存在。可以直接用原本的文字，或按新學科調整。

## 3. 加入題目

四種題型的格式見 [CONTENT_SCHEMA.md](CONTENT_SCHEMA.md)。以下是可運作的最小 pack：

```json
{
  "schemaVersion": 1,
  "id": "networking-basics",
  "order": 2,
  "code": "NET101",
  "icon": "NW",
  "title": "網絡基礎練習",
  "shortTitle": "網絡基礎",
  "tagline": "單選 · 判斷 · 重點概念",
  "description": "網絡定址、協定與常見工具的基本題。",
  "sourceNote": "內容整理自課堂筆記",
  "updatedAt": "2026-12-30",
  "theme": { "from": "#22c1a5", "to": "#2d8cff" },
  "difficulties": {
    "easy": { "label": "基礎", "tag": "EASY", "description": "基本定義。" },
    "medium": { "label": "中等", "tag": "MEDIUM", "description": "概念辨析。" },
    "hard": { "label": "困難", "tag": "HARD", "description": "計算與情境。" },
    "mixed": { "label": "混合", "tag": "MIXED", "description": "三級混出。" }
  },
  "questions": [
    {
      "id": "nw-001",
      "type": "single",
      "difficulty": "easy",
      "prompt": "IPv4 使用多少位元？",
      "choices": ["16", "32", "64", "128"],
      "answer": 1,
      "explanation": "IPv4 是 32-bit；IPv6 是 128-bit。"
    },
    {
      "id": "nw-002",
      "type": "tf",
      "difficulty": "easy",
      "prompt": "TCP 是 connection-oriented 的協定。",
      "answer": true,
      "explanation": "TCP 需建立連線；UDP 不需要。"
    },
    {
      "id": "nw-003",
      "type": "multi",
      "difficulty": "medium",
      "prompt": "下列哪些是私有 IPv4 位址？",
      "choices": ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "8.8.8.0/24"],
      "answer": [0, 1, 2],
      "explanation": "RFC 1918 私有範圍是 10/8、172.16/12、192.168/16。"
    },
    {
      "id": "nw-004",
      "type": "fill",
      "difficulty": "hard",
      "prompt": "寫出 CIDR：掩碼 255.255.255.0 對應多少？",
      "acceptedAnswers": ["/24", "/24 "],
      "ignoreTokenOrder": true,
      "explanation": "255.255.255.0 有 24 個連續的 1。"
    }
  ],
  "focusGroups": [],
  "references": []
}
```

## 4. 加入專項訓練（可選）

如果某科需要端口、公式、命令等專練，讓題目先帶 `skill` 或 `tags`，再由 `focusGroups` 篩選：

```json
"questions": [
  {
    "id": "nw-010",
    "type": "single",
    "difficulty": "easy",
    "prompt": "哪個端口是 HTTPS？",
    "choices": ["80", "443", "22", "53"],
    "answer": 1,
    "explanation": "HTTPS 預設 443/TCP。",
    "tags": ["port"],
    "skill": "port-forward"
  }
],
"focusGroups": [
  {
    "id": "ports",
    "title": "端口專練",
    "description": "端口與服務對應",
    "referenceIds": ["ports"],
    "categories": [
      { "id": "all", "label": "全部端口題", "filter": { "tags": ["port"] } }
    ]
  }
]
```

篩選邏輯：

- `skill`：完全相等。
- `tags`：全部都要有（AND）。
- 分類的「全部」建議用 `tags`，子分類用 `skill`。這樣即使子分類漏掉某些題，使用者仍可在「全部」找到。

如果不需要速查表，`referenceIds` 設為 `[]`，`references` 也可為 `[]`。

## 5. 加入英文翻譯（可選）

介面的英文字串已在 `src/i18n/strings.ts`，不需要為每個學科重做。要讓新學科有英文版，請新增：

```
src/content/translations/<你的-id>.en.json
```

完整欄位見 [CONTENT_SCHEMA.md](CONTENT_SCHEMA.md) 的「Translation overlay」：

- `subjectId` 必須等於 pack 的 `id`，`locale` 為 `en`。
- 提供 `title`（**不要重複包含 code**）、`shortTitle`、`tagline`、`description`、`sourceNote`。
- 提供四個難度的 `label` / `tag` / `description`。
- 翻譯所有 `questions[...]` 的 `prompt`、`explanation`、`choices`；原題有 `hint`、`snippet` 的要一起翻譯。
- focus groups 與 references 也要逐項翻譯。

完成後：

```bash
npm test
npm run build
```

`build` 會在啟動驗證時檢查該學科所有題目是否都有英文版；測試另外檢查英文題目不含中文、選項數一致與答案索引未變。未通過時不要 commit。

## 6. 驗證

```bash
npm run validate:content
npm test
npm run build
```

然後：

```bash
npm run dev
```

在首頁確認：

- 新學科卡出現，題數與題型正確。
- 標題、描述、顏色、focus 標籤沒有亂碼。
- 四個難度都選得到；題目覆蓋到你預期的難度。
- 專練分類的數字合理，點下去能完成一輪。
- 手機寬度下沒有橫向捲動。

## 7. Commit 與 push

```bash
npm run check
git add src/content/packs/networking-basics.json
git commit -m "content: add networking basics subject"
git push
```

## 檢查清單

- [ ] 檔名 = `id`，且 `id` 是 lowercase kebab-case。
- [ ] 所有 question `id` 唯一；新題沒有重複使用舊 id。
- [ ] 四種難度 key 都存在（即使該難度暫時沒有題目）。
- [ ] `single.answer` 是有效索引；`multi.answer` 是 unique 索引陣列。
- [ ] `fill.acceptedAnswers` 至少有一個答案；需要參數順序時設 `ignoreTokenOrder: false`。
- [ ] `focusGroups` 的每個 category 都有 `skill` 或 `tags`，且 filter 真的命中題目。
- [ ] `referenceIds` 都存在；表格每 row 的 cell 數正確。
- [ ] 如有英文版，所有題目、選項、解析、hint、snippet、focus labels 與 references 都已翻譯，沒有中英混雜。
- [ ] 內容來源與使用權限清楚；題庫不是自己原創時，不要誤用開放授權。
- [ ] `npm run check` 通過。
- [ ] 手機與桌面各看一次首頁與作答頁。

## 如果想加新的題型

現有平台只支援 `single`、`tf`、`multi`、`fill`。加題型需要動程式：

1. `src/types/content.ts` 加 union branch。
2. `src/lib/questions.ts` 的 `prepareQuestion` / `isCorrect` / label。
3. `QuizView.tsx` 的 renderer 與鍵盤操作。
4. `ResultView.tsx` 與 `validatePack.ts`。
5. 測試。

如果只是新的互動方式（例如排序題）但仍可用現有欄位表達，優先考慮新增 `skill` + 專練分類，而不是改題型。

# 來源網站分析

## 原始網站

練習頁面來自：

- URL：<https://ucn4tcy7cpyp.doubao.link/app/app_17mpqeajgbp>
- 標題：**03CIT4062 滲透測試筆試題庫**
- 形式：豆包（Doubao）生成的單頁 HTML，HTML、CSS、題庫與 JavaScript 全部內嵌。
- 資料位置：`const BANK = [...]`、`const PORT_ROWS = [...]`、`const CV_ROWS = [...]`。
- 原始邏輯：約 450 行 vanilla JavaScript，操作 DOM 與 localStorage。

原始頁面外圍還有 Doubao/飛書的 header、watermark、comment iframe 與追蹤 SDK；它們不是練習內容，遷移時全部移除。

## 原始題庫統計

從內嵌的 `BANK` 直接解析，共 **838 題**：

| 題型 | 數量 |
| --- | ---: |
| 單選 `single` | 698 |
| 判斷 `tf` | 63 |
| 多選 `multi` | 39 |
| 填空 `fill` | 38 |

| 難度 | 數量 |
| --- | ---: |
| 基礎 `easy` | 314 |
| 中等 `medium` | 310 |
| 困難 `hard` | 214 |
| 混合 | 838（三級合集，不是題目欄位） |

特殊訓練範圍：

| 範圍 | 數量 |
| --- | ---: |
| 端口 → 服務 | 39 |
| 服務 → 端口 | 39 |
| 全部端口題 | 78 |
| CVSS 指標權重 | 28 |
| CVSS 分數→等級 | 33 |
| CVSS 向量計算 | 19 |
| CVSS 定義概念 | 36 |
| 全部 CVSS | 116 |

速查表：端口 39 列（20、21、22、23、25、53、67、68、69、80、88、110、…、27017），CVSS v3.1 權重 9 列。

以上數量已寫入 `src/tests/content.test.ts`，避免日後無意刪題。

## 原始功能清單

- 三個難度卡 + 混合模式；顯示題數與最佳分。
- 題數：20 / 40 / 60 / 全部。
- 題型：全部 / 單選 / 判斷 / 多選 / 填空。
- 模式：練習（立即解析）/ 考試（交卷後解析）。
- 選項洗牌。
- 錯題本：收集答錯題、答對自動移出、清空、複習。
- 端口專練（雙向、全部）。
- CVSS 專練（權重、等級、計算、定義、全部）。
- 端口速查表、CVSS 權重速查表。
- 作答：單選、判斷、多選（全對才給分）、填空（大小寫、引號、參數順序寬鬆）。
- 練習模式即時解析；考試模式鎖定後不揭露。
- 計時、進度條、答對／答錯數、正確率。
- 結果頁：分數環、錯題回顧、再練一次、只練錯題、回首頁。
- 鍵盤快捷鍵、手機 responsive。

## 遷移對照

| 原始 | 新格式 | 說明 |
| --- | --- | --- |
| `BANK` | `questions` | 838 題轉入；順序不變，之後去重移除部分重複副本。 |
| `q` | `prompt` | 支援反引號 inline code。 |
| `o` | `choices` | `single` / `multi` 使用；`tf` 沒有 choices。 |
| `a`（單選） | `answer: number` | 0-based index。 |
| `a`（判斷） | `answer: boolean` | `0` → `true`，`1` → `false`。 |
| `a`（多選） | `answer: number[]` | 保持 index。 |
| `a`（填空） | `acceptedAnswers: string[]` | 保持多個可接受答案。 |
| `e` | `explanation` | 解析。 |
| `t` | `type` | 相同的四個值。 |
| `d` | `difficulty` | `e` → `easy`、`m` → `medium`、`h` → `hard`。 |
| `pre` | `snippet` | 掃描結果／程式碼。 |
| `hint` | `hint` | 填空 placeholder。 |
| `loose: false` | `ignoreTokenOrder: false` | 少數順序敏感填空題。 |
| `p` / `pd` | `tags: ["port"]` + `skill` | `f` → `port-forward`、`r` → `port-reverse`。 |
| `cv` / `cvd` | `tags: ["cvss"]` + `skill` | `w`/`sev`/`calc`/`def` → `cvss-*`。 |
| `PORT_ROWS` | `references[ports]` | 39 列。 |
| `CV_ROWS` | `references[cvss]` | 9 列。 |
| 端口／CVSS 按鈕 | `focusGroups` | UI 只認 filter；端口與 CVSS 不再是硬編碼。 |

### 題目 id

原始程式用題幹的 djb2 hash 產生 `q<base36>`。新 pack 沿用同一個 hash，加上 `pt-` 前綴：

```
pt-q1a2b3c
```

所以 838 題的 id 都唯一且可重新推導，不依賴題目順序。

## 保留的行為

- 難度卡的題數與最佳分：`stats[difficulty]`。
- 20 / 40 / 60 / 全部；不足時退回全部。
- 選項洗牌；判斷題不洗牌。
- 練習模式：單選／判斷一選即鎖定；多選／填空按「確認答案」後鎖定。
- 考試模式：單選可改答案但不能回首頁；多選／填空確認後鎖定；交卷後看解析。
- 錯題本：只收集有作答且答錯的題目；答對移除。
- 專練與錯題本 session 一律練習模式。
- 結果頁文案門檻：90 / 75 / 60 分。
- 四種題型的按鍵快捷鍵（1–9 / A–I）。
- 端口與 CVSS 專練的數量與分類。

## 刻意的改進

1. **多學科首頁**：原始頁面只有一科；新首頁從 pack registry 自動列出學科卡。
2. **資料 schema**：原本 `BANK` 是沒有型別的巨大陣列；新格式有型別、ID、難度名詞與可選 tags。
3. **自動發現**：`import.meta.glob` 找到所有 pack；不需要在程式內加入 subject 設定。
4. **自動驗證**：啟動時檢查索引、重複 id、reference 與 focus 設定；原本沒有。
5. **單元測試**：填答比對、選項洗牌、計分、錯題本、題庫完整性與雙語 overlay 共有 37 個測試。
6. **練習/考試狀態機**：原本以多個 DOM class 與 closure 控制；現在以不可變 session state 表達。
7. **重練範圍**：原本在結果頁按「再練一次」可能回到目前選的難度，而不是原本的專練範圍；新版用 `origin` 重建同一範圍。
8. **無障礙**：按鈕語意、`aria-pressed`、`aria-live`、progressbar、表格 caption、鍵盤 focus 樣式。
9. **安全渲染**：不再用 `innerHTML` 拼接題目；題目文字由 React 當文字節點渲染，只有反引號 inline code 被轉成 `<code>`。
10. **CSS**：保留原深色視覺語言，但重整為 module scale、responsive 與 reduced-motion。
11. **部署**：原本只能在豆包平台；新版可 build 成靜態檔，GitHub Pages workflow 模板已附（目前未啟用）。
12. **錯誤訊息**：內容格式錯誤會在 build/啟動階段以 index 指出，而不是靜默少題。
13. **中英雙語**：新增 English UI 與 823 題的英文 overlay；可在 session 進行中切換，進度與錯題本不受影響。
14. **CWE 專練與去重**（2026-12-31／2027-01-01）：追加 32 題 CWE 專練題（其後因重複移除 3 題）、CWE 專練（單一 All 分類）與 CWE 速查表；之後全庫移除 47 題重複題，目前共 823 題。

## 英文版本

原始頁面只有繁體中文。新版新增：

- UI 字典：`src/i18n/strings.ts`（`zh-Hant` / `en`）。
- 題庫 overlay：`src/content/translations/penetration-testing.en.json`，覆蓋全部 823 題的題幹、選項、解析，以及有 hint／snippet 的題目。
- 專練名稱、難度描述、端口／CVSS 速查表與 footer 來源文字也有英文版。
- 題目 `id`、答案索引、選項數、難度與 tags 不變；英文版不是第二份獨立題庫，而是疊在繁中 base pack 上。
- 翻譯由 AI 輔助，使用標準資安術語；已通過完整性、選項數、索引與無 CJK 字元的自動測試。高風險考試前仍建議人工抽查。
- 切換語言時，`localizeSession` 以 question id 與原選項次序重建顯示文字，因此正在作答的 session 不會被重置。

## 未保留的部分

- Doubao 的標題列、浮水印、留言 iframe、平台 SDK：與學習內容無關。
- 原始 localStorage key（`pt4062_quiz_stats_v2`、`pt4062_wrongbook_v1`）：新站使用不同 key 與不同的 origin，舊進度不可能直接沿用；未來若有需要可寫 migration，但跨 origin 的舊資料本身無法讀取。
- 原始網站的即時熱更新：靜態 repo 不需要。
- 原始頁面中與練習功能無關的註解與 stub。

## 已知差異／限制

- 原本的端口／CVSS 專練是按鈕直接建立 session，沒有顯示「難度」；新版一樣，但 badge 顯示分類名稱。
- 原始填空說明是「大小寫、引號與參數順序不計」；新版對個別 `loose: false` 的題目改成更精確的提示。
- 原本頁面使用 `alert`/`confirm`；新版保留 `confirm`，未改成自訂 modal，以減少 UI 複雜度。
- 原始 838 題的答案未被修改；原始 `BANK` 直接轉換後，於 2026-12-31 追加 32 題 CWE 專練題，並於 2027-01-01 移除 47 題重複題（端口 27、CVSS 11、CWE 3、一般 6），目前共 823 題。
- 目前沒有後端與帳號；進度只在本機 browser。
- 題庫全部打包進前端，未來學科變多需要 lazy load，詳見 [ARCHITECTURE.md](ARCHITECTURE.md)。

## 內容權利

原始頁面頁腳標示：

> 內容整理自課件與 Exam Master Notes

課程講義與 Exam Master Notes 的著作權可能屬於課程作者或機構。這個 repo 目前沒有替題庫內容指定開放授權；在公開再分發前，應先確認你是否有權把題目上傳到公開 repo。程式碼與內容的權利狀態是分開的。

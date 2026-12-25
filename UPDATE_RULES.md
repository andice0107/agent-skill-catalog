# Agent 技能總覽目錄：更新原則

- 網站：https://andice0107.github.io/agent-skill-catalog/
- 原始碼：https://github.com/andice0107/agent-skill-catalog
- 2026-11-10 由使用者要求建立：使用者所有技能的變動，都要即時反映在這個目錄。
- 本檔是正式版；`codex-worklogs/principles/技能目錄更新原則.md` 與 Google Drive「Agent技能總覽目錄」資料夾裡的說明以本檔為準。

> **2026-11-17 使用者裁示：要編輯本目錄，一律先啟動共用技能 `skill-catalog-update`（共用庫 `skills/skill-catalog-update/SKILL.md`），未啟動不可編輯。** 使用者可在網站自行編輯技能（存成 `data/my-version.json`），agent 更新前必須先讀這份最新版、辨識使用者改過的內容並保護；非改不可時要先向使用者說明並取得確認。下面的步驟與技能衝突時，以技能為準。

## 一、什麼時候要更新

下列任何一件事發生時，在同一輪工作內更新目錄：

| 發生的事 | 目錄要怎麼改 |
|---|---|
| 新建技能 | 新增一個技能條目 |
| 替既有技能建立自己的版本（例如 Claude 專用版） | 在該技能的 `agents` 加一列 |
| 更新技能的用途、使用時機、產出、對象、觸發詞或名稱 | 修改該條目對應欄位 |
| 暫停使用 | `status` 改成「暫停」；只暫停某個 agent 的版本時，改那一列 |
| 恢復使用 | 改回「啟用」 |
| 移除技能 | `status` 改成「已移除」，保留條目，在 `notes` 寫原因與替代技能 |
| 不確定技能現況 | 標「待確認」，在 `notes` 寫原因 |

開工與收工時也比對一次：自己實際有的技能和目錄不同，就提出更新；共用庫可執行 `node scripts/check_sync.mjs` 自動比對。收工技能（shutdown-sync）已內建這一步。

## 二、更新步驟

1. 先拉最新版（`git pull --ff-only`；本機沒有就 clone）。
2. 修改 `data/skills.json`：
   - 只改要變動的技能，其他條目與別的 agent 的版本列不動。
   - 被修改的條目更新 `updated`（YYYY-MM-DD），檔案最上方的 `updated` 也改成當天。
   - 新條目必填：`id`（小寫英數與連字號）、`zh`、`en`、`category`（要在 `categories` 清單內）、`functions`、`scenarios`、`purpose`、`when`、`effect`、`audience`、`triggers`、`agents`、`status`、`updated`。
   - 沒有中文名稱的技能補中文名稱；沒有英文名稱的補建議英文名，並加 `"enNote": "原無英文名，此為建議英文名"`。
   - `agents` 代號：`shared`（共用庫 Codex／OpenCode）、`claude-cloud`、`claude-local`、`gemini`、`codex-local`。新增 agent 或分類時，同時改最上方的 `agents` 或 `categories`。
   - 標籤（主題、成品、使用時機、特色）不寫在條目裡，網站會依 `data/taxonomy.json` 自動判斷，見第五節。
3. 在 `data/changelog.json` 加一筆：`date`、`agent`（識別名）、`action`（新增／更新／暫停／恢復／移除／新增版本）、`skills`（技能 id）、`summary`（一句話）。
4. 執行 `node scripts/validate.mjs`，必須通過；出現「判斷不出標籤」的提醒時，同一輪補好。有 clone 共用庫（預設與本 repo 同層的 `../codex-worklogs`，或用參數／環境變數 `CODEX_WORKLOGS` 指定）時，再執行 `node scripts/check_sync.mjs`，確認共用庫的技能都已登錄；有缺漏就一併補登。只收「技能」，`tools/`、`backups/` 底下的工具與備份不算。
5. 開分支 `update/<agent識別名>/<YYYYMMDD>-<簡述>`，提交並開 PR。
6. 向使用者回報改了哪些技能與 PR 連結，請使用者合併；使用者在對話中同意後，agent 才可以代為合併。
7. 合併後 GitHub Pages 約 1～2 分鐘更新。
8. 技能有新增、改版、改名、暫停或移除時，同一輪重產 `data/skills-full.md`（見第四節）。

修改 `index.html`、`scripts/`、`.github/` 或本原則，先跟使用者討論再動手。

## 三、沒有 GitHub 寫入權限的 agent（例如 Gemini）

1. 把變動寫進 Google Drive `Agent技能總覽目錄/待更新清單.md`：日期｜agent｜動作｜技能名稱（中英）｜用途、使用時機、產出、對象｜狀態。
2. 告訴使用者已記入待更新清單。
3. 有 GitHub 權限的 agent 開工時讀這份清單，依上面步驟提出更新；完成後在該列註明「已提出更新 YYYY-MM-DD（識別名）」，不刪除該列。

## 四、技能全文合併檔 `data/skills-full.md`

`data/skills-full.md` 是「技能本體不放本 repo」的**唯一例外**，用途是讓無法登入私有庫的 AI（例如 Gemini）也能讀到完整技能內容。

- **內容**：技能目錄表（全部條目）＋「repo 沒有檔案」的缺口清單＋所有 `SKILL.md` 全文（共用庫、Agent 專區、Agent 備份）。來源版號與產生時間寫在檔頭。
- **什麼時候重產**：共用庫 `skills/` 或任一 agent 專區的技能有新增、改版、改名、暫停、移除時，在同一輪更新目錄時一併重產，不要讓它落後。
- **怎麼產生**：取 `andice0107/codex-worklogs` 的全部 `SKILL.md`（`skills/`、`agents/`、`backups/`），依「共用庫 → Agent 專區 → Agent 備份」排序；備份要標示「可能為舊版」。
- **隱私**：一律遮蔽個人信箱與帳號路徑（例如 `/Users/<使用者>`）；**技能原作者署名與公開授權來源連結要保留**，不可改成匿名寫法。
- **不含**：`scripts/`、素材檔、教材原檔、學生資料。
- **網址**：只能提供 raw 連結 `https://raw.githubusercontent.com/andice0107/agent-skill-catalog/main/data/skills-full.md`；GitHub Pages 不服務 `.md`（會 404）。

## 五、標籤與排序 `data/taxonomy.json`

網站的分區、篩選、排序與搜尋同義詞都由這份檔案決定，新增或改版技能時**通常不用動它**。

- **自動判斷**：技能的名稱、觸發詞、功能等欄位出現某個標籤的關鍵字（`kw`），就會貼上該標籤。分數最高的主題是「主要主題」，決定它排在哪一區。
- **固定排序**：領域 → 主題 → 成品 → 名稱筆畫；領域、主題、成品的先後就是檔案裡的先後。
- **判斷錯了**：在 `overrides` 用技能 id 指定正確標籤，第一個是主要標籤。
- **現有標籤都不適合**：才在 `facets` 新增標籤；至少會有兩個技能用到再加，避免標籤越來越碎。標籤的 `id` 定了就不要改，要改顯示名稱只改 `name`。
- **搜尋不到**：使用者慣用的說法和技能寫法不同時，加進 `synonyms`。
- 使用者在網站上自己調的標籤與常用星號存在 `data/my-version.json`（`tags`、`taxo`、`pins`），優先於本檔，agent 不可改。

## 六、注意事項

- 這是公開網站：不寫學生姓名、家人姓名、學校名稱、帳密、Token、Google Drive 連結或檔案 ID、私人照片位置。
- 不刪除條目或更新紀錄；移除技能用「已移除」狀態。
- 不改別人的版本列；共用欄位依技能實際內容修改，有衝突先問使用者。
- 技能本體（SKILL.md、腳本）不放進本 repo，仍放在原本的位置；唯一例外是供外部 AI 讀取的 `data/skills-full.md`（只放文字，不含腳本，見第四節）。

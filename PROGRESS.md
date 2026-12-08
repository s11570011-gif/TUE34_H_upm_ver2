# V2.0 開發紀錄

## 本階段完成的功能

- 延續 V1.0 Flask 遊戲引擎與原始 Python 規則，保留雙人輪流猜測、大小提示、差距移動、猜中後重抽密碼、30 格勝利條件。
- 建立 Three.js 程序化 3D 碼頭場景：有厚度的 0～30 格棋盤、兩枚立體棋偶、碼頭燈、公開猜值板及封閉密碼箱。
- 加入斜俯視、俯視、全景、事件特寫鏡頭切換。
- 加入棋偶待機跳動、逐格移動、猜中亮片、勝利煙火與棋偶慶祝舞動。
- 加入自動事件鏡頭、跳過動畫、低效能模式及玩家／時間／回合／進度 HUD。
- 建立 Flask JSON API、Windows 本機啟動說明及 Render Blueprint 設定。

## 修改／新增的檔案

- `app.py`：Flask 頁面與 JSON API。
- `game/engine.py`、`game/__init__.py`：遊戲規則模組（由 V1.0 延續）。
- `templates/index.html`：遊戲介面。
- `static/css/style.css`：響應式 UI 樣式。
- `static/js/game.js`：前後端互動、HUD 與遊戲流程。
- `static/js/scene3d.js`：Three.js 場景、棋盤、棋偶、燈光、動畫及鏡頭。
- `tests/test_game.py`：規則與狀態測試。
- `requirements.txt`、`render.yaml`、`README.md`、`.gitignore`。
- `original_game.py`：保留使用者原始程式碼供對照。

## 實際測試結果

| 測試項目 | 結果 | 說明 |
|---|---|---|
| Python 語法編譯 | 通過 | `app.py`、`game/engine.py`、`original_game.py` |
| 遊戲規則單元測試 | 通過 | 5 項測試全數通過：移動門檻、大小提示與範圍縮小、非法範圍拒絕、猜中重抽、抵達終點及結束鎖定 |
| JavaScript 語法檢查 | 通過 | `node --check` 檢查 `game.js` 與 `scene3d.js` |
| Flask API／頁面測試 | 未執行 | 執行環境未安裝 Flask；嘗試安裝時因 DNS／網路不可用而失敗，不能標示為通過 |
| Chrome／WebGL 實際畫面測試 | 未執行 | 此執行環境沒有可用的互動式 Chrome 瀏覽器驗收 |
| Render 部署測試 | 未執行 | 尚未連接 GitHub／Render 帳號部署 |

## 尚未完成／限制

- 目前遊戲狀態存在 Flask 單一程序記憶體，不支援多個獨立房間或跨程序同步。
- Three.js 與字型由 CDN 載入，需要網路連線；尚未做離線資源打包。
- 尚未在實際 Windows Chrome、Render 雲端環境進行端到端瀏覽器驗收。
- 尚未做專業 3D 美術模型或完整聲音設計；現有模型與特效為程序化卡通風格。
- Flask API 的執行期測試尚未完成，需在安裝 `requirements.txt` 後再驗證。

## 下一階段建議

依原四階段規劃，V3.0 可再精修動畫曲線、事件過場、音效與粒子品質；本次 V2.0 到此停止，不自行展開下一階段。


## 試玩後修正（V2.0 修正版）

- 修正猜測結果 API：不再將內部計算的 `difference` 回傳給前端。
- 修正前端回饋文字：只顯示密碼較大／較小／猜中提示及實際前進格數，不顯示與正確答案的差距。
- 增加單元測試，確認回傳結果不含 `difference`，公開狀態也不含秘密密碼。
- 棋盤外觀曾誤做成中央直線格軌；本次依檔案庫《終極密碼大富翁.html》修正為 9×9 外圍環繞式 31 格路線，中央留白，路線順序為底部向右、右側向上、頂部向左、左側向下。

### 修正版測試

| 測試項目 | 結果 |
|---|---|
| Python 語法編譯 | 通過 | `app.py`、`game/engine.py`、`original_game.py` 編譯成功 |
| 遊戲規則與差距不外洩測試 | 通過 | 5 項單元測試全數通過，含 API 不回傳 `difference` 的檢查 |
| JavaScript 語法檢查 | 通過 | `game.js`、`scene3d.js` 均通過 `node --check` |
| Chrome／Render | 尚未執行 | 仍需使用者端實際試玩與部署驗收 |


## 試玩回報修正（依原始棋盤檔案）

### 本次完成
- 依檔案庫 `終極密碼大富翁.html` 的 CSS Grid 與 JavaScript `coords` 邏輯，將 Three.js 棋盤改為 9×9 外圍環繞式路線。
- 31 格座標順序與來源一致：底邊 `[9,1]` 至 `[9,9]`、右邊 `[8,9]` 至 `[2,9]`、頂邊 `[1,9]` 至 `[1,2]`、左邊 `[2,1]` 至 `[8,1]`。
- 中央保留留白區；公開猜值板移至棋盤左側；密碼箱移至棋盤後方。
- 兩枚棋子依 31 格座標移動，並在各格稍微錯開，避免完全重疊。
- 保留原有不顯示「猜測差距」的回饋方式；API 結果、事件紀錄及歷史紀錄均不回傳 `difference` 欄位。

### 本次實際測試
| 測試 | 結果 | 說明 |
|---|---|---|
| Python 單元測試 | 通過 | 5 項遊戲規則測試全數通過 |
| Python 語法編譯 | 通過 | `app.py`、`game/engine.py`、`original_game.py` |
| JavaScript 語法檢查 | 通過 | `game.js`、`scene3d.js` 通過 `node --check` |
| 棋盤路線靜態檢查 | 通過 | 驗證四邊座標順序與舊直線座標已移除 |
| 差距欄位靜態／單元檢查 | 通過 | 回傳結果、last_event、history 不含 `difference` |
| Flask API 實際測試 | 未執行 | 此執行環境未安裝 Flask，無法啟動測試用戶端 |
| Chrome 3D 視覺驗收 | 未執行 | 需在使用者 Windows Chrome 實際檢視 |
| Render 部署驗收 | 未執行 | 需推送修正版至 GitHub 後重新部署 |

### 尚未完成與後續
- 尚未在 Chrome 實際確認 3D 環繞棋盤的視覺比例、窄視窗版面及棋子沿格移動效果。
- 尚未重新部署 Render。
- 本次僅修正既有 V2.0 的棋盤路線及差距資訊呈現，不展開其他新階段功能。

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

# V3.0 動畫及互動演出

## 本階段完成的功能
- 沿用 V2.0 的 Three.js 場景、9×9 外圍 31 格棋盤、棋偶模型及 Flask 遊戲流程，沒有重建專案或更動遊戲規則。
- 改善棋子移動演出：依序經過每一格，使用平滑緩動與逐格彈跳，抵達目標格後同步更新棋子所在格數。
- 新增猜中密碼時的獨立跳躍慶祝動畫，並保留彩色亮片粒子。
- 強化煙火粒子爆散、重力下墜與淡出；灑花加入飄落、旋轉及較長的持續時間。
- 強化雙棋子結算舞蹈，讓兩枚棋偶聚集後持續擺動跳舞。
- 改善粒子生命週期：粒子消失時釋放幾何與材質資源；跳過動畫時清除動畫、粒子並重置棋偶旋轉狀態。
- 保留低效能模式的粒子數量調整、陰影切換，以及既有跳過動畫按鈕。

## 本階段修改的檔案
- `static/js/scene3d.js`：逐格移動、猜中跳躍、亮片、煙火、灑花、勝利舞蹈及粒子更新／清理。
- `static/js/game.js`：猜中密碼事件觸發棋偶跳躍與亮片演出。
- `PROGRESS.md`：新增 V3.0 開發紀錄與測試結果。

## 實際測試結果
| 測試項目 | 結果 | 說明 |
|---|---|---|
| Python 單元測試 | 通過 | 5 項既有遊戲規則測試全數通過。 |
| Python 語法編譯 | 通過 | `app.py`、`game/engine.py`、`original_game.py` 編譯成功。 |
| JavaScript 語法檢查 | 通過 | `static/js/game.js`、`static/js/scene3d.js` 通過 `node --check`。 |
| 動畫功能靜態檢查 | 通過 | 檢查逐格移動、猜中跳躍、亮片、煙火、灑花、勝利舞蹈、跳過動畫等 9 項程式特徵。 |
| Flask API／本機伺服器測試 | 未執行 | 目前執行環境未安裝 Flask，無法啟動 Flask API。 |
| Chrome／WebGL 實際視覺測試 | 未執行 | 雖偵測到 Chromium 執行檔，但本次未啟動完整 Flask + CDN + WebGL 遊戲流程，因此不宣稱通過。 |
| Render 部署測試 | 未執行 | 本次未連接 GitHub／Render，也未部署。 |

## 尚未完成的功能與限制
- 尚未在 Windows Chrome 實機確認不同效能電腦上的動畫流暢度、粒子負載及視覺效果。
- 尚未完成音效、可調整動畫速度或更多勝利結算畫面；這些不屬於本階段已完成項目。
- Three.js 仍透過 CDN 載入，需要可連線的網路環境。
- Flask API 與 Render 端到端測試仍待具備相依套件及部署環境後執行。

## 下一階段建議
- 依原規劃進入 V4.0「運鏡與品質改善」：檢查事件鏡頭的構圖與轉場、窄視窗重新取景、不同視窗比例、效能與無障礙操作。
- V3.0 僅完成動畫及互動演出，本次不提前執行 V4.0。


## V3.0 修正補充：密碼範圍與可猜數字（2026-12-15）

- 密碼改為只從 2～99 抽取，1 與 100 不會成為答案。
- 範圍上下界視為不可猜的邊界；玩家只能輸入 `lower + 1` 至 `upper - 1`。
- 猜小時將下界更新為本次猜測值；猜大時將上界更新為本次猜測值。
- 前端輸入框的 min/max、placeholder、提示文字與送出前檢查同步採用排除邊界的規則。
- 新增測試：排除 1/100、密碼抽取範圍，以及目前範圍的嚴格內部猜測限制。


### 範圍修正測試紀錄

- `python -m unittest discover -s tests -v`：7 項測試全部通過。
- `python -m py_compile app.py game/engine.py original_game.py`：通過。
- `node --check static/js/game.js`：通過。
- `node --check static/js/scene3d.js`：通過。
- Flask API／Chrome 瀏覽器實測：未執行（目前執行環境未安裝 Flask，亦未啟動瀏覽器）。


## V3.2 明亮卡通介面調整（依照使用者提供的參考圖）
- 將原本深藍科技碼頭色系改為奶油白、天空藍、明黃、橘珊瑚與草綠色。
- 3D 棋盤改用明亮的黃／橘交錯格、淺色地台與綠色場景底色；保留 9×9 外圍 31 格路線、棋子與動畫程式。
- 更新頁首、面板、輸入框、狀態標籤、規則卡及勝利視窗的視覺配色。
- 更新頁面文案，移除「研究碼頭／DOCK」作為主要品牌描述。
- 本次僅為視覺風格調整，不更動遊戲規則及 API。
- 測試結果：`python -m unittest discover -s tests -v`，7 項遊戲規則測試全部通過；`python -m compileall` 通過；`node --check` 檢查 `scene3d.js` 與 `game.js` 均通過。
- 尚未執行：Chrome／WebGL 視覺驗收及 Render 線上部署驗收。

# V4.0 運鏡、光影、特效及測試

## 本階段完成的功能
- 延續 V3.2 明亮卡通主題、9×9 外圍 31 格棋盤、雙人玩法、密碼範圍限制及 V3.0 動畫，不重建專案、不更動遊戲規則。
- 改善相機構圖：依場景容器長寬比調整視距，窄版畫面拉遠取景；斜俯視、俯視、全景及事件特寫均使用同一組相機定位流程。
- 修正相機轉場目標插值，使用目前相機注視點作為轉場起點，減少切鏡時畫面目標跳動。
- 視窗尺寸改變時重新計算投影與相機構圖；事件特寫記住目前玩家，縮放視窗時可重新對準該玩家。
- 改善事件運鏡時機：玩家完成移動後重新對準棋子，讓特寫聚焦在移動後的位置。
- 調整場景補光與主光強度，使用較柔和的暖色主光及側向補光，保留明亮主題。
- 強化低效能模式：降低像素比、陰影貼圖解析度及粒子上限；一般模式亦設粒子上限，避免特效累積過多。

## 本階段修改的檔案
- `static/js/scene3d.js`：響應式相機取景、相機目標平滑插值、事件玩家追焦、光源配置、低效能陰影及粒子上限。
- `static/js/game.js`：玩家移動完成後重新設定事件特寫鏡頭。
- `README.md`：更新 V4.0 功能與測試說明。
- `PROGRESS.md`：新增本階段開發紀錄。

## 實際測試結果
| 測試項目 | 結果 | 說明 |
|---|---|---|
| Python 單元測試 | 通過 | `python -m unittest discover -s tests -v`，7 項全部通過。 |
| Python 語法編譯 | 通過 | `app.py`、`game/engine.py`、`original_game.py` 編譯成功。 |
| JavaScript 語法檢查 | 通過 | `static/js/game.js`、`static/js/scene3d.js` 通過 `node --check`。 |
| V4 相機／光影靜態檢查 | 通過 | 7 項檢查：響應式取景、相機目標插值、事件玩家追焦、低效能陰影、粒子上限、平滑轉場及補光配置。 |
| Flask API／本機伺服器 | 未執行 | 執行環境未安裝 Flask，未能啟動伺服器。 |
| Chrome／WebGL 實際視覺驗收 | 未執行 | 雖有 Chromium 執行檔，但缺少 Flask 且未執行完整網頁流程；不宣稱通過。 |
| Render 部署驗收 | 未執行 | 本次未連接 GitHub／Render。 |

## 尚未完成的功能與限制
- 尚未在 Windows Chrome 實機確認不同視窗比例下的實際取景、陰影品質及粒子流暢度。
- 尚未執行 Flask API 端到端測試及 Render 部署驗收。
- Three.js 仍由 CDN 載入，遊戲載入 3D 場景時需要網路連線。

## 下一階段建議
- 四個規劃階段已完成；建議先在使用者 Windows Chrome 進行實機驗收，依實際畫面回報修正問題。本次 V4.0 到此停止，不自行新增第五階段。


# V4.0.1 勝利棋子消失與雙棋子跳舞修正

## 問題原因
- 原本 `victoryDance()` 將棋子直接移到固定世界座標，且未依照終點位置定位，可能造成贏家棋子看起來消失或離開棋盤視野。
- 勝利後 `render(state)` 與事件處理結尾的 `render(gameState)` 仍會呼叫 `updatePositions()`，把棋子位置重設回棋盤座標，覆蓋跳舞動畫，因此跳舞無法持續顯示。

## 修正內容
- `victoryDance(winnerIndex)` 改為以獲勝者實際停留的終點格作為中心，將兩顆棋子排在終點附近，持續上下跳躍並左右搖擺。
- 勝利演出啟動後設定 `victoryActive`，`updatePositions()` 不再把棋子吸回原棋格，避免 `render()` 覆蓋慶祝位置。
- 明確設定兩顆棋子 `visible=true`，避免棋子因可見狀態殘留而消失。
- `skipAnimations()` 及重新開始時解除勝利鎖定，兩顆棋子恢復正常位置更新。
- `game.js` 傳入獲勝玩家索引，讓慶祝隊形以真正的贏家為定位基準。

## 修改檔案
- `static/js/scene3d.js`
- `static/js/game.js`
- `README.md`
- `PROGRESS.md`

## 實際測試結果
- `python -m py_compile app.py game/engine.py original_game.py`：通過。
- `python -m unittest discover -s tests -v`：7 項通過。
- `node --check --input-type=module < static/js/scene3d.js`：通過。
- `node --check --input-type=module < static/js/game.js`：通過。
- 勝利動畫靜態檢查：確認 `victoryDance(winnerIndex)`、`victoryActive` 防止位置覆寫、雙棋子可見狀態及 reset 解鎖程式均存在。
- Chrome／WebGL 實際勝利流程：未執行，仍需在使用者瀏覽器驗收。

## 尚未完成與下一步
- 尚未在 Chrome 實際觸發抵達第 30 格的勝利流程確認視覺效果。
- 建議部署此修正版後，進行一次實際勝利測試；若棋子仍有遮擋或鏡頭構圖問題，再依畫面調整隊形位置。
- 本次只修正勝利慶祝，不新增其他階段功能。

## V4.2 勝利演出修正（2026-12-15）

### 本次完成
- 將雙棋子勝利跳舞改為獨立的 `victoryDanceState`，由主動畫迴圈每幀直接更新位置、旋轉及顯示狀態，不再依賴一般移動/待機動畫佇列。
- 勝利開始時取消兩顆棋子的其他動畫，強制顯示兩顆棋子並將其安排在第 30 格終點附近。
- 新增 `victory` 攝影機構圖，以終點為中心拉遠取景，避免特寫鏡頭只拍到單一棋子。
- `skipAnimations()` 會清除勝利動畫狀態，供重新開始時恢復一般遊戲。

### 修改檔案
- `static/js/scene3d.js`
- `static/js/game.js`
- `PROGRESS.md`
- `README.md`

### 實際測試結果
- `python -m unittest discover -s tests -v`：7 項通過。
- `python -m py_compile app.py game/engine.py`：通過。
- `node --check static/js/scene3d.js`：通過。
- `node --check static/js/game.js`：通過。
- 勝利動畫狀態與攝影機分支靜態檢查：通過。
- Windows Chrome / WebGL 實際觸發終點演出：本環境未執行，仍需部署後驗收；因此不宣稱畫面效果已實機通過。

### 尚未完成
- 尚未在使用者的 Render 網站及 Chrome 環境實際確認勝利演出。
- 未調整勝利字幕設計或新增音效。

### 下一步建議
- 將本版部署至 Render，使用測試局讓任一玩家抵達第 30 格，確認兩顆棋子都留在鏡頭內並持續跳舞；再按重新開始，確認棋子回到起點。


## V4.3 勝利結算視窗延遲與半透明調整（2026-12-15）

### 本次完成
- 勝利演出啟動後延遲 5 秒才顯示結算視窗，讓玩家先看到煙火、灑花及雙棋子跳舞。
- 結算遮罩改為低透明度，移除整個 3D 畫面的模糊效果，避免遮住背景慶祝動畫。
- 結算卡片改為半透明奶油色，保留文字可讀性並讓後方棋子動態仍可辨識。
- 重新開始時清除尚未觸發的結算視窗計時器，避免重開後舊視窗突然出現。

### 修改檔案
- `static/js/game.js`：新增勝利結算視窗計時器，延遲 5000 毫秒顯示，重開時清除計時器。
- `static/css/style.css`：調整勝利遮罩與結算卡片透明度及 backdrop-filter。
- `README.md`：補充勝利結算顯示時序。
- `PROGRESS.md`：記錄本次修改及測試結果。

### 實際測試結果
- `python -m py_compile app.py game/engine.py original_game.py`：通過。
- `python -m unittest discover -s tests -v`：7 項通過。
- `node --check --input-type=module < static/js/scene3d.js`：通過。
- `node --check --input-type=module < static/js/game.js`：通過。
- 靜態檢查確認結算視窗延遲值為 5000 毫秒、重新開始會清除計時器，且遮罩 `backdrop-filter` 已取消：通過。
- Chrome／WebGL 實際視覺驗收：未執行。

### 尚未完成
- 尚未在使用者的 Render 網站及 Chrome 環境實際確認 5 秒後結算卡片顯示時，兩顆棋子仍持續跳舞且清晰可見。

### 下一步建議
- 部署後實際觸發勝利，確認前 5 秒完整播放慶祝演出，之後半透明結算卡片出現但不遮擋棋子；並測試按「再玩一局」不會出現延遲的舊結算視窗。

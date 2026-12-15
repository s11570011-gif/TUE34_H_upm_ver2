# 終極密碼大富翁 V4.0

雙人猜數字競賽結合 3D 棋盤。後端使用 Flask，前端使用 Three.js（透過 jsDelivr CDN 載入），3D 棋盤、棋子、燈光、攝影機、亮片與煙火皆以程序化方式建立。

## 功能

- 兩位玩家輪流猜測 1～100 的終極密碼。
- 依原始 Python 規則計算移動：差距 0 前進 5 格；1～5 前進 4 格；6～10 前進 3 格；11～20 前進 2 格；21～35 前進 1 格；36 以上不移動。
- 猜中後若尚未獲勝，抽取新密碼並將範圍重設為 1～100。
- 首位抵達第 30 格的玩家獲勝。
- 31 格立體棋盤依照原始《終極密碼大富翁.html》設計：9×9 外圍環繞路線，中央留白；編號順序沿底部、右側、頂部、左側排列。另有兩枚程序化 3D 棋偶、碼頭研究道、公開猜值板與封閉密碼箱。
- V3.0 動畫演出：棋偶待機跳動、逐格彈跳移動、猜中時跳躍與亮片、勝利煙火爆散／灑花飄落及雙棋偶聚集慶祝舞動。
- 動畫可跳過；低效能模式會降低粒子數量、陰影貼圖解析度及畫面像素比，以減少繪圖負擔。
- 斜俯視、俯視、全景及事件特寫鏡頭；依視窗長寬比重新取景，事件特寫會追焦目前玩家；可關閉自動切鏡、跳過動畫及啟用低效能模式。
- HUD 顯示目前玩家、範圍、回合、時間、玩家位置與進度。

## 棋盤路線

3D 棋盤沿用檔案庫原始 HTML 的座標順序：先由左下沿底邊往右，再沿右邊往上、頂邊往左，最後沿左邊往下。共 31 格（0～30），第 0 格為起點、第 30 格為終點。棋子會依此路線逐格移動，不是直線棋盤。

## 本機啟動（Windows）

1. 安裝 Python 3.10 或更新版本。
2. 在專案根目錄開啟 PowerShell 或命令提示字元。
3. 建立並啟用虛擬環境：

   ```powershell
   py -m venv .venv
   .venv\Scripts\Activate.ps1
   ```

4. 安裝套件：

   ```powershell
   py -m pip install -r requirements.txt
   ```

5. 啟動：

   ```powershell
   py app.py
   ```

6. 使用 Chrome 開啟 `http://127.0.0.1:5000`。

Three.js 由 CDN 載入，因此遊玩時需要網路連線。遊戲本身不使用付費 AI API，也不依賴外部 3D 模型素材。

## Render 部署

專案已附 `render.yaml`。將整個資料夾推送至 GitHub，於 Render 選擇 New → Blueprint，連結該 repository 並套用 `render.yaml`。Render 會執行：

- Build：`pip install -r requirements.txt`
- Start：`gunicorn app:app`

## API

- `GET /api/state`：取得公開遊戲狀態（不包含秘密密碼）。
- `POST /api/guess`：JSON body `{"guess": 42}`。
- `POST /api/reset`：重新開始一局。

## 專案結構

```text
ultimate_password_monopoly_v2/ （本次交付為 V3.0 動畫更新版）
├── app.py
├── game/
│   ├── __init__.py
│   └── engine.py
├── templates/index.html
├── static/
│   ├── css/style.css
│   └── js/
│       ├── game.js
│       └── scene3d.js
├── tests/test_game.py
├── original_game.py
├── requirements.txt
├── render.yaml
├── README.md
└── PROGRESS.md
```

## 注意事項

- 目前遊戲狀態儲存在 Flask 程序記憶體中，適合課堂展示或單一遊戲房間；多房間／多人同時連線需要另行加入 session 或資料庫。
- 前端 3D 畫面需支援 WebGL 的 Chrome 瀏覽器。
- 本專案使用 Google Fonts Noto Sans TC 與 jsDelivr Three.js CDN；程序化 3D 幾何、材質及特效為本專案即時生成。若需完全離線使用，需將字型及 Three.js 套件改為本地資源。


### 密碼範圍規則補充

每局密碼只會從 **2～99** 抽取，答案不會是 1 或 100。畫面顯示的上下界是不可猜的邊界；玩家必須猜測兩端之間的整數。例如初始邊界為 1～100，可猜數字為 2～99。


## V3.2 介面主題
本版依照團隊提供的明亮手繪大富翁參考圖，採用奶油白、天空藍、明黃、橘珊瑚與草綠色。遊戲規則、雙人競賽流程及 3D 棋盤路線維持原有設計。


### V3.2 驗證紀錄
- Python 單元測試：7 項通過。
- Python 語法編譯：通過。
- JavaScript 語法檢查（game.js、scene3d.js）：通過。
- 尚未執行 Chrome／WebGL 實際畫面驗收與 Render 部署驗收。


## V4.0 運鏡與品質改善

- 相機依 3D 容器長寬比調整取景，窄視窗會拉遠鏡頭以盡量保留完整棋盤。
- 相機切換使用目前注視點作為插值起點，減少轉場時的構圖跳動。
- 事件特寫在棋子移動完成後重新對準玩家；視窗尺寸改變時依目前鏡頭模式重新取景。
- 調整暖色主光與側向補光；低效能模式降低陰影解析度、像素比與粒子數量。
- 已完成 Python 單元測試 7 項、Python 語法編譯、JavaScript 語法檢查及 7 項 V4 靜態檢查。Chrome/WebGL 實際驗收與 Render 部署尚未執行，詳見 `PROGRESS.md`。


### V4.0.1 勝利慶祝修正

勝利時兩顆棋子會以獲勝者的終點格為中心聚集，持續上下跳躍及左右搖擺。勝利動畫期間會暫停一般棋子座標同步，避免畫面重新 render 時將棋子拉回棋盤位置；重新開始或跳過動畫時會解除鎖定並恢復正常位置更新。

驗證：Python 單元測試 7 項通過、Python 語法編譯通過、兩個 JavaScript 模組語法檢查通過。Chrome/WebGL 實際勝利演出尚未執行，需在部署後驗收。

### V4.2 勝利演出修正
勝利時使用獨立的勝利動畫狀態持續更新兩顆棋子的位置與旋轉，避免一般待機/移動動畫覆蓋跳舞；鏡頭切換至以終點為中心的 victory 構圖。重新開始會清除勝利動畫狀態。Chrome/WebGL 實際勝利演出仍需部署後驗收。

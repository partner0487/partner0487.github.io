# partner0487.github.io

我的個人網站：https://partner0487.github.io

這裡除了放自我介紹，也是我試各種網頁想法的地方。想到什麼新東西就做成一個區塊塞進來，所以每一塊背後幾乎都有一個想試的功能。

網站從 2025/02 開始做，整個網站是純 HTML / CSS / JavaScript，沒有用框架。

共用的設計參數（主色、圓角、陰影、動畫曲線）放在 [css/polish.css](css/polish.css)，每一頁最後載入，固定在上方的毛玻璃導覽列、首頁開場和學歷卡片的 grid 排版、區塊標題統一成粗體加一小段漸層線都在這裡。全站字型只用 Noto Sans TC（英文字也是），只有 RPG 面板用像素字型俐方體11號（Cubic 11）。

## 各區塊做了什麼

網站分成三頁：首頁、關於、興趣。作品放在首頁的寶箱裡。

### 首頁（[index.html](index.html)）

**自我介紹**
- **彈跳 blob 背景**：幾個模糊的彩色圓用 `requestAnimationFrame` 在畫面裡亂跑，碰到邊界就反彈。（[js/blob.js](js/blob.js)）
- 一句簡介和「關於我」按鈕
- 社群圖示列：GitHub、Email、Discord、YouTube、TikTok、Twitch
- **翻面卡**：「斜咖軟體人」旁邊的照片，正面是兔兔，點一下會彈起來在空中轉兩圈半，落地換成本人照片，再點翻回來（Web Animations API + CSS 3D `backface-visibility`）（[js/flip.js](js/flip.js)）

**My Project（開箱掉寶）**
- **3D 模型嵌入**：用 three.js 載入 Minecraft 寶箱的 GLB 模型（[js/chest.js](js/chest.js)）。three.js 是 r170，用 `importmap` 以 ES module 從 CDN 載入
  - 滑鼠移動時寶箱會跟著轉；點開時蓋子打開（用動畫權重在關閉和打開的姿勢之間補間），開過一半作品就噴出來
- **點寶箱開箱**：讀 [data/projects.json](data/projects.json)，每個作品變成一個掉落物，從箱口沿拋物線噴出、落在寶箱周圍浮動
  - 依 projects.json 的類別分區排：每個類別排成一塊，上面有類別名稱。寬的畫面擺在寶箱左右、窄的（手機、打開卡片時）擺在寶箱上下，放不下就先縮小寶箱、再縮小作品；太矮的畫面（橫放的手機）退回不分類、從寶箱往外挑空格的排法
  - 落點都是先在螢幕上算好，再用 raycasting 換算回 3D 座標；類別名稱是疊在上面的 DOM，每一幀把位置投影回螢幕，跟著鏡頭移動
  - 滑鼠移到作品上顯示名稱
  - **點作品**：用 `camera.setViewOffset` 把寶箱和掉落物整個平移到左邊，右邊滑出那個作品的卡片（手機改成卡片從下面滑上來）。點空白處、按 Esc 或 × 收起
  - **長出草地**：開箱的同時，整個區塊最底下從中間往兩邊一欄一欄冒出草地方塊，左右兩邊再冒出樹、花、草叢和蘑菇，會隨風輕輕搖；掉落物會避開它們
    - 方塊和植物的像素圖都是用 canvas 一格一格畫的（沒有用 Minecraft 的材質檔），疊在 3D 畫面上面的 DOM，用 CSS transition 播動畫
  - 再點寶箱，作品會飛回去，草地和花草也會收起來
  - 網址 `#projects` 會自動開箱，`#projects/<repo>` 會再打開那個作品的卡片
- **列表模式**：寶箱右下角（手機在底部）的「用列表看所有作品」按鈕，在寶箱下面展開一般的卡片列表，依分類排好（[js/project-list.js](js/project-list.js)、[css/project-list.css](css/project-list.css)）。給不想玩寶箱、或手機跑 3D 太吃力的人；列表一載入就先排好（藏起來），搜尋引擎也讀得到作品文字。網址 `#project-list` 會直接打開
- 新增作品只要改 [data/projects.json](data/projects.json)，寶箱和列表都會更新
- 演變：一開始點寶箱是播傳送門影片再跳到作品頁；後來作品頁整個合併進寶箱

### 關於（[about.html](about.html)）

**研究方向、學歷**
- 每間學校一張卡片（左邊學校和年份、右邊系所和說明，手機改成上下排）
- 學校 logo 可以點，連到系網站；地點連到 Google 地圖

**RPG 角色面板**
- 做成經典 JRPG 的視窗（深藍漸層、白框、像素字型俐方體11號），資料在 [data/character.json](data/character.json)（[js/status.js](js/status.js)）
  - **角色**：像素頭像（自己的 OC 轉成 48×48 的像素圖，images/profile/oc-pixel.png）、職業（`classPath` 轉職路線：初心者 → 一轉 → 二轉，點職業可以看轉職紀錄）、稱號、ARPG 屬性（左欄有顏色：HP 熱情、MP 點子、VIT 體力、LUK 幸運、CHA 魅力；右欄紫色：STR 實作、INT 智力、SPD 速度、PER 眼力、ELO 口才；條的顏色寫在 `color`）和遊戲屬性（`gamer`：定位「大腦型玩家」，TAC 博弈、DEX 操作、ACC 準度）；等級 = 從 `startedCoding` 開始寫程式到現在的月數，EXP 條是這個月過了幾天
  - **寵物**：`pets` 一隻一列，排三列（`null` 的位置是空位：虛線框中間一個 +，欄位寫 ＿＿）。小樹累了就捲成一球睡覺，小奈會翻肚子討摸、冒愛心；院子的天空跟著看的人當地時間換成早上、中午、傍晚、晚上（`SKIES`）；院子左上角的衣服按鈕可以幫牠們穿脫衣服（`outfit` 是衣服名稱，像素圖的穿法寫在 `PET_SPRITES` 的 `clothes`）；`sprite` 對到 js/status.js 裡的 `PET_SPRITES`；圖是照片照著畫的，在 js/status.js 裡用字串一格一格畫。只有切到這一頁、而且面板在畫面上時才跑動畫
  - **技能**：等級 = 實際有在寫的月數 = `base`（到 `githubFrom` 為止手動估的月數，一學期的課算 6）＋ 之後 GitHub 上有 commit 改到這個語言檔案的月份；Git 則是有 commit 的月份數。GitHub 的部分由 [scripts/github_activity.py](scripts/github_activity.py) 統計成 [data/github-activity.json](data/github-activity.json)，GitHub Action（[.github/workflows/github-activity.yml](.github/workflows/github-activity.yml)）每週一自動跑一次，有變化才 commit。依等級排序，進度條是跟最高等技能的比例；選一個技能，下方對話框會用打字機效果說明，並列出用它做過的作品，點了打開首頁寶箱的那張卡片
  - **成就**：徽章，還沒達成的顯示「???」；有 `image` 的成就（右上角 ✦）可以點開看獎狀或證書，圖放在 images/achievements（上傳前先遮掉身分證字號、生日、學號等個資）
  - 可以用鍵盤操作：← → 換分頁、↑ ↓ 移動、Enter 選擇；點對話框直接顯示完整文字
  - 捲到面板才開始跑數字和進度條（`IntersectionObserver`）
- **數字雨背景**：用 canvas 畫駭客任務那種往下掉的字元，用 `ResizeObserver` 跟著面板大小重設（[js/matrix.js](js/matrix.js)）
- 字型：俐方體11號（[Cubic 11](https://github.com/ACh-K/Cubic-11)，OFL 授權，放在 [fonts/](fonts/)）是有繁體中文的點陣字。原本用的 DotGothic16 是日文字型，缺「狀」「值」「說」等 40 幾個繁體字，缺的字會變成平滑字體夾在像素字中間，所以換掉。俐方體目前只缺「筊」，這個字會用 Noto Sans TC 顯示

### 以前的作品頁
- 一開始用 GitHub API 抓所有 repo、依程式語言篩選。後來改成自己整理在 JSON，因為 API 有次數限制，也會抓到不想放的 repo
- 之後用 **Vue 3**（CDN）改寫過一次，練習 `ref`、`computed`、`v-for`。現在作品都放進首頁的寶箱了，那個版本留在 git 歷史裡
- [project.html](project.html) 現在只負責把舊連結轉到首頁的寶箱

### 興趣（[interests.html](interests.html)）

**I'm a Gamer**
- 點右邊的遊戲 icon：
  - 背景影片會淡出再換成那款遊戲的影片
  - 左邊卡片會有上下捲動的切換動畫
- 滑鼠移到 icon 上會在左邊顯示遊戲名稱，正在看的那款外面有一圈主題色
- 還沒選遊戲時背景是主題色的柔和光暈加點陣，不是一整片白
- 有詳細圖的遊戲會顯示圖片，點圖片可以放大
- 手機版的動畫方向跟桌機不同（[js/gamer.js](js/gamer.js)）

**我的動漫清單**
- **3D 環形卡牌**：上面選分類（進行中、各年份、未看、未看續作），那一類的封面排成一圈（[js/anime.js](js/anime.js)）
  - 純 CSS 3D：每張卡 `rotateY(第幾張 × 角度) translateZ(半徑)`，整圈再往後推一個半徑；半徑跟著張數變大，所以 52 部的那年是一個大轉輪、一次看到 7～9 張
  - 每一幀依「離正前方幾度」調整大小和透明度，正前方那張放大、下面顯示片名、看到第幾集和標記（⭐ 推薦、🎬 電影、⏩ 看解說…）
  - 閒置時（剛進頁面、或 6 秒沒操作）整圈慢慢旋轉；可以拖曳 / 手指滑（放開時順著速度多滑一點再停在最近的一張）、點某張轉到正前方、方向鍵切換；換分類時舊的一圈縮小淡出、新的展開
  - 少於 8 部的分類把清單重複排滿一圈，不然另外幾張會轉到背面看不到
  - 搜尋會跳到那部所在的分類並轉過去，Enter 看下一筆
- **清單從記事本來**：我平常用記事本記（✅ 完成、🥰 推薦、🎬 電影、⏩️ 解說、🇨🇳🇯🇵🇰🇷 真人影劇，重複幾次 = 看了幾遍，進行中後面接集數表情），[scripts/anime_txt.py](scripts/anime_txt.py) 把 txt 轉成 [data/anime.json](data/anime.json)
- **封面**：[scripts/anime_covers.py](scripts/anime_covers.py) 用 Bangumi（有中文片名）搜尋、比對片名挑最像的，找不到再用 AniList；下載成 280px 寬的 WebP 放在 images/anime，對應記在 [data/anime-covers.json](data/anime-covers.json)，對錯的可以手動指定關鍵字或條目編號再跑一次。`--sheet` 會輸出一張全部封面的總覽圖方便檢查

**我的 LeetCode**（動漫清單下面，頁面最後一區；[js/leetcode.js](js/leetcode.js)、[css/leetcode.css](css/leetcode.css)）
- 難度圓環（簡單／中等／困難各解幾題、全站各有幾題）、統計數字（通過率、寫題天數、最長連續、提交次數）、最近一年的提交熱力圖、前十名標籤（點了篩選題目）、可以依難度／標籤／關鍵字篩選的題目列表，每題連到 LeetCode 題目和 GitHub 上的程式碼
- 題目列表一開始顯示 5 題，按「顯示全部」展開；換篩選條件會回到 5 題
- 資料：[scripts/leetcode.py](scripts/leetcode.py) 把 LeetCode 公開的 GraphQL（帳號 `i6bpDvBt7B`，不用登入）和 [myLeetCode](https://github.com/partner0487/myLeetCode) repo（檔名 = 題號）整理成 [data/leetcode.json](data/leetcode.json)，GitHub Action（[.github/workflows/leetcode.yml](.github/workflows/leetcode.yml)）每天跑一次，有變化才 commit。題目的題名、難度、標籤查過就存著，之後只查新題
- 每題可以在 `.cpp` 開頭註解自己寫說明（都選填），列表會顯示：`@approach 方法`、`@complexity 時間 / 空間`、`@note 心得`
- runtime 和記憶體要登入 LeetCode 才查得到，所以沒有收

### 每一頁都有
- **文字入場特效**（[js/reveal.js](js/reveal.js)、[css/reveal.css](css/reveal.css)）：捲到才播、只播一次
  - 首頁「Hello」往上浮、名字逐字彈出、社群圖示依序出現；「斜咖軟體人」像鍵盤打字一樣，游標後面一個字一個字打出來
  - 關於的標題淡入、標題下的線從中間畫出來、三間學校依序滑上來；興趣的「I'm a Gamer」先是亂跳的英文字母，再從左到右定格（每個字母先固定寬度，標題不會左右晃）
  - 效果和選擇器寫成一張表，HTML 不用改；`<head>` 先幫 `<html>` 加 `rv-on` 才藏起來，系統關掉動畫的人直接看到完整文字。藏起來的規則用 `:where()` 壓低權重，入場後的樣式才蓋得過去
- **手機版選單**：[js/site.js](js/site.js) 負責漢堡選單、響應式斷點、標示目前頁面，沒有用 jQuery 或其他套件
- **字型**：Google Fonts 只載入 Noto Sans TC（400、500、700），中英文都用它，不同電腦和手機看起來才會一樣；Google 把中文字型切成很多小塊，瀏覽器只下載頁面用到的字。RPG 面板另外用自己放的像素字型俐方體11號（約 400 KB，只有關於頁會載入）
- **換頁轉場**：首頁、關於、興趣之間切換時淡入淡出，導覽列固定不動（CSS 的 `@view-transition`，在 [css/polish.css](css/polish.css)）。不支援的瀏覽器照舊直接換頁，系統關掉動畫的人也不會播
- **回到頂端**：關於、興趣這種長頁面捲超過一個畫面，右下角會出現按鈕（js/site.js 產生）。首頁最下面是全螢幕的寶箱，按鈕會擋到作品卡片，所以首頁不放
- **footer**：社群連結和 Email
- **個性簽名**：首頁自我介紹結尾和每頁 footer 的「P4RTNER」。[images/profile/signature.webp](images/profile/signature.webp) 只當 CSS 遮罩用（`mask`），顏色由 CSS 決定：淺色深藍黑、深色米白、footer 一律白色；捲到時用 `clip-path` 由左往右「寫」出來（js/site.js），系統設定減少動態效果的人會直接顯示
- **搜尋引擎**：首頁 `<head>` 有 JSON-LD 結構化資料（網站作者 +7／夥伴，和 GitHub、YouTube 等帳號），每頁有 canonical 網址；[sitemap.xml](sitemap.xml) 列出三頁，[robots.txt](robots.txt) 指向它。[404.html](404.html) 是找不到網址時 GitHub Pages 顯示的頁面，資源都用 `/` 開頭的絕對路徑，因為它可能出現在任何路徑底下
- **深色模式**：預設跟著系統主題，導覽列的太陽 / 月亮按鈕可以手動切換，選擇存在 `localStorage`。主題在 `<head>` 裡的一小段 script 就先決定好（寫在 `<html data-theme>`），才不會先閃一下白畫面。樣式集中在 [css/dark.css](css/dark.css)；寶箱的 3D 背景和數字雨是在 JS 裡畫的，聽 `themechange` 事件重畫

## 專案結構

```
index.html          首頁
about.html          關於：研究方向、學歷、能力面板
project.html        舊作品頁，轉到首頁的寶箱（noindex）
404.html            找不到網址時的頁面
sitemap.xml、robots.txt  給搜尋引擎
interests.html      興趣：遊戲、動漫、LeetCode
css/                各區塊的樣式；base.css 是共用的版面（格線、選單、文字），polish.css 是共用的設計參數，site.css 是每頁共用的 footer 等
js/                 各區塊的程式
images/             profile、social、schools、games、projects、lang（程式語言 icon）、achievements（獎狀）、favicon
videos/             遊戲背景影片
models/             3D 模型
data/               作品、動漫清單、角色面板、GitHub 活動、LeetCode 的資料
scripts/            github_activity.py：統計 GitHub 上各語言有寫的月份
                    leetcode.py：整理 LeetCode 解題紀錄
                    anime_txt.py、anime_covers.py：動漫清單和封面
.github/workflows/  自動更新 GitHub 活動（每週）和 LeetCode（每天）的資料
```

## 在本機執行

作品、動漫清單、LeetCode 都會用 `fetch` 讀 JSON，直接雙擊打開 HTML 會被瀏覽器擋，要開一個本機伺服器：

```bash
python -m http.server
```

然後打開 http://localhost:8000

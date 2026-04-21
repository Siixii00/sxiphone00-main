# Sxiphone

一個以網頁技術實現的仿 iOS 介面應用程式，提供豐富的互動功能和角色扮演體驗。

## 前排致謝

Linux.do站、類腦、堆堆、尾巴鎮的所有大佬，謝謝你們的貢獻和經驗分享，讓這個網頁端應用程式得以成功製作完成。
感謝製作開源資料的製作者，感謝所有的小手機使用者，感謝過程裡參與測試的人員，感謝所有願意給予回饋和等待的人。
特別感謝SullyOS的製作者對於記憶系統的指導、電波系老師開放內建使用了打磨無數次的象牙塔、月讀預設系統。

## 專案簡介

Sxiphone 是一個模擬手機介面的網頁應用程式，使用純前端技術（HTML、CSS、JavaScript）開發，無需後端即可運行。專案採用模組化設計，每個應用程式都是獨立的元件，方便擴展和維護。
本開源專案開放二改，但需附上原Readme連結，如需傳播給朋友可直接貼上本專案Github網址；本專案開發者僅保留署名權。

**開發工具**：Gemini、VS Code  
**使用模型**：Gemini 3、Claude Sonnet 4.5、Gpt-5.2-codex、Gpt-5.3-codex、Gpt-5.4、Glm-5、Minimax-m2.5、Kimi-k-2.5

**輔助插件**：Roo code、Cline、Kilo code、Unify chat Provider、Live server  
**目前狀態**：持續開發中

---

## 開源資料庫與依賴

### CDN 資源

#### Firebase（即時資料庫）
```html
<script src="https://www.gstatic.com/firebasejs/9.17.1/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.17.1/firebase-database-compat.js"></script>
```
- **用途**：即時資料同步、雲端儲存
- **官網**：https://firebase.google.com/

#### Transformers.js（瀏覽器端機器學習）
```javascript
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.1';
```
- **用途**：本地語音辨識（Whisper）、文字向量化嵌入
- **GitHub**：https://github.com/xenova/transformers.js

#### LocalForage（增強型本地儲存）
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/localforage/1.10.0/localforage.min.js"></script>
```
- **用途**：IndexedDB/LocalStorage 統一介面、大容量本地儲存
- **GitHub**：https://github.com/localForage/localForage

#### Google Fonts
```html
<link href="https://fonts.googleapis.com/css2?family=SF+Pro+Display:wght@200;400;600&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,500,0,0" rel="stylesheet">
```

#### Font Awesome（圖示庫）
```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
```
- **官網**：https://fontawesome.com/

#### Lucide Icons（圖示庫）
```html
<script src="https://unpkg.com/lucide@latest"></script>
```
- **官網**：https://lucide.dev/

### npm 套件

| 套件 | 版本 | 用途 | 連結 |
|------|------|------|------|
| `vite` | ^8.0.5 | 前端建置工具 | [官網](https://vitejs.dev/) |
| `canvas` | ^3.2.3 | 圖像處理 | [npm](https://www.npmjs.com/package/canvas) |
| `fortel-ziweidoushu` | ^1.3.4 | 紫微斗數計算 | [npm](https://www.npmjs.com/package/fortel-ziweidoushu) |
| `lunar-ts` | ^1.0.1 | 農曆計算 | [npm](https://www.npmjs.com/package/lunar-ts) |

---

## 功能特色

### 核心功能

- **仿 iOS 介面**：高度還原 iOS 的視覺設計和互動體驗
- **多應用程式支援**：內建 40+ 個應用程式
- **角色扮演系統**：可自訂角色設定，進行沉浸式對話
- **本地儲存**：所有資料儲存於瀏覽器 localStorage，無需登入
- **藍牙連接**：支援 Web Bluetooth API，可連接藍牙裝置
- **PWA 支援**：可安裝到桌面，支援離線使用

---

## 應用程式清單

### 通訊類應用

#### 聊天（Chat）
- 即時訊息對話
- 支援表情符號、貼圖
- 圖片發送與生成
- 位置分享
- 轉帳/紅包功能
- 語音訊息（錄音發送、文字轉語音）
- 語音通話（含通話錄音）
- 偷看心聲功能
- 查手機功能

#### 電話（Phone）
- 通話記錄管理
- 通話錄音播放
- 聯絡人管理

#### 交換日記（Exchange Diary）
- 角色視角日記
- 自動生成每日對話總結
- 支援多角色日記

---

### 社交媒體應用

#### Facebook
- 模擬 Facebook 介面
- 貼文、按讚、留言功能
- 動態消息牆

#### Instagram
- 模擬 Instagram 介面
- 限時動態功能
- 相片牆瀏覽

#### Twitter（推特）
- 模擬 Twitter 介面
- 推文、轉推、書籤
- 通知、探索功能
- 個人主頁

#### Weverse
- 粉絲社群平台模擬
- 藝人互動功能

#### Bubbles
- 粉絲社群平台模擬
- 藝人互動功能

#### LOFTER
- 創作社群平台模擬
- 文章發布功能

#### AO3
- 同人作品平台模擬
- 小說閱讀功能

---

### 影音平台應用

#### YouTube
- 影音平台模擬
- 影片播放功能
- 推薦系統

#### Bilibili
- 影音平台模擬
- 彈幕功能
- 番劇追蹤

#### Twitch
- 直播平台模擬
- 實況聊天功能

#### 劇場（Theater）
- Netflix 風格互動式內容播放器
- 支援自訂 HTML 內容
- 世界設定導入（世界書、聊天歷史、自訂）
- 參與者選擇（角色/用戶/NPC）
- 性向設定（一般/BL/GL/BG/後宮/逆後宮）
- 內容分級系統（普遍級至限制級）
- 18+ 年齡確認機制
- HTML 模板快速插入
- 播放進度追蹤
- 我的片單功能

---

### 生活應用

#### 天氣（Weather）
- 天氣預報
- 位置設定
- 多日預報

#### 音樂（Music）
- 音樂播放器
- 歌詞顯示
- 播放清單管理

#### Chrome
- 瀏覽器模擬
- 網頁瀏覽
- 歷史記錄

#### 購物（Taobao）
- 購物平台模擬
- 商品瀏覽
- 購物車功能

#### 外送（Delivery）
- 外送平台模擬
- 訂單追蹤

#### 酒館（Pub）
- SillyTavern 整合
- 角色對話

#### 約會（Dating）
- 約會應用
- 場景編輯器
- AI 控制器（自動問候、跟隨玩家、閒置反應）
- 時間系統（模擬時間流逝、可調速度）
- 6 種約會場景（咖啡廳、公園、電影院、餐廳、海灘、圖書館）

#### 谷子圖鑒（Guzi Guide）
- 周邊商品圖鑒
- 收藏管理

#### 每日食譜（Daily Recipe）
- 食譜推薦
- 烹飪指南

#### TimeTree
- 行事曆
- 行程管理

---

### 創作工具

#### 智畫師（Smart Painter）
- AI 繪圖工具
- LoRA 管理

#### 相簿（Album）
- 相簿管理
- 圖片上傳
- 桌布設定

#### 番茄鐘（Pomodoro）
- 番茄工作法計時器
- 專注時間管理

---

### 遊戲娛樂

#### 消消樂（Match-3）
- 三消遊戲
- 關卡系統


#### 街機廳（Arcade）
- 街機遊戲合集

#### 漂流瓶（Drift Bottle）
- 占卜小店
- 東方占卜（紫微斗數、梅花易數、流年流月流日）
- 西方占卜（塔羅占卜、西洋占星）

---

### 占卜功能詳解（漂流瓶應用）

#### 東占（東方占卜）

| 功能 | 描述 |
|-----|------|
| 紫微斗數 | 中國傳統命理學，分析命盤十二宮位 |
| 梅花易數 | 易經占卜系統，支援時間起卦與數字起卦 |
| 流年流月流日 | 農民曆運勢分析，結合節氣計算 |

#### 西占（西方占卜）

| 功能 | 描述 |
|-----|------|
| 塔羅占卜 | 互動式洗牌、切牌、選牌，支援多種牌陣 |
| 西洋占星 | 本命盤、雙人合盤 |

#### 塔羅牌系統

本專案支援三種經典塔羅牌系統，每種牌系皆有完整的 78 張牌意資料與專屬牌面圖片。

##### 1. 偉特塔羅（Rider-Waite-Smith）
- **起源**：1909 年由 A.E. Waite 與 Pamela Colman Smith 創作
- **特點**：最廣泛使用的塔羅牌系，圖像豐富，適合初學者
- **牌數**：78 張（22 張大阿爾克納 + 56 張小阿爾克納）
- **資料來源**：[tarot-api](https://github.com/ekelen/tarot-api)

##### 2. 托特塔羅（Thoth Tarot）
- **起源**：由 Aleister Crowley 設計，Lady Frieda Harris 繪製（1938-1943）
- **特點**：圖像充滿神秘學與埃及象徵，適合進階使用者
- **牌面圖片**：維基共享資源（Wikimedia Commons）

##### 3. 馬賽塔羅（Tarot de Marseille）
- **起源**：法國傳統塔羅牌，17-18 世紀發展成熟
- **特點**：圖案簡潔古典，強調數字與符號
- **牌面圖片**：維基共享資源（Wikimedia Commons）

#### 塔羅牌陣

| 牌陣 | 張數 | 用途 |
|-----|------|------|
| 單張指引 | 1 | 當下指引與建議 |
| 三張牌陣 | 3 | 過去/現在/未來 |
| 塞爾特十字 | 10 | 全面分析 |
| 關係牌陣 | 7 | 感情關係分析 |
| 二選一牌陣 | 6 | 選擇決策 |

---

### 金融工具

#### Kakaopay
- 支付工具模擬
- 紅包/轉帳功能
- 錢包餘額追蹤
- 交易記錄

#### 禮物商店（Gift Shop）
- 禮物券商店

#### 表情商店（Emoji Shop）
- 表情包商店

#### 主題商店（Theme Shop）
- 主題商店

---

### 系統工具

#### 設定（Settings）
- 系統設定
- 角色管理
- 用戶管理
- API 設定

#### 外觀（Appearance）
- 外觀設定
- 主題切換
- 自訂顏色
- 手機框架設定

#### Passkey
- 藍牙裝置連接與控制
- 支援 Web Bluetooth API

#### Widget
- 小工具管理

#### 世界書（Worldbook）
- 世界書設定
- 角色設定檔管理
- 多模型世界書支援

#### 輔助觸控（Touch）
- 輔助觸控設定
- 懸浮球功能

---

## 記憶系統

Sxiphone 內建三維記憶系統（Memory3D），參考 [Ombre-Brain](https://github.com/P0luz/Ombre-Brain) 的設計理念並進行全面升級。

### 核心特性

| 特性 | 說明 |
|------|------|
| **三維記憶結構** | 感官維度 + 時空維度 + 情感維度 |
| **五感自動提取** | 從對話文本自動提取視覺、聽覺、嗅覺、味覺、觸覺 |
| **時空坐標記錄** | 時間、地點、情境的立體標註 |
| **可配置睡眠週期** | 用戶自定義睡眠時間（默認凌晨 2-6 點） |
| **循環學習機制** | 收集記憶 → 消化沉澱 → 下次對話讀取 → 新記憶 |
| **多維度檢索** | 感官、時空、情感三者並行檢索後融合 |
| **本地優先存儲** | 當日記憶存本地，睡眠後推送至 Obsidian Vault |
| **遺忘曲線衰減** | 改進版艾賓浩斯衰減引擎，舊記憶自動淡化 |

### 循環學習機制（感知週期）

記憶系統採用**循環學習**而非單向流程，讓記憶成為立體的學習過程：

```
┌─────────────────────────────────────────────────────────┐
│                    循環學習週期                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│    新記憶 ──→ 睡眠處理 ──→ 長期記憶庫                   │
│       ↑                           │                     │
│       │                           ↓                     │
│       │                    消化沉澱                     │
│       │                      │                          │
│       │                      ↓                          │
│       │               值得放下？                         │
│       │              ↙        ↘                         │
│       │         是              否                       │
│       │          ↓               ↓                       │
│       │    標記已解決      收集記憶                     │
│       │          │               │                       │
│       │          ↓               ↓                       │
│       │    加速淡化         記錄感知                     │
│       │          │               │                       │
│       │          └───────┬───────┘                       │
│       │                  ↓                               │
│       │           下次對話啟動                           │
│       │                  │                               │
│       │                  ↓                               │
│       └────────── recall() → collect_memory() → awake() │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### 收集記憶（Collect Memory）

這確保了記憶是**立體的**而非平面的——每次對話都建立在過去的沉澱之上。

### 系統架構

```
用戶對話 → 五感提取 → 時空標註 → 三維記憶構建
    ↓
短期記憶池（本地 SQLite）
    ↓
睡眠週期處理（可配置時間）
    ├─ NREM 1-2：記憶分類、去重、標籤
    ├─ NREM 3：深度整合、提取核心、建立連結
    └─ REM：情感處理、生成感知、創造性重組
    ↓
長期記憶庫（Obsidian Vault）
    ↓
每日喚醒（recall → collect_memory → awake）
    ↓
多維度檢索（感官+時空+情感並行融合）
    ↓
循環學習（新記憶 → 睡眠周期 → 形成感知 → 下次對話）
```

### 記憶系統模組

#### 核心模組（memory_3d/core/）

| 檔案 | 功能描述 |
|------|----------|
| `memory_3d.py` | 三維記憶數據結構定義 |
| `sensory_extractor.py` | 五感提取器（LLM API + 規則匹配雙重保障） |
| `spatiotemporal_tagger.py` | 時空標註器（時間、地點、情境） |
| `memory_3d_builder.py` | 三維記憶構建器 |

#### 存儲模組（memory_3d/storage/）

| 檔案 | 功能描述 |
|------|----------|
| `short_term_pool.py` | 短期記憶池（本地 SQLite） |
| `markdown_store.py` | Obsidian Vault 存儲（Markdown + YAML） |
| `index_manager.py` | 多維度索引管理 |
| `schema.sql` | SQLite 數據庫結構 |

#### 睡眠系統（memory_3d/sleep/）

| 檔案 | 功能描述 |
|------|----------|
| `sleep_engine.py` | 睡眠週期引擎（APScheduler 定時任務） |
| `nrem_processor.py` | NREM + REM 處理器 |

#### 喚醒系統（memory_3d/awakening/）

| 檔案 | 功能描述 |
|------|----------|
| `daily_awakening.py` | 每日喚醒流程（回憶 + 準備對話） |
| `collect_cycle.py` | 循環學習核心（消化沉澱 + 收集記憶） |

#### 檢索系統（memory_3d/search/）

| 檔案 | 功能描述 |
|------|----------|
| `fusion_search.py` | 多維度融合檢索（並行三通道 + 加權融合） |

#### MCP 工具（memory_3d/mcp/）

| 檔案 | 功能描述 |
|------|----------|
| `server_3d.py` | MCP 服務器實現 |
| `tools_3d.py` | MCP 工具集 |

### MCP 工具列表

| 工具 | 功能 |
|------|------|
| `hold` | 存儲記憶（自動提取五感 + 時空） |
| `recall` | 浮現或檢索記憶（無參數=浮現未解決，domain="collect"=讀收集記憶） |
| `recall_3d` | 三維記憶檢索 |
| `collect_memory` | 從源記憶生成收集（模型帶走的感受） |
| `sleep` | 手動觸發睡眠週期 |
| `awake` | 每日喚醒流程 |
| `conversation_start` | 對話啟動完整流程（recall → collect_memory → awake） |
| `get_status` | 獲取系統狀態 |

### 配置說明

```yaml
# 睡眠週期配置（可配置時間）
sleep:
  enabled: true
  start_time: "02:00"      # 可配置開始時間
  end_time: "06:00"        # 可配置結束時間
  timezone: "Asia/Taipei"  # 時區

# 每日喚醒配置
awakening:
  enabled: true
  recall_days: 7           # 回憶過去 N 天
  min_importance: 5        # 最低重要性閾值

# 多維度檢索配置
search:
  sensory_weight: 0.3      # 感官維度權重
  spatiotemporal_weight: 0.3  # 時空維度權重
  emotional_weight: 0.4    # 情感維度權重
```

### 記憶存儲格式

每個記憶以 Markdown + YAML 格式存儲於 Obsidian Vault：

```markdown
---
id: memory_20260420_160000
created_at: 2026-04-20T16:00:00+08:00
importance: 7
tags: [社交, 咖啡廳, 朋友]

# 感官維度
sensory:
  visual:
    scenes: [咖啡廳, 窗邊座位]
    colors: [暖黃色燈光]
  auditory:
    sounds: [輕音樂, 咖啡機運轉聲]
  olfactory:
    scents: [咖啡香]

# 時空維度
spatiotemporal:
  timestamp:
    absolute: 2026-04-20T16:00:00+08:00
    relative: 週六下午
  location:
    physical: 台北車站附近咖啡廳
  context:
    type: 社交

# 情感維度
emotional:
  valence: 0.7
  arousal: 0.5
  feel: 溫暖而安心，感受到友誼的珍貴
---

# 記憶內容

今天和朋友在咖啡廳聊天...
```

---

## 藍牙功能（Passkey 應用）

Passkey 應用程式使用 **Web Bluetooth API**，可掃描並連接藍牙裝置。

### 支援功能

- 掃描附近的藍牙裝置
- 連接藍牙裝置（支援重試機制）
- 發現服務與特徵值
- 發送控制命令
- 調整強度與頻率
- 角色控制整合

### 使用條件

| 條件 | 說明 |
|-----|------|
| **HTTPS** | 必須使用 `https://` 或 `http://localhost` |
| **瀏覽器** | Chrome、Edge、Opera（Safari 和 Firefox 不支援） |
| **使用者觸發** | 掃描必須由使用者點擊按鈕觸發 |

### 瀏覽器支援

| 瀏覽器 | Web Bluetooth 支援 |
|-------|-------------------|
| Chrome (Desktop) | ✅ 完整支援 |
| Chrome (Android) | ✅ 完整支援 |
| Edge (Desktop) | ✅ 完整支援 |
| Opera (Desktop) | ✅ 完整支援 |
| Safari | ❌ 不支援 |
| Firefox | ❌ 不支援 |
| iOS Safari | ❌ 不支援 |

---

## 語音功能

### 語音辨識（STT）

1. **瀏覽器內建 Web Speech API**
   - 適用於 Chrome、Edge
   - Safari 支援有限

2. **Transformers.js Whisper（本機運算）**
   - 所有現代瀏覽器皆可使用
   - 無需 API Key
   - 支援模型：Tiny、Small、Base、Medium

3. **外部 API**
   - OpenAI Whisper API
   - 自訂 STT API

### 語音合成（TTS）

1. **瀏覽器內建 SpeechSynthesis**
   - 所有現代瀏覽器支援

2. **外部 API**
   - OpenAI TTS API
   - MiniMax API
   - HuggingFace API

### 支援語言

| 語言 | STT | TTS |
|-----|-----|-----|
| 繁體中文（台灣） | ✅ | ✅ |
| 简体中文（中国） | ✅ | ✅ |
| 日本語 | ✅ | ✅ |
| 한국어 | ✅ | ✅ |
| English | ✅ | ✅ |
| Español | ✅ | ✅ |
| Français | ✅ | ✅ |
| Deutsch | ✅ | ✅ |

---

## 適配設備

### 桌面瀏覽器

| 瀏覽器 | 支援程度 | 備註 |
|-------|---------|------|
| Chrome | ✅ 完整支援 | 推薦使用 |
| Edge | ✅ 完整支援 | 推薦使用 |
| Firefox | ✅ 基本支援 | 部分動畫效果可能不同 |
| Safari | ⚠️ 部分支援 | 建議啟用 Transformers.js |

### 行動裝置瀏覽器

| 瀏覽器 | 支援程度 | 備註 |
|-------|---------|------|
| iOS Safari | ⚠️ 部分支援 | 不支援 Web Bluetooth |
| Android Chrome | ✅ 完整支援 | 推薦使用 |
| Android Firefox | ✅ 基本支援 | - |
| Samsung Internet | ✅ 基本支援 | - |
| Via 瀏覽器 | ✅ 基本支援 | - |
| XBrowser | ✅ 基本支援 | - |
| UC Browser | ✅ 基本支援 | - |
| QQ Browser | ✅ 基本支援 | - |
| 雨見瀏覽器 | ✅ 基本支援 | - |

---

## 安裝與使用

### 本機運行

1. 下載專案
```bash
git clone https://github.com/your-repo/sxiphone.git
cd sxiphone
```

2. 安裝依賴
```bash
npm install
```

3. 啟動本地伺服器

**方式一：使用 Python**
```bash
python -m http.server 8080
```

**方式二：使用 Vite（開發模式）**
```bash
npm run dev
```

4. 開啟瀏覽器訪問 `http://localhost:8080`

### 建置生產版本

```bash
npm run build
```

### 部署

專案可直接部署至：
- Vercel
- Netlify
- GitHub Pages
- 任何靜態網頁託管服務

**注意**：如需使用藍牙功能，部署環境必須使用 HTTPS。

---

## 後端服務（選用）

### Ziwei Zenith 紫微斗數後端

```bash
cd backend/ziwei-zenith
go run ./cmd/ziwei-server/main.go
```

### YuE 音樂生成 API

位於 `yue-api/` 目錄，提供：
- 歌詞生成
- 音樂生成
- 任務狀態查詢
- 音訊下載

---

## 專案結構

```
sxiphone/
├── index.html              # 主頁面
├── main.js                 # 主要邏邏輯
├── style.css               # 全域樣式
├── sw.js                   # Service Worker
├── manifest.json           # PWA 設定
├── package.json            # 專案設定
├── apps/                   # 應用程式目錄
│   ├── chat/               # 聊天
│   ├── phone/              # 電話
│   ├── settings/           # 設定
│   ├── appearance/         # 外觀
│   ├── passkey/            # 藍牙
│   ├── music/              # 音樂
│   ├── drift-bottle/       # 占卜
│   ├── theater/            # 劇場
│   ├── dating/             # 約會
│   ├── worldbook/          # 世界書
│   ├── scripts/            # 共用腳本
│   ├── screenshots/        # 截圖與圖標
│   └── ...                 # 其他 40+ 應用
├── memory_3d/              # 三維記憶系統
│   ├── core/               # 核心模組（數據結構、五感提取、時空標註）
│   ├── storage/            # 存儲模組（短期記憶池、Obsidian Vault）
│   ├── sleep/              # 睡眠系統（睡眠週期引擎）
│   ├── awakening/          # 喚醒系統（每日喚醒流程）
│   ├── search/             # 檢索系統（多維度融合檢索）
│   ├── mcp/                # MCP 工具（服務器與工具集）
│   ├── utils/              # 工具模組
│   ├── config.yaml         # 系統配置
│   └── requirements.txt    # Python 依賴
├── yue-api/                # YuE 音樂生成後端
├── backend/                # 後端服務
│   └── ziwei-zenith/       # 紫微斗數 API
├── dist/                   # 建置輸出
└── docs/                   # 文件
```

---

## 世界書資源

位於 `apps/worldbook/` 目錄，支援多種模型世界書：

| 檔案 | 描述 |
|------|------|
| `ivory_tower_worldbook.json` | 象牙塔世界書 |
| `literary_style_worldbook.json` | 文學風格世界書 |
| `minimax_worldbook.json` | Minimax 模型世界書 |
| `glm_worldbook.json` | GLM 模型世界書 |
| `claude42_worldbook.json` | Claude 4.2 世界書 |
| `sonnet_worldbook.json` | Sonnet 世界書 |
| `kimi25_worldbook.json` | Kimi 2.5 世界書 |
| `gemini31_worldbook.json` | Gemini 3.1 世界書 |
| `deepseek_worldbook.json` | DeepSeek 世界書 |
| `4o_worldbook.json` | GPT-4o 世界書 |
| `5.2_worldbook.json` | GPT 5.2 世界書 |

---

## 技術棧

### 前端技術
- **HTML5、CSS3、JavaScript (ES6+)**
- **CSS Variables、Flexbox、Grid**
- **LocalStorage** 本地儲存

### 建置工具
- **Vite** - 現代化前端建置工具

### AI 整合
- OpenAI API
- 自訂 API 端點

### 語音技術
- **Web Speech API** - 瀏覽器內建語音辨識與合成
- **Transformers.js** - 瀏覽器端機器學習

### 藍牙技術
- **Web Bluetooth API** - 瀏覽器藍牙連接

### 資料庫與儲存
- **LocalStorage** - 瀏覽器本地儲存
- **localForage** - 增強型本地儲存庫
- **Firebase Realtime Database** - 即時資料庫（選用）

---

## 更新日誌

### 2026-04-20
- **三維記憶系統（Memory3D）重大升級**：
  - 新增五感自動提取（視覺、聽覺、嗅覺、味覺、觸覺）
  - 新增時空坐標記錄（時間、地點、情境）
  - 新增可配置睡眠週期（用戶自定義睡眠時間）
  - 新增每日喚醒流程（Dream 回憶過去 → Wake 準備互動）
  - 新增多維度融合檢索（感官+時空+情感並行檢索）
  - 新增本地優先存儲（短期記憶池 → Obsidian Vault）
  - 新增 MCP 工具：hold、recall_3d、feel_3d、sleep、awaken、dream
- **PWA 模式優化**：
  - 修正手機模式下畫面吸附位置（從頂部改為底部）
  - 改善 Safari 添加到桌面後的顯示效果

### 2026-04-19
- **記憶系統向量化升級計劃**
- **新增劇場應用程式（Theater）**

### 2026-04-18
- **核心功能修正**：
  - 修正滑動解鎖功能 bug
  - 修正懸浮球點擊無反應問題
- **瀏覽器適配增強**：
  - 新增雨見瀏覽器、Firefox、Via、XBrowser、UC Browser、QQ Browser 適配

### 2026-04
- 新增 Transformers.js Whisper 本機語音辨識
- 新增自動翻譯功能
- 新增語音訊息功能
- 新增語音通話錄音
- 改善 Safari 相容性
- 新增多語言支援
- 新增互動式塔羅占卜功能
- 支援三種塔羅牌系（偉特、托特、馬賽）
- 新增紫微斗數排盤
- 新增梅花易數占卜
- 新增流年運勢系統
- 新增查手機事件
- 新增角色封鎖系統
- 新增 Kakaopay 紅包/轉帳系統
- 新增自訂開機動畫
- 新增主題系統
- 新增桌面小工具
- 新增 GitHub 備份整合
- 新增 Passkey 藍牙應用

---

## 開源專案與資源

### 建置工具

| 專案 | 用途 | 連結 |
|-----|------|------|
| Vite | 前端建置工具 | [官網](https://vitejs.dev/) |

### 後端服務

| 專案 | 用途 | 連結 |
|-----|------|------|
| Ziwei Zenith | 紫微斗數排盤後端 | [GitHub](https://github.com/your-repo/ziwei-zenith) |
| lunar-ts | 農曆計算 | [npm](https://www.npmjs.com/package/lunar-ts) |
| fortel-ziweidoushu | 紫微斗數計算 | [npm](https://www.npmjs.com/package/fortel-ziweidoushu) |

### 塔羅牌資料

| 專案 | 用途 | 連結 |
|-----|------|------|
| tarot-api | 偉特塔羅牌資料 API | [GitHub](https://github.com/ekelen/tarot-api) |
| Rider-Waite 1909 | 偉特塔羅牌圖像（公共領域） | [Sacred Texts](https://www.sacred-texts.com/tarot/xr/index.htm) |
| Thoth Tarot | 托特塔羅牌圖像 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Thoth_Tarot) |
| Tarot de Marseille | 馬賽塔羅牌圖像 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Tarot_de_Marseille) |

### AI 與語音

| 專案 | 用途 | 連結 |
|-----|------|------|
| Transformers.js | 瀏覽器端機器學習 | [GitHub](https://github.com/xenova/transformers.js) |
| OpenAI API | AI 對話與語音 | [OpenAI](https://openai.com/api/) |

### 資料儲存

| 專案 | 用途 | 連結 |
|-----|------|------|
| localForage | 增強型本地儲存 | [GitHub](https://github.com/localForage/localForage) |
| Firebase | 即時資料庫 | [Firebase](https://firebase.google.com/) |

### 圖示與字型

| 專案 | 用途 | 連結 |
|-----|------|------|
| Font Awesome | 圖示庫 | [官網](https://fontawesome.com/) |
| Lucide | 圖示庫 | [官網](https://lucide.dev/) |
| Material Symbols | Google 圖示 | [Google Fonts](https://fonts.google.com/icons) |
| Great Vibes | 手寫藝術字型 | [Google Fonts](https://fonts.google.com/specimen/Great+Vibes) |

### Web API

| API | 用途 | 文件 |
|-----|------|------|
| Web Bluetooth API | 藍牙裝置連接 | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API) |
| Web Speech API | 語音辨識與合成 | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) |
| Web Audio API | 音訊處理 | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) |

---

## 授權

本專案僅供學習和個人使用。

---

## 貢貢獻

歡迎提交 Issue 和 Pull Request。

---

## 特別感謝記憶系統建置經驗指導

SullyOS製作者
https://github.com/qegj567-cloud/SullyOS

Ombre-Brain（三維記憶系統設計參考）
https://github.com/P0luz/Ombre-Brain

---

## 三維記憶系統快速開始

### 安裝

```bash
cd memory_3d
pip install -r requirements.txt
```

### 配置

編輯 `memory_3d/config.yaml` 設定：
- 睡眠時間（默認 02:00-06:00）
- Obsidian Vault 路徑
- LLM API 配置

### 啟動 MCP 服務器

```bash
python -m memory_3d.mcp.server_3d
```

### 使用範例

```python
from memory_3d import Memory3DTools

tools = Memory3DTools()

# 存儲記憶
await tools.hold("今天和朋友在咖啡廳聊天，陽光透過窗戶灑進來")

# 檢索記憶
results = await tools.recall_3d(
    sensory_filter={"olfactory": ["咖啡香"]},
    spatiotemporal_filter={"location": "台北"}
)

# 對話啟動完整流程（循環學習核心）
context = await tools.conversation_start()
print(context["summary"])         # 記憶摘要
print(context["collects"])        # 之前的收集記憶

# 浮現未解決記憶
surfaced = await tools.recall()

# 讀取收集記憶
collects = await tools.recall(domain="collect")

# 從記憶生成收集
collect = await tools.collect_memory("memory_20260420_160000")

# 觸發睡眠週期
await tools.sleep()
```

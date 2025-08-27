# 🎬 Instagram 影片內容智能改寫自動化工作流

> 使用 n8n + AI 技術，自動分析 Instagram 高流量短影片，智能改寫文字內容並生成新影片

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![n8n](https://img.shields.io/badge/n8n-workflow-orange.svg)](https://n8n.io/)
[![AI Powered](https://img.shields.io/badge/AI-OpenAI%20%7C%20D--ID-green.svg)](https://openai.com/)

## 🌟 功能特色

### 🎯 核心功能
- **智能內容分析**：自動獲取並分析 Instagram 高互動率短影片
- **AI 文字改寫**：使用 GPT-4 保持語意但改變表達方式
- **語音轉文字**：支援中文語音識別，提取影片旁白內容
- **AI 影片生成**：自動生成配有新文案的 AI 說話人影片
- **雲端儲存管理**：自動上傳到 Google Drive 並記錄處理日誌

### 📊 工作流程
```mermaid
graph LR
    A[定時觸發] --> B[獲取IG媒體]
    B --> C[篩選高流量影片]
    C --> D[並行處理]
    D --> E[改寫標題]
    D --> F[語音轉文字]
    D --> G[下載影片]
    F --> H[改寫腳本]
    E --> I[整合資料]
    H --> I
    G --> I
    I --> J[生成AI影片]
    J --> K[上傳Drive]
    J --> L[記錄日誌]
```

## 🚀 快速開始

### 前置需求
- [n8n](https://n8n.io/) (>= 1.0.0)
- Instagram Basic Display API 存取權限
- OpenAI API 金鑰
- AssemblyAI API 金鑰
- D-ID API 金鑰
- Google Cloud 專案（Drive + Sheets API）

### 安裝步驟

1. **克隆或下載此專案**
   ```bash
   git clone https://github.com/your-username/n8n-instagram-workflow.git
   cd n8n-instagram-workflow
   ```

2. **安裝 n8n**
   ```bash
   # 使用 npm
   npm install n8n -g
   
   # 或使用 Docker
   docker run -it --rm --name n8n -p 5678:5678 n8nio/n8n
   ```

3. **設定環境變數**
   ```bash
   cp environment-variables.txt .env
   # 編輯 .env 檔案，填入您的 API 金鑰
   ```

4. **匯入工作流**
   - 開啟 n8n 介面 (http://localhost:5678)
   - 點擊「Import from File」
   - 選擇 `instagram-video-rewriter-workflow.json`

5. **設定 Google 憑證**
   - 在 n8n 中設定 Google Drive 和 Google Sheets OAuth2 憑證
   - 參考 `api-setup-guide.md` 的詳細說明

6. **執行測試**
   ```javascript
   // 在 n8n Code 節點中執行
   const testScript = require('./test-workflow.js');
   return await testScript.runAllTests();
   ```

## 📁 專案結構

```
n8n-instagram-workflow/
├── 📄 README.md                           # 專案說明文件
├── 🔧 instagram-video-rewriter-workflow.json  # 主要 n8n 工作流
├── 🎯 simple-version-workflow.json        # 簡化版工作流（適合初學者）
├── 📚 setup-guide.md                      # 詳細設定指南
├── 🔑 api-setup-guide.md                  # API 服務設定說明
├── ⚙️ environment-variables.txt           # 環境變數範例
├── 🚀 advanced-scripts.js                 # 進階功能腳本
└── 🧪 test-workflow.js                    # 測試腳本
```

## 🛠️ 工作流節點說明

| 節點名稱 | 功能描述 | API 服務 |
|---------|---------|----------|
| Schedule Trigger | 定時觸發工作流 | - |
| Get Instagram Media | 獲取 Instagram 媒體內容 | Instagram Basic Display API |
| Filter High Traffic Videos | 篩選高互動率影片 | - |
| Rewrite Caption with AI | AI 改寫標題描述 | OpenAI GPT-4 |
| Extract Video Audio | 提取影片語音 | AssemblyAI |
| Rewrite Video Script | AI 改寫影片腳本 | OpenAI GPT-4 |
| Generate AI Video | 生成新的 AI 影片 | D-ID API |
| Upload to Google Drive | 上傳影片到雲端 | Google Drive API |
| Log to Google Sheets | 記錄處理日誌 | Google Sheets API |

## 🔧 自訂配置

### 篩選條件調整
在「Filter High Traffic Videos」節點中修改篩選條件：
```javascript
// 修改互動率門檻
if (item.media_type === 'VIDEO' && 
    (item.like_count > 1000 || item.comments_count > 100)) {
  // 您的自訂邏輯
}
```

### AI 提示詞優化
在「Rewrite Caption with AI」節點中調整提示詞：
```javascript
const customPrompt = `
你是專業的${您的領域}內容創作專家...
請根據以下要求改寫內容：
1. ${自訂要求1}
2. ${自訂要求2}
`;
```

## 📊 使用統計與監控

### Google Sheets 日誌欄位
- **處理時間**：工作流執行時間
- **原始影片 ID**：Instagram 影片識別碼
- **互動分數**：按讚數 + 留言數 × 5
- **改寫前後對比**：原始文案與改寫文案
- **處理狀態**：成功/失敗狀態追蹤

### 成本估算
| 服務 | 費用結構 | 每次處理約需 |
|------|----------|-------------|
| OpenAI GPT-4 | $0.03/1K tokens | $0.02-0.05 |
| AssemblyAI | $0.00037/秒 | $0.01-0.02 |
| D-ID | $0.10/credit | $0.10 |
| **總計** | - | **$0.13-0.17** |

## ⚡ 效能優化

### 並行處理
工作流支援並行處理多個步驟：
- 標題改寫
- 語音轉文字
- 影片下載

### 批量處理
使用進階腳本處理大量影片：
```javascript
const batchProcessor = require('./advanced-scripts.js').batchProcessor;
const results = batchProcessor(items, 5, processingFunction);
```

### 錯誤處理
內建重試機制和錯誤處理：
- API 調用失敗自動重試
- 指數退避算法
- 錯誤日誌記錄

## 🔒 安全性與隱私

### 資料保護
- 所有 API 金鑰使用環境變數儲存
- 定期輪換存取權杖
- 遵循 GDPR 資料保護規範

### 內容審核
內建內容過濾機制：
- 敏感詞彙檢測
- 垃圾內容識別
- 品質評估系統

## 🎓 學習資源

### 文檔
- [📚 完整設定指南](setup-guide.md)
- [🔑 API 設定說明](api-setup-guide.md)
- [🧪 測試指南](test-workflow.js)

### 範例
- [🎯 簡化版工作流](simple-version-workflow.json) - 適合初學者
- [🚀 進階功能腳本](advanced-scripts.js) - 進階用戶

### 社群支援
- [n8n 官方文檔](https://docs.n8n.io/)
- [n8n 社群論壇](https://community.n8n.io/)
- [GitHub Issues](https://github.com/your-username/n8n-instagram-workflow/issues)

## 🔄 版本更新

### v1.0.0 (當前版本)
- ✅ 基本工作流實現
- ✅ Instagram API 整合
- ✅ AI 文字改寫功能
- ✅ 影片生成功能
- ✅ 雲端儲存整合

### 即將推出
- 🔄 多平台支援 (TikTok, YouTube Shorts)
- 🔄 自動發布功能
- 🔄 A/B 測試功能
- 🔄 進階分析報表

## 🤝 貢獻指南

歡迎貢獻！請遵循以下步驟：

1. Fork 此專案
2. 建立功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交變更 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 開啟 Pull Request

## 📄 授權條款

此專案採用 MIT 授權條款 - 詳見 [LICENSE](LICENSE) 檔案。

## ⚠️ 免責聲明

- 請確保您有權使用和改寫 Instagram 內容
- 遵循各平台的使用條款和版權規範
- 此工具僅供學習和合法用途使用

## 📞 聯絡資訊

- **作者**：Your Name
- **Email**：your.email@example.com
- **網站**：https://your-website.com
- **問題回報**：[GitHub Issues](https://github.com/your-username/n8n-instagram-workflow/issues)

---

⭐ 如果這個專案對您有幫助，請給我們一個星星！

*最後更新：2024年*

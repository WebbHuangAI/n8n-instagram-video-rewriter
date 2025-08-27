# Instagram 影片內容改寫自動化工作流設置指南

## 概述
這個n8n工作流能夠自動分析Instagram上的高流量短影片，提取並改寫影片中的文字內容，生成新的影片並存儲到Google Drive和Google Sheets中。

## 工作流功能特點

### 🎯 核心功能
1. **自動獲取高流量影片**：定時掃描Instagram媒體，篩選互動率高的短影片
2. **智能文字提取**：使用AssemblyAI提取影片中的語音內容
3. **AI文案改寫**：使用GPT-4保持語意但改變表達方式
4. **影片重新生成**：使用D-ID生成新的AI說話人影片
5. **雲端儲存管理**：自動上傳到Google Drive並記錄到Google Sheets

### 📊 處理流程
```
定時觸發 → 獲取IG媒體 → 篩選高流量影片 → 並行處理：
                                        ├─ 改寫標題描述
                                        ├─ 語音轉文字 → 改寫腳本
                                        └─ 下載原影片
                                        ↓
                        整合所有數據 → 生成新影片 → 上傳雲端 → 記錄日誌
```

## 前置需求

### 1. API服務註冊
- **Instagram Basic Display API**：用於獲取媒體內容
- **OpenAI API**：用於文字改寫 (GPT-4)
- **AssemblyAI**：用於語音轉文字
- **D-ID API**：用於AI影片生成
- **Google Cloud Console**：用於Drive和Sheets API

### 2. n8n安裝
```bash
# 使用Docker安裝n8n
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -e WEBHOOK_URL="http://localhost:5678/" \
  n8nio/n8n

# 或使用npm安裝
npm install n8n -g
n8n start
```

## 設置步驟

### 步驟1：Instagram API設置
1. 前往 [Facebook Developer Console](https://developers.facebook.com/)
2. 創建新應用程式，選擇「其他」類型
3. 添加Instagram Basic Display產品
4. 配置OAuth重定向URI：`https://your-n8n-instance.com/rest/oauth2-credential/callback`
5. 獲取應用程式ID和密鑰
6. 生成訪問令牌

### 步驟2：OpenAI API設置
1. 前往 [OpenAI Platform](https://platform.openai.com/)
2. 創建API密鑰
3. 確保帳戶有足夠的使用額度

### 步驟3：AssemblyAI設置
1. 前往 [AssemblyAI](https://www.assemblyai.com/)
2. 註冊帳戶並獲取API密鑰
3. 確認支援中文語音識別

### 步驟4：D-ID設置
1. 前往 [D-ID](https://www.d-id.com/)
2. 註冊開發者帳戶
3. 獲取API密鑰和使用額度

### 步驟5：Google APIs設置
1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 創建新專案或選擇現有專案
3. 啟用Google Drive API和Google Sheets API
4. 創建服務帳戶並下載JSON金鑰檔案
5. 在Google Drive中創建目標資料夾，記錄資料夾ID
6. 創建Google Sheets文件，設置工作表名稱為「Video_Processing_Log」

### 步驟6：n8n工作流導入
1. 開啟n8n介面 (通常是 http://localhost:5678)
2. 點擊「Import from File」
3. 選擇 `instagram-video-rewriter-workflow.json` 檔案
4. 工作流將自動導入到n8n中

### 步驟7：憑證配置
在n8n中配置以下憑證：

#### Google Drive OAuth2 API
- 名稱：`google_drive_credentials`
- 客戶端ID：從Google Cloud Console獲取
- 客戶端密鑰：從Google Cloud Console獲取

#### Google Sheets OAuth2 API
- 名稱：`google_sheets_credentials`
- 客戶端ID：從Google Cloud Console獲取
- 客戶端密鑰：從Google Cloud Console獲取

### 步驟8：環境變數設置
在n8n的設置中添加環境變數，或在Docker啟動時添加：

```bash
# 環境變數設置
INSTAGRAM_ACCESS_TOKEN=your_instagram_access_token
OPENAI_API_KEY=your_openai_api_key
ASSEMBLYAI_API_KEY=your_assemblyai_api_key
DID_API_KEY=your_did_api_key
GOOGLE_DRIVE_FOLDER_ID=your_folder_id
GOOGLE_SHEETS_ID=your_sheets_id
```

## 工作流節點說明

### 1. Schedule Trigger
- **功能**：定時觸發工作流
- **設置**：每小時執行一次
- **可調整**：根據需求調整執行頻率

### 2. Get Instagram Media
- **功能**：獲取Instagram媒體內容
- **API**：Instagram Basic Display API
- **回傳欄位**：id, media_type, media_url, caption, like_count等

### 3. Filter High Traffic Videos
- **功能**：篩選高互動率的短影片
- **條件**：likes > 500 或 comments > 50
- **排序**：按互動分數排序，取前3名

### 4. Rewrite Caption with AI
- **功能**：使用GPT-4改寫影片標題和描述
- **提示詞**：專業的社交媒體文案改寫專家設定
- **要求**：保持原意但改變表達方式

### 5. Extract Video Audio
- **功能**：提交影片到AssemblyAI進行語音轉文字
- **語言**：中文 (zh)
- **特色**：支援說話人標記和重點提取

### 6. Get Transcription Result
- **功能**：獲取語音轉文字結果
- **等待時間**：30秒後查詢結果
- **重試機制**：可設置重試邏輯

### 7. Rewrite Video Script
- **功能**：使用GPT-4改寫影片腳本
- **專業設定**：影片腳本改寫專家
- **保持**：節奏感和情感色彩

### 8. Download Original Video
- **功能**：下載原始影片檔案
- **格式**：保持原始格式
- **用途**：作為參考和備份

### 9. Generate AI Video
- **功能**：使用D-ID生成新的AI說話人影片
- **語音**：微軟中文神經語音
- **配置**：流暢度和拼接設定

### 10. Upload to Google Drive
- **功能**：上傳生成的影片到Google Drive
- **命名規則**：rewritten_[video_id]_[timestamp].mp4
- **權限**：繼承資料夾權限

### 11. Log to Google Sheets
- **功能**：記錄處理結果到試算表
- **欄位**：包含原始和改寫內容、互動數據、處理狀態等
- **追蹤**：完整的處理歷程記錄

## 使用注意事項

### ⚠️ 重要提醒
1. **API使用限制**：注意各服務的API調用限制和費用
2. **版權問題**：確保有權使用和改寫Instagram內容
3. **存儲容量**：定期清理Google Drive中的舊檔案
4. **資料隱私**：遵守相關的資料保護法規

### 🔧 優化建議
1. **錯誤處理**：添加錯誤處理節點處理API失敗情況
2. **重試機制**：對於可能失敗的API調用添加重試邏輯
3. **通知機制**：添加完成通知（如Slack、Email等）
4. **資料清理**：定期清理處理日誌和臨時檔案

### 📈 擴展功能
1. **多平台支援**：擴展到TikTok、YouTube Shorts等平台
2. **批量處理**：同時處理多個影片
3. **品質檢查**：添加生成內容的品質評估
4. **自動發布**：直接發布到社交媒體平台

## 故障排除

### 常見問題
1. **Instagram API限制**：檢查訪問令牌是否有效
2. **語音轉文字失敗**：確認影片包含可識別的語音
3. **影片生成超時**：增加等待時間或檢查D-ID服務狀態
4. **Google Drive上傳失敗**：檢查憑證和權限設定

### 監控建議
- 定期檢查Google Sheets中的處理日誌
- 監控各API服務的使用量
- 設置告警機制監控工作流執行狀態

## 聯絡支援
如果遇到技術問題，請參考：
- [n8n官方文檔](https://docs.n8n.io/)
- [相關API服務的官方文檔](https://docs.n8n.io/integrations/)
- 社群論壇和GitHub Issues

---

*此工作流模板會根據需求和API更新持續優化，請定期檢查更新版本。*

# API服務設定詳細指南

## 🔗 Instagram Basic Display API 設定

### 步驟1：建立Facebook開發者帳戶
1. 前往 [Facebook for Developers](https://developers.facebook.com/)
2. 使用Facebook帳戶登入
3. 完成開發者帳戶驗證

### 步驟2：建立應用程式
1. 點擊「建立應用程式」
2. 選擇「其他」→「下一步」
3. 輸入應用程式名稱（如：Instagram Video Rewriter）
4. 輸入聯絡電子郵件
5. 點擊「建立應用程式」

### 步驟3：設定Instagram Basic Display
1. 在應用程式主控台中，點擊「新增產品」
2. 找到「Instagram Basic Display」，點擊「設定」
3. 記錄以下資訊：
   - 應用程式編號 (App ID)
   - 應用程式密鑰 (App Secret)

### 步驟4：設定OAuth重新導向URI
```
重新導向URI：
https://your-n8n-domain.com/rest/oauth2-credential/callback

或本地測試：
http://localhost:5678/rest/oauth2-credential/callback
```

### 步驟5：建立測試使用者
1. 在Instagram Basic Display設定中，滾動到「User Token Generator」
2. 點擊「Add or Remove Instagram Testers」
3. 新增測試Instagram帳戶

### 步驟6：生成存取權杖
1. 在「User Token Generator」中點擊「Generate Token」
2. 使用測試帳戶登入Instagram
3. 授權應用程式存取
4. 複製長效存取權杖

---

## 🤖 OpenAI API 設定

### 步驟1：建立OpenAI帳戶
1. 前往 [OpenAI Platform](https://platform.openai.com/)
2. 註冊帳戶並完成電子郵件驗證
3. 新增付款方式（需要信用卡）

### 步驟2：取得API金鑰
1. 前往 [API Keys](https://platform.openai.com/api-keys)
2. 點擊「Create new secret key」
3. 為金鑰命名（如：n8n-instagram-workflow）
4. 複製並安全儲存API金鑰

### 步驟3：設定使用額度
1. 前往 [Billing](https://platform.openai.com/account/billing)
2. 設定月度使用限額
3. 建議初始設定：$10-20/月

### API使用費用估算
- GPT-4：$0.03/1K tokens（輸入）+ $0.06/1K tokens（輸出）
- GPT-3.5-turbo：$0.0015/1K tokens（輸入）+ $0.002/1K tokens（輸出）
- 平均每次文案改寫：約$0.01-0.05

---

## 🎙️ AssemblyAI 設定

### 步驟1：註冊AssemblyAI
1. 前往 [AssemblyAI](https://www.assemblyai.com/)
2. 點擊「Start building for free」
3. 完成帳戶註冊

### 步驟2：取得API金鑰
1. 登入後前往 [Dashboard](https://www.assemblyai.com/app)
2. 在側邊欄找到「API Keys」
3. 複製預設API金鑰

### 步驟3：測試語音轉文字
```bash
curl -X POST "https://api.assemblyai.com/v2/transcript" \
  -H "Authorization: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "audio_url": "https://example.com/test-audio.mp3",
    "language_code": "zh"
  }'
```

### API使用限制
- 免費額度：每月3小時
- 付費方案：$0.00037/秒（約$1.33/小時）
- 中文語音識別準確度：90%+

---

## 🎬 D-ID API 設定

### 步驟1：註冊D-ID帳戶
1. 前往 [D-ID](https://www.d-id.com/)
2. 點擊「Start Free Trial」
3. 完成帳戶註冊和驗證

### 步驟2：取得API金鑰
1. 前往 [API Keys](https://studio.d-id.com/account/settings)
2. 點擊「Create API Key」
3. 為金鑰命名並複製

### 步驟3：測試影片生成
```bash
curl -X POST "https://api.d-id.com/talks" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "script": {
      "type": "text",
      "input": "Hello, this is a test video generation."
    },
    "config": {
      "fluent": true,
      "pad_audio": 0
    },
    "source_url": "https://d-id-public-bucket.s3.amazonaws.com/or-roman.jpg"
  }'
```

### 使用費用
- 免費額度：每月20個credit
- 付費方案：$0.10/credit起
- 每支30秒影片約消耗1個credit

---

## 📊 Google APIs 設定

### 步驟1：建立Google Cloud專案
1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 點擊「Select a project」→「New Project」
3. 輸入專案名稱：「Instagram Video Workflow」
4. 點擊「Create」

### 步驟2：啟用必要API
```bash
# 使用Google Cloud CLI
gcloud services enable drive.googleapis.com
gcloud services enable sheets.googleapis.com

# 或在Console中手動啟用：
# - Google Drive API
# - Google Sheets API
```

### 步驟3：建立服務帳戶
1. 前往「IAM & Admin」→「Service Accounts」
2. 點擊「Create Service Account」
3. 輸入服務帳戶名稱：「n8n-workflow-sa」
4. 點擊「Create and Continue」
5. 授予角色：「Editor」
6. 點擊「Done」

### 步驟4：產生金鑰檔案
1. 點擊剛建立的服務帳戶
2. 切換到「Keys」標籤
3. 點擊「Add Key」→「Create new key」
4. 選擇「JSON」格式
5. 下載金鑰檔案

### 步驟5：建立Google Drive資料夾
1. 在Google Drive中建立資料夾「Instagram-Generated-Videos」
2. 右鍵點擊資料夾→「Share」
3. 新增服務帳戶電子郵件，權限設為「Editor」
4. 複製資料夾ID（URL中的最後一段）

### 步驟6：建立Google Sheets
1. 建立新的Google Sheets：「Instagram Video Processing Log」
2. 建立工作表：「Video_Processing_Log」
3. 設定欄位標題：
   ```
   A1: 處理時間
   B1: 處理ID  
   C1: 原始影片ID
   D1: 原始IG連結
   E1: 原始標題
   F1: 改寫標題
   G1: 原始轉錄文字
   H1: 改寫腳本
   I1: 按讚數
   J1: 留言數
   K1: 互動分數
   L1: 轉錄信心度
   M1: 新影片檔名
   N1: Drive檔案ID
   O1: Drive分享連結
   P1: 處理狀態
   ```
4. 與服務帳戶共享此工作表
5. 複製工作表ID（URL中的一段）

---

## 🔐 安全性最佳實踐

### API金鑰管理
1. **絕不將API金鑰硬編碼在程式碼中**
2. **使用環境變數儲存敏感資訊**
3. **定期輪換API金鑰**
4. **設定API使用額度限制**

### 存取控制
```bash
# 設定環境變數
export INSTAGRAM_ACCESS_TOKEN="your_token_here"
export OPENAI_API_KEY="your_key_here"
export ASSEMBLYAI_API_KEY="your_key_here"
export DID_API_KEY="your_key_here"

# 或在n8n中設定環境變數
# Settings → Environment Variables
```

### 資料保護
1. **定期備份重要資料**
2. **設定適當的資料夾權限**
3. **遵循資料保護法規（如GDPR）**
4. **定期刪除不需要的臨時檔案**

---

## 🧪 API測試腳本

### 測試Instagram API
```javascript
// 在n8n Code節點中執行
const response = await fetch(`https://graph.instagram.com/me/media?fields=id,media_type,media_url,caption&access_token=${process.env.INSTAGRAM_ACCESS_TOKEN}`);
const data = await response.json();
console.log('Instagram API Response:', data);
return [{ json: data }];
```

### 測試OpenAI API
```javascript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'user', content: '測試訊息：請說Hello World' }
    ],
    max_tokens: 50
  })
});
const data = await response.json();
console.log('OpenAI API Response:', data);
return [{ json: data }];
```

### 測試AssemblyAI API
```javascript
// 第一步：提交音檔
const submitResponse = await fetch('https://api.assemblyai.com/v2/transcript', {
  method: 'POST',
  headers: {
    'Authorization': process.env.ASSEMBLYAI_API_KEY,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    audio_url: 'https://example.com/test-audio.mp3',
    language_code: 'zh'
  })
});

const submitData = await submitResponse.json();
console.log('AssemblyAI Submit Response:', submitData);
return [{ json: submitData }];
```

### 測試Google Sheets API
```javascript
// 在Google Sheets節點中測試
// 設定文件ID和工作表名稱
// 嘗試新增一行測試資料
```

---

## ❗ 常見問題解決

### Instagram API
**問題**：「Invalid access token」
**解決**：檢查訪問權杖是否過期，重新生成長效權杖

**問題**：「Permission denied」
**解決**：確認測試使用者已被正確新增且已授權

### OpenAI API
**問題**：「Rate limit exceeded」
**解決**：降低請求頻率或升級付費方案

**問題**：「Insufficient quota」
**解決**：檢查帳單設定和使用額度

### AssemblyAI
**問題**：「Audio file not supported」
**解決**：確認音檔格式（支援MP3、WAV、FLAC等）

**問題**：「Transcription failed」
**解決**：檢查音檔品質和語言設定

### Google APIs
**問題**：「Permission denied」
**解決**：檢查服務帳戶權限和資源共享設定

**問題**：「Quota exceeded」
**解決**：檢查API使用額度設定

---

## 📞 技術支援聯絡

- **Instagram API**：[Facebook Developer Support](https://developers.facebook.com/support/)
- **OpenAI API**：[OpenAI Help Center](https://help.openai.com/)
- **AssemblyAI**：[AssemblyAI Support](https://www.assemblyai.com/docs)
- **D-ID API**：[D-ID Support](https://docs.d-id.com/)
- **Google APIs**：[Google Cloud Support](https://cloud.google.com/support)

記得在實際部署前先在測試環境中驗證所有API的正常運作！

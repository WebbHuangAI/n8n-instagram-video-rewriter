# 🚀 快速開始 - n8n帳號整合指南

## 📋 一步一步連接您的n8n帳號

### 🎯 步驟1：確認您的n8n環境

首先，請確認您使用的n8n類型：

#### A. n8n Cloud (推薦)
- 網址格式：`https://yourname.app.n8n.cloud`
- 支援API和Git同步
- 需要API金鑰

#### B. 自架n8n
- 自己的伺服器或本地部署
- 需要網址和認證資訊

---

### 🔧 步驟2：一鍵自動設置

執行我們的自動設置腳本：

```bash
# 自動設置n8n整合
./setup-n8n-integration.sh
```

這個腳本會：
- ✅ 檢測您的n8n環境類型
- ✅ 安裝必要的同步依賴
- ✅ 設置API連接
- ✅ 執行首次工作流同步
- ✅ 配置自動同步監視器

---

### 📱 步驟3：手動設置 (如果需要)

如果自動設置無法運行，請按照以下步驟手動設置：

#### 3.1 安裝依賴
```bash
npm install node-fetch chokidar
```

#### 3.2 設置環境變數

**n8n Cloud用戶：**
```bash
export N8N_API_KEY="你的API金鑰"
export N8N_BASE_URL="https://yourname.app.n8n.cloud"
```

**自架n8n用戶：**
```bash
export N8N_BASE_URL="http://your-n8n-domain.com"
export N8N_USERNAME="你的用戶名"
export N8N_PASSWORD="你的密碼"
```

#### 3.3 測試連接
```bash
node sync-to-n8n.js test
```

#### 3.4 同步工作流
```bash
node sync-to-n8n.js sync-all --force
```

---

### 🎬 步驟4：在n8n中查看工作流

1. **登入您的n8n帳號**
2. **查看工作流列表**，您應該看到：
   - `Instagram Video Content Rewriter` (主要工作流)
   - `Instagram Video Rewriter - Simple Version` (簡化版)

3. **設置憑證**：
   - Google Drive OAuth2
   - Google Sheets OAuth2
   - 其他API金鑰作為環境變數

---

### ⚡ 步驟5：開啟自動同步

有三種同步方式可選：

#### A. 文件監視自動同步 (推薦)
```bash
# 啟動文件監視器
npm run watch

# 或使用腳本
./start-sync-watch.sh
```

當您修改本地工作流文件時，會自動同步到n8n！

#### B. 手動同步
```bash
# 同步所有工作流
npm run sync

# 強制覆蓋同步
npm run sync-force

# 同步單個文件
node sync-to-n8n.js sync instagram-video-rewriter-workflow.json --update
```

#### C. Git同步 (n8n Cloud Pro+)
如果您有n8n Cloud Pro方案：
1. 在n8n中前往 Settings → Source Control
2. 連接到您的GitHub repository
3. 啟用自動同步

---

### 🔄 常用同步命令

```bash
# 測試n8n連接
npm run test

# 同步所有工作流 (更新模式)
npm run sync

# 強制覆蓋同步
npm run sync-force

# 開啟文件監視
npm run watch

# 查看所有可用命令
npm run
```

---

### 📊 驗證同步成功

#### 檢查清單：
- [ ] 能夠連接到您的n8n帳號
- [ ] 工作流已出現在n8n工作流列表中
- [ ] 修改本地文件時能自動同步
- [ ] 在n8n中編輯工作流後能同步回本地

#### 測試同步：
1. **修改本地工作流文件**
2. **保存文件**
3. **查看n8n中的工作流是否更新**

---

### 🛠️ 故障排除

#### 連接失敗
```bash
# 檢查網路連接
curl -I https://yourname.app.n8n.cloud

# 驗證API金鑰
node sync-to-n8n.js test
```

#### 同步失敗
```bash
# 查看詳細錯誤
node sync-to-n8n.js sync --verbose

# 強制重新同步
node sync-to-n8n.js sync-all --force
```

#### 權限問題
- 檢查API金鑰是否有足夠權限
- 確認n8n帳號方案支援API功能

---

### 🎉 完成！

現在您已經成功連接了n8n帳號！接下來：

1. **在n8n中配置各種API金鑰**
2. **測試工作流的每個節點**
3. **啟用工作流開始自動化**
4. **享受自動同步的便利！**

---

### 📞 需要幫助？

如果遇到問題：
1. 查看 `troubleshooting.md`
2. 檢查 GitHub Issues
3. 參考 n8n 官方文檔

**重要提醒：**
- 保護好您的API金鑰
- 定期檢查同步狀態
- 備份重要的工作流配置

祝您使用愉快！🚀

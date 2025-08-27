# n8n 自動同步設置指南

## 🔍 第一步：確認您的n8n環境

請告訴我您使用的是哪種n8n環境：

### A. n8n Cloud (推薦)
- URL: https://app.n8n.cloud/
- 優點：支援Git同步、Webhook、API整合
- 方案：Starter/Pro/Advanced

### B. 自架n8n (Self-hosted)
- 本地或伺服器部署
- 需要手動配置同步功能

### C. n8n Desktop App
- 桌面應用程式版本
- 同步功能有限

---

## 🚀 方案一：Git Repository 同步 (推薦)

### 適用環境：n8n Cloud Pro方案以上

#### 1.1 創建GitHub Repository
```bash
# 在您的GitHub上創建新Repository
git init
git add .
git commit -m "Initial Instagram video rewriter workflow"
git branch -M main
git remote add origin https://github.com/您的用戶名/n8n-instagram-workflows.git
git push -u origin main
```

#### 1.2 連接n8n Cloud與GitHub
1. 登入n8n Cloud
2. 前往 Settings → Source Control
3. 點擊 "Connect to Git"
4. 選擇GitHub並授權
5. 選擇剛創建的Repository
6. 設置分支：main

#### 1.3 啟用自動同步
```yaml
# .n8n/config.yml
sourceControl:
  enabled: true
  gitRepository: 'https://github.com/您的用戶名/n8n-instagram-workflows.git'
  branch: 'main'
  autoSync: true
  syncInterval: '*/5 * * * *'  # 每5分鐘同步一次
```

---

## 🔗 方案二：n8n API 同步

### 適用環境：所有n8n環境

#### 2.1 獲取n8n API金鑰
1. 登入您的n8n
2. 前往 Settings → API Keys
3. 點擊 "Create API Key"
4. 複製API金鑰

#### 2.2 設置環境變數
```bash
export N8N_API_KEY="您的API金鑰"
export N8N_BASE_URL="https://您的n8n網址.app.n8n.cloud"
```

#### 2.3 創建同步腳本
```javascript
// sync-to-n8n.js
const fetch = require('node-fetch');
const fs = require('fs');

async function syncWorkflowToN8n() {
  const workflowData = JSON.parse(
    fs.readFileSync('./instagram-video-rewriter-workflow.json', 'utf8')
  );
  
  const response = await fetch(`${process.env.N8N_BASE_URL}/api/v1/workflows`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.N8N_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(workflowData)
  });
  
  if (response.ok) {
    console.log('工作流同步成功！');
  } else {
    console.error('同步失敗:', await response.text());
  }
}

syncWorkflowToN8n();
```

---

## ⚡ 方案三：Webhook 自動更新

### 適用環境：自架n8n + GitHub Actions

#### 3.1 設置GitHub Actions
```yaml
# .github/workflows/sync-to-n8n.yml
name: Sync to n8n
on:
  push:
    branches: [ main ]
  
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
    
    - name: Install dependencies
      run: npm install node-fetch
    
    - name: Sync to n8n
      env:
        N8N_API_KEY: ${{ secrets.N8N_API_KEY }}
        N8N_BASE_URL: ${{ secrets.N8N_BASE_URL }}
      run: node sync-to-n8n.js
```

#### 3.2 設置GitHub Secrets
1. 前往GitHub Repository → Settings → Secrets
2. 添加以下Secrets：
   - `N8N_API_KEY`: 您的n8n API金鑰
   - `N8N_BASE_URL`: 您的n8n網址

---

## 🔧 進階同步配置

### 雙向同步腳本
```javascript
// bidirectional-sync.js
const syncFromN8nToGit = async () => {
  // 從n8n下載最新工作流
  const response = await fetch(`${process.env.N8N_BASE_URL}/api/v1/workflows/${workflowId}`);
  const workflow = await response.json();
  
  // 寫入本地文件
  fs.writeFileSync('./instagram-video-rewriter-workflow.json', 
    JSON.stringify(workflow, null, 2));
  
  // 提交到Git
  exec('git add . && git commit -m "Auto-sync from n8n" && git push');
};
```

### 版本衝突處理
```javascript
const handleConflicts = async () => {
  const localVersion = JSON.parse(fs.readFileSync('./workflow.json'));
  const remoteVersion = await fetchFromN8n();
  
  if (localVersion.versionId !== remoteVersion.versionId) {
    console.log('檢測到版本衝突，需要手動解決');
    // 創建merge分支處理衝突
  }
};
```

---

## 📱 即時同步監控

### 設置Webhook通知
```javascript
// webhook-monitor.js
const express = require('express');
const app = express();

app.post('/workflow-updated', (req, res) => {
  console.log('工作流已更新:', req.body);
  // 觸發同步操作
  syncWorkflowToN8n();
  res.status(200).send('OK');
});

app.listen(3000, () => {
  console.log('Webhook監聽器已啟動');
});
```

---

## 🛠️ 故障排除

### 常見問題
1. **API限制**: 檢查API調用頻率限制
2. **權限問題**: 確認API金鑰有足夠權限
3. **網路問題**: 檢查防火牆和網路連接
4. **版本衝突**: 使用版本控制解決衝突

### 診斷工具
```bash
# 測試n8n API連接
curl -H "Authorization: Bearer $N8N_API_KEY" \
     "$N8N_BASE_URL/api/v1/workflows"

# 檢查工作流狀態
node test-n8n-connection.js
```

---

請告訴我您使用的是哪種n8n環境，我將為您提供最適合的同步方案！

# 🤝 貢獻指南

感謝您對 Instagram Video Content Rewriter 專案的興趣！

## 🌿 分支策略

### 主要分支
- **`main`** - 生產穩定版本，受保護
- **`develop`** - 開發主分支，整合功能
- **`release/x.x.x`** - 發布準備分支
- **`hotfix/x.x.x`** - 緊急修復分支

### 功能分支
- **`feature/功能名稱`** - 新功能開發
- **`bugfix/問題描述`** - 錯誤修復
- **`docs/文檔名稱`** - 文檔更新

## 🔄 開發流程

### 1. 新功能開發
```bash
# 從 develop 分支創建功能分支
git checkout develop
git pull origin develop
git checkout -b feature/新功能名稱

# 開發完成後
git add .
git commit -m "feat: 新功能描述"
git push origin feature/新功能名稱

# 創建 Pull Request 到 develop 分支
```

### 2. 錯誤修復
```bash
# 從 develop 分支創建修復分支
git checkout develop
git checkout -b bugfix/問題描述

# 修復完成後
git commit -m "fix: 修復問題描述"
git push origin bugfix/問題描述

# 創建 Pull Request
```

### 3. 緊急修復
```bash
# 從 main 分支創建熱修復分支
git checkout main
git checkout -b hotfix/v1.0.1

# 修復後合併到 main 和 develop
git commit -m "hotfix: 緊急修復描述"
```

## 📝 Commit 訊息規範

使用 [Conventional Commits](https://conventionalcommits.org/) 格式：

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Commit 類型
- **feat**: 新功能
- **fix**: 錯誤修復
- **docs**: 文檔更新
- **style**: 代碼格式調整
- **refactor**: 重構代碼
- **test**: 測試相關
- **chore**: 維護任務

### 範例
```bash
feat(workflow): 新增批量處理功能
fix(sync): 修復n8n同步錯誤
docs(readme): 更新安裝說明
```

## 🧪 測試要求

### 提交前檢查
```bash
# 執行測試套件
npm run test

# 檢查程式碼風格
npm run lint

# 測試n8n同步功能
node sync-to-n8n.js test
```

### 必要測試
- [ ] 所有現有測試通過
- [ ] 新功能有對應測試
- [ ] 文檔已更新
- [ ] 向後兼容性檢查

## 📋 Pull Request 清單

提交 PR 前請確認：

- [ ] **代碼品質**
  - [ ] 遵循專案代碼風格
  - [ ] 沒有未使用的變數或函數
  - [ ] 錯誤處理完善

- [ ] **功能完整性**
  - [ ] 功能按預期工作
  - [ ] 邊界情況已考慮
  - [ ] 向後兼容

- [ ] **測試覆蓋**
  - [ ] 單元測試通過
  - [ ] 整合測試通過
  - [ ] 手動測試完成

- [ ] **文檔更新**
  - [ ] README.md 已更新
  - [ ] CHANGELOG.md 已更新
  - [ ] API 文檔已更新

## 🏗️ 專案結構

```
n8n-instagram-video-rewriter/
├── workflows/           # n8n 工作流文件
│   ├── main/           # 主要工作流
│   └── simple/         # 簡化版工作流
├── scripts/            # 工具腳本
│   ├── sync/          # 同步相關
│   ├── deploy/        # 部署相關
│   └── test/          # 測試腳本
├── docs/              # 文檔
├── examples/          # 使用範例
└── tools/             # 開發工具
```

## 🐛 問題回報

### Bug Report 模板
```markdown
**描述問題**
簡要描述發生的問題

**重現步驟**
1. 前往 '...'
2. 點擊 '....'
3. 滾動到 '....'
4. 看到錯誤

**預期行為**
描述您預期發生的情況

**實際行為**
描述實際發生的情況

**環境資訊**
- OS: [e.g. macOS 12.0]
- Node.js: [e.g. 16.14.0]
- n8n: [e.g. 0.190.0]

**額外資訊**
任何其他有助於解決問題的資訊
```

## 💡 功能建議

### Feature Request 模板
```markdown
**功能描述**
簡要描述您希望的功能

**問題或需求**
這個功能解決什麼問題？

**建議解決方案**
您認為應該如何實現？

**替代方案**
是否考慮過其他解決方案？

**額外資訊**
任何其他相關資訊
```

## 📞 聯絡方式

- **GitHub Issues**: 錯誤回報和功能建議
- **GitHub Discussions**: 一般討論和問題
- **Email**: urgent-issues@example.com (僅限緊急問題)

## 🎉 貢獻者

感謝所有為這個專案做出貢獻的開發者！

## 📄 授權條款

透過貢獻程式碼，您同意您的貢獻將在 [MIT License](LICENSE) 下授權。

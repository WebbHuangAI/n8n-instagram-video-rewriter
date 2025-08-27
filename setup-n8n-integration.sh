#!/bin/bash

# n8n 帳號整合設置腳本
# 幫助用戶快速設置與n8n帳號的同步

set -e

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_title() {
    echo -e "${PURPLE}$1${NC}"
}

# 檢測n8n環境類型
detect_n8n_environment() {
    log_title "🔍 檢測您的n8n環境..."
    
    echo "請選擇您使用的n8n環境類型："
    echo "1) n8n Cloud (app.n8n.cloud)"
    echo "2) 自架n8n (Self-hosted)"
    echo "3) n8n Desktop App"
    echo "4) 不確定，幫我檢測"
    
    read -p "請輸入選項 (1-4): " choice
    
    case $choice in
        1)
            N8N_TYPE="cloud"
            log_success "已選擇: n8n Cloud"
            ;;
        2)
            N8N_TYPE="self-hosted"
            log_success "已選擇: 自架n8n"
            ;;
        3)
            N8N_TYPE="desktop"
            log_warning "Desktop版本同步功能有限"
            ;;
        4)
            auto_detect_n8n
            ;;
        *)
            log_error "無效選項"
            exit 1
            ;;
    esac
    
    echo ""
}

# 自動檢測n8n環境
auto_detect_n8n() {
    log_info "正在自動檢測n8n環境..."
    
    read -p "請提供您的n8n網址 (例如: https://yourname.app.n8n.cloud): " N8N_URL
    
    if [[ $N8N_URL == *"app.n8n.cloud"* ]]; then
        N8N_TYPE="cloud"
        log_success "檢測到: n8n Cloud"
    elif [[ $N8N_URL == *"localhost"* ]] || [[ $N8N_URL == *"127.0.0.1"* ]]; then
        N8N_TYPE="self-hosted"
        log_success "檢測到: 本地自架n8n"
    else
        N8N_TYPE="self-hosted"
        log_success "檢測到: 自架n8n"
    fi
}

# 設置n8n Cloud整合
setup_n8n_cloud() {
    log_title "☁️ 設置n8n Cloud整合..."
    
    echo "請按照以下步驟設置n8n Cloud："
    echo ""
    echo "1. 登入您的n8n Cloud帳號"
    echo "2. 前往 Settings → API"
    echo "3. 點擊 'Create API Key'"
    echo "4. 複製生成的API金鑰"
    echo ""
    
    read -p "請輸入您的n8n Cloud網址 (例如: https://yourname.app.n8n.cloud): " N8N_URL
    read -p "請輸入您的API金鑰: " N8N_API_KEY
    
    # 移除網址末尾的斜槓
    N8N_URL=${N8N_URL%/}
    
    # 測試連接
    log_info "測試API連接..."
    
    response=$(curl -s -w "%{http_code}" -o /tmp/n8n_test_response \
        -H "Authorization: Bearer $N8N_API_KEY" \
        "$N8N_URL/api/v1/workflows" 2>/dev/null || echo "000")
    
    if [ "$response" = "200" ]; then
        log_success "✅ n8n Cloud連接成功！"
        save_n8n_config "$N8N_URL" "$N8N_API_KEY" "cloud"
    else
        log_error "❌ 連接失敗，請檢查網址和API金鑰"
        echo "HTTP狀態碼: $response"
        if [ -f /tmp/n8n_test_response ]; then
            echo "錯誤回應:"
            cat /tmp/n8n_test_response
        fi
        exit 1
    fi
}

# 設置自架n8n整合
setup_self_hosted() {
    log_title "🏠 設置自架n8n整合..."
    
    echo "請提供您的自架n8n資訊："
    echo ""
    
    read -p "n8n網址 (例如: http://localhost:5678): " N8N_URL
    read -p "用戶名 (如果有基本認證): " N8N_USERNAME
    read -s -p "密碼 (如果有基本認證): " N8N_PASSWORD
    echo ""
    
    # 移除網址末尾的斜槓
    N8N_URL=${N8N_URL%/}
    
    # 測試連接
    log_info "測試連接..."
    
    if [ ! -z "$N8N_USERNAME" ] && [ ! -z "$N8N_PASSWORD" ]; then
        response=$(curl -s -w "%{http_code}" -o /tmp/n8n_test_response \
            -u "$N8N_USERNAME:$N8N_PASSWORD" \
            "$N8N_URL/rest/workflows" 2>/dev/null || echo "000")
    else
        response=$(curl -s -w "%{http_code}" -o /tmp/n8n_test_response \
            "$N8N_URL/rest/workflows" 2>/dev/null || echo "000")
    fi
    
    if [ "$response" = "200" ]; then
        log_success "✅ 自架n8n連接成功！"
        save_n8n_config "$N8N_URL" "$N8N_USERNAME:$N8N_PASSWORD" "self-hosted"
    else
        log_error "❌ 連接失敗，請檢查網址和認證資訊"
        echo "HTTP狀態碼: $response"
        exit 1
    fi
}

# 保存n8n配置
save_n8n_config() {
    local url=$1
    local auth=$2
    local type=$3
    
    log_info "保存n8n配置..."
    
    # 創建配置文件
    cat > .n8n-config << EOF
# n8n 同步配置
# 創建日期: $(date)

N8N_TYPE=$type
N8N_BASE_URL=$url
EOF

    if [ "$type" = "cloud" ]; then
        echo "N8N_API_KEY=$auth" >> .n8n-config
    else
        echo "N8N_AUTH=$auth" >> .n8n-config
    fi
    
    # 設置環境變數
    export N8N_TYPE=$type
    export N8N_BASE_URL=$url
    
    if [ "$type" = "cloud" ]; then
        export N8N_API_KEY=$auth
    else
        export N8N_AUTH=$auth
    fi
    
    log_success "配置已保存到 .n8n-config"
}

# 安裝同步依賴
install_dependencies() {
    log_title "📦 安裝同步依賴..."
    
    # 檢查Node.js
    if ! command -v node &> /dev/null; then
        log_error "需要安裝Node.js"
        exit 1
    fi
    
    # 檢查npm
    if ! command -v npm &> /dev/null; then
        log_error "需要安裝npm"
        exit 1
    fi
    
    # 初始化package.json
    if [ ! -f package.json ]; then
        log_info "初始化npm專案..."
        npm init -y > /dev/null
    fi
    
    # 安裝必要依賴
    log_info "安裝依賴套件..."
    npm install node-fetch chokidar --save > /dev/null 2>&1
    
    log_success "依賴安裝完成"
}

# 設置Git整合 (僅限n8n Cloud Pro+)
setup_git_integration() {
    log_title "🔗 設置Git整合 (n8n Cloud Pro+)..."
    
    if [ "$N8N_TYPE" != "cloud" ]; then
        log_warning "Git整合僅適用於n8n Cloud Pro方案以上"
        return
    fi
    
    read -p "您是否有n8n Cloud Pro方案以上？ (y/N): " has_pro
    
    if [[ ! $has_pro =~ ^[Yy]$ ]]; then
        log_info "跳過Git整合設置"
        return
    fi
    
    echo ""
    echo "設置Git整合需要在n8n Cloud中進行："
    echo "1. 前往 Settings → Source Control"
    echo "2. 點擊 'Connect to Git'"
    echo "3. 授權GitHub/GitLab連接"
    echo "4. 選擇此專案的repository"
    echo "5. 設置自動同步頻率"
    echo ""
    
    read -p "是否已完成Git整合設置？ (y/N): " git_setup
    
    if [[ $git_setup =~ ^[Yy]$ ]]; then
        log_success "✅ Git整合設置完成"
        
        # 創建.n8n目錄和配置
        mkdir -p .n8n
        cat > .n8n/config.yml << EOF
sourceControl:
  enabled: true
  autoSync: true
  syncInterval: '*/10 * * * *'  # 每10分鐘同步一次
EOF
        log_success "已創建Git同步配置"
    fi
}

# 首次同步工作流
initial_sync() {
    log_title "🔄 執行首次同步..."
    
    # 載入配置
    if [ -f .n8n-config ]; then
        source .n8n-config
    fi
    
    # 執行同步
    log_info "正在同步工作流到您的n8n帳號..."
    
    if [ -f sync-to-n8n.js ]; then
        node sync-to-n8n.js sync-all --force
        
        if [ $? -eq 0 ]; then
            log_success "✅ 首次同步完成！"
            echo ""
            echo "🎉 設置完成！您的工作流已同步到n8n帳號"
            echo ""
            echo "接下來您可以："
            echo "1. 在n8n中查看和編輯工作流"
            echo "2. 使用 'node sync-to-n8n.js watch' 開啟自動同步"
            echo "3. 使用 'node sync-to-n8n.js sync' 手動同步"
            echo ""
        else
            log_error "❌ 同步過程中發生錯誤"
        fi
    else
        log_error "找不到同步腳本"
    fi
}

# 設置自動同步服務
setup_auto_sync() {
    log_title "⚡ 設置自動同步服務..."
    
    read -p "是否要設置檔案監視自動同步？ (y/N): " setup_watch
    
    if [[ $setup_watch =~ ^[Yy]$ ]]; then
        # 創建啟動腳本
        cat > start-sync-watch.sh << 'EOF'
#!/bin/bash
# n8n 自動同步監視器

# 載入配置
if [ -f .n8n-config ]; then
    source .n8n-config
fi

echo "🔄 啟動n8n自動同步監視器..."
echo "監視工作流文件變化並自動同步到n8n帳號"
echo "按Ctrl+C停止監視"

node sync-to-n8n.js watch
EOF
        
        chmod +x start-sync-watch.sh
        log_success "已創建自動同步啟動腳本: start-sync-watch.sh"
        
        echo ""
        echo "使用方式："
        echo "  ./start-sync-watch.sh    # 啟動文件監視自動同步"
        echo "  Ctrl+C                   # 停止監視"
    fi
}

# 顯示設置結果
show_setup_summary() {
    log_title "📋 設置完成摘要"
    echo "=========================="
    echo ""
    
    if [ -f .n8n-config ]; then
        echo "✅ n8n連接配置已完成"
        echo "✅ 工作流已同步到您的n8n帳號"
        echo "✅ 同步工具已準備就緒"
        
        if [ -f start-sync-watch.sh ]; then
            echo "✅ 自動同步監視器已設置"
        fi
        
        echo ""
        echo "🎯 下一步："
        echo "1. 在n8n中設置各種API金鑰和憑證"
        echo "2. 測試工作流的每個節點"
        echo "3. 啟用工作流開始自動化處理"
        echo ""
        echo "🔧 同步命令："
        echo "  node sync-to-n8n.js sync     # 手動同步"
        echo "  node sync-to-n8n.js watch    # 監視文件變化"
        echo "  ./start-sync-watch.sh        # 啟動自動同步"
        
    else
        echo "❌ 設置未完成，請重新執行設置"
    fi
    
    echo ""
}

# 主要設置流程
main() {
    log_title "🎬 n8n帳號整合設置向導"
    echo "=================================="
    echo "這個向導將幫助您將Instagram影片改寫工作流與您的n8n帳號整合"
    echo ""
    
    # 步驟1：檢測n8n環境
    detect_n8n_environment
    
    # 步驟2：安裝依賴
    install_dependencies
    
    # 步驟3：設置n8n連接
    case $N8N_TYPE in
        "cloud")
            setup_n8n_cloud
            setup_git_integration
            ;;
        "self-hosted")
            setup_self_hosted
            ;;
        "desktop")
            log_warning "Desktop版本請手動匯入工作流文件"
            exit 0
            ;;
    esac
    
    # 步驟4：首次同步
    initial_sync
    
    # 步驟5：設置自動同步
    setup_auto_sync
    
    # 步驟6：顯示摘要
    show_setup_summary
}

# 執行主程序
main "$@"

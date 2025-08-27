#!/bin/bash

# Instagram 影片內容智能改寫工作流 - 快速部署腳本
# 適用於 macOS 和 Linux 系統

set -e  # 遇到錯誤時停止執行

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# 日誌函數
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

# 檢查系統需求
check_requirements() {
    log_title "🔍 檢查系統需求..."
    
    # 檢查 Node.js
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node -v)
        log_success "Node.js 已安裝: $NODE_VERSION"
    else
        log_error "Node.js 未安裝，請先安裝 Node.js (>= 16.0.0)"
        exit 1
    fi
    
    # 檢查 npm
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm -v)
        log_success "npm 已安裝: $NPM_VERSION"
    else
        log_error "npm 未安裝"
        exit 1
    fi
    
    # 檢查 curl
    if command -v curl &> /dev/null; then
        log_success "curl 已安裝"
    else
        log_error "curl 未安裝，請先安裝 curl"
        exit 1
    fi
    
    echo ""
}

# 安裝 n8n
install_n8n() {
    log_title "📦 安裝 n8n..."
    
    if command -v n8n &> /dev/null; then
        N8N_VERSION=$(n8n --version)
        log_warning "n8n 已安裝: $N8N_VERSION"
        read -p "是否要重新安裝？ (y/N): " reinstall
        if [[ $reinstall =~ ^[Yy]$ ]]; then
            npm install -g n8n
            log_success "n8n 重新安裝完成"
        fi
    else
        log_info "正在安裝 n8n..."
        npm install -g n8n
        log_success "n8n 安裝完成"
    fi
    
    echo ""
}

# 創建工作目錄
setup_workspace() {
    log_title "📁 設定工作目錄..."
    
    WORKSPACE_DIR="$HOME/.n8n/workflows/instagram-video-rewriter"
    
    if [ -d "$WORKSPACE_DIR" ]; then
        log_warning "工作目錄已存在: $WORKSPACE_DIR"
        read -p "是否要覆蓋現有目錄？ (y/N): " overwrite
        if [[ $overwrite =~ ^[Yy]$ ]]; then
            rm -rf "$WORKSPACE_DIR"
            log_info "已刪除現有目錄"
        else
            log_info "使用現有目錄"
        fi
    fi
    
    if [ ! -d "$WORKSPACE_DIR" ]; then
        mkdir -p "$WORKSPACE_DIR"
        log_success "工作目錄已創建: $WORKSPACE_DIR"
    fi
    
    # 複製工作流文件
    cp *.json "$WORKSPACE_DIR/" 2>/dev/null || true
    cp *.js "$WORKSPACE_DIR/" 2>/dev/null || true
    cp *.md "$WORKSPACE_DIR/" 2>/dev/null || true
    cp *.txt "$WORKSPACE_DIR/" 2>/dev/null || true
    
    log_success "工作流文件已複製到工作目錄"
    echo ""
}

# 配置環境變數
setup_environment() {
    log_title "🔧 配置環境變數..."
    
    ENV_FILE="$HOME/.n8n/.env"
    
    if [ -f "$ENV_FILE" ]; then
        log_warning "環境變數文件已存在"
        read -p "是否要重新配置？ (y/N): " reconfig
        if [[ ! $reconfig =~ ^[Yy]$ ]]; then
            return
        fi
    fi
    
    log_info "請輸入以下 API 金鑰（按 Enter 跳過）:"
    
    echo ""
    echo "1. Instagram Access Token:"
    echo "   獲取方式: https://developers.facebook.com/docs/instagram-basic-display-api"
    read -p "Instagram Access Token: " INSTAGRAM_TOKEN
    
    echo ""
    echo "2. OpenAI API Key:"
    echo "   獲取方式: https://platform.openai.com/api-keys"
    read -p "OpenAI API Key: " OPENAI_KEY
    
    echo ""
    echo "3. AssemblyAI API Key:"
    echo "   獲取方式: https://www.assemblyai.com/app"
    read -p "AssemblyAI API Key: " ASSEMBLYAI_KEY
    
    echo ""
    echo "4. D-ID API Key:"
    echo "   獲取方式: https://studio.d-id.com/account/settings"
    read -p "D-ID API Key: " DID_KEY
    
    echo ""
    echo "5. Google Drive Folder ID:"
    echo "   從 Google Drive 資料夾 URL 中獲取"
    read -p "Google Drive Folder ID: " DRIVE_FOLDER_ID
    
    echo ""
    echo "6. Google Sheets ID:"
    echo "   從 Google Sheets URL 中獲取"
    read -p "Google Sheets ID: " SHEETS_ID
    
    # 創建環境變數文件
    mkdir -p "$(dirname "$ENV_FILE")"
    cat > "$ENV_FILE" << EOF
# Instagram 影片改寫工作流環境變數
# 創建日期: $(date)

# Instagram API
INSTAGRAM_ACCESS_TOKEN=$INSTAGRAM_TOKEN

# OpenAI API
OPENAI_API_KEY=$OPENAI_KEY

# AssemblyAI API
ASSEMBLYAI_API_KEY=$ASSEMBLYAI_KEY

# D-ID API
DID_API_KEY=$DID_KEY

# Google APIs
GOOGLE_DRIVE_FOLDER_ID=$DRIVE_FOLDER_ID
GOOGLE_SHEETS_ID=$SHEETS_ID

# n8n 配置
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=password
N8N_HOST=localhost
N8N_PORT=5678
N8N_PROTOCOL=http
EOF
    
    log_success "環境變數配置已保存到: $ENV_FILE"
    log_warning "請記得修改預設的 n8n 登入密碼！"
    echo ""
}

# 啟動 n8n
start_n8n() {
    log_title "🚀 啟動 n8n 服務..."
    
    ENV_FILE="$HOME/.n8n/.env"
    
    if [ -f "$ENV_FILE" ]; then
        log_info "載入環境變數..."
        export $(cat "$ENV_FILE" | grep -v '^#' | xargs)
    fi
    
    log_info "正在啟動 n8n..."
    log_info "訪問地址: http://localhost:5678"
    
    if [[ "$1" == "--background" ]]; then
        nohup n8n start > "$HOME/.n8n/n8n.log" 2>&1 &
        N8N_PID=$!
        echo $N8N_PID > "$HOME/.n8n/n8n.pid"
        log_success "n8n 已在背景啟動 (PID: $N8N_PID)"
        log_info "日誌文件: $HOME/.n8n/n8n.log"
    else
        log_info "按 Ctrl+C 停止服務"
        n8n start
    fi
}

# 停止 n8n
stop_n8n() {
    log_title "🛑 停止 n8n 服務..."
    
    PID_FILE="$HOME/.n8n/n8n.pid"
    
    if [ -f "$PID_FILE" ]; then
        N8N_PID=$(cat "$PID_FILE")
        if kill -0 $N8N_PID 2>/dev/null; then
            kill $N8N_PID
            rm "$PID_FILE"
            log_success "n8n 服務已停止 (PID: $N8N_PID)"
        else
            log_warning "n8n 進程不存在"
            rm "$PID_FILE"
        fi
    else
        log_warning "找不到 n8n PID 文件"
        
        # 嘗試找到並停止 n8n 進程
        N8N_PIDS=$(pgrep -f "n8n start" 2>/dev/null || true)
        if [ ! -z "$N8N_PIDS" ]; then
            echo "$N8N_PIDS" | xargs kill
            log_success "已停止所有 n8n 進程"
        else
            log_info "沒有運行中的 n8n 進程"
        fi
    fi
}

# 檢查服務狀態
check_status() {
    log_title "📊 檢查服務狀態..."
    
    # 檢查 n8n 進程
    N8N_PIDS=$(pgrep -f "n8n start" 2>/dev/null || true)
    if [ ! -z "$N8N_PIDS" ]; then
        log_success "n8n 正在運行 (PID: $N8N_PIDS)"
    else
        log_warning "n8n 未運行"
    fi
    
    # 檢查端口
    if lsof -i :5678 >/dev/null 2>&1; then
        log_success "端口 5678 已被使用"
    else
        log_warning "端口 5678 未被使用"
    fi
    
    # 檢查環境變數文件
    ENV_FILE="$HOME/.n8n/.env"
    if [ -f "$ENV_FILE" ]; then
        log_success "環境變數文件存在"
        
        # 檢查關鍵變數
        if grep -q "INSTAGRAM_ACCESS_TOKEN=" "$ENV_FILE" && 
           grep -q "OPENAI_API_KEY=" "$ENV_FILE"; then
            log_success "基本環境變數已配置"
        else
            log_warning "部分環境變數未配置"
        fi
    else
        log_warning "環境變數文件不存在"
    fi
    
    echo ""
}

# 運行測試
run_tests() {
    log_title "🧪 運行工作流測試..."
    
    # 檢查是否有測試文件
    if [ ! -f "test-workflow.js" ]; then
        log_error "測試文件不存在"
        return 1
    fi
    
    log_info "執行 API 連接測試..."
    
    # 簡單的連通性測試
    if curl -s --head "https://graph.instagram.com" | head -n 1 | grep -q "200 OK"; then
        log_success "Instagram API 可訪問"
    else
        log_warning "Instagram API 連接失敗"
    fi
    
    if curl -s --head "https://api.openai.com" | head -n 1 | grep -q "200 OK"; then
        log_success "OpenAI API 可訪問"
    else
        log_warning "OpenAI API 連接失敗"
    fi
    
    log_info "詳細測試請在 n8n 中運行 test-workflow.js"
    echo ""
}

# 顯示使用說明
show_usage() {
    echo "Instagram 影片內容智能改寫工作流 - 快速部署腳本"
    echo ""
    echo "使用方式:"
    echo "  $0 [命令] [選項]"
    echo ""
    echo "命令:"
    echo "  install     - 完整安裝和配置"
    echo "  start       - 啟動 n8n 服務"
    echo "  start-bg    - 在背景啟動 n8n 服務"
    echo "  stop        - 停止 n8n 服務"
    echo "  status      - 檢查服務狀態"
    echo "  test        - 運行連接測試"
    echo "  help        - 顯示此說明"
    echo ""
    echo "範例:"
    echo "  $0 install          # 完整安裝"
    echo "  $0 start-bg         # 背景啟動"
    echo "  $0 status           # 檢查狀態"
    echo ""
}

# 完整安裝流程
full_install() {
    log_title "🎬 Instagram 影片改寫工作流 - 完整安裝"
    echo "=================================================="
    echo ""
    
    check_requirements
    install_n8n
    setup_workspace
    setup_environment
    
    log_title "✅ 安裝完成！"
    echo ""
    log_info "接下來的步驟:"
    echo "1. 運行 '$0 start' 啟動 n8n"
    echo "2. 在瀏覽器中打開 http://localhost:5678"
    echo "3. 使用 admin/password 登入 (記得修改密碼)"
    echo "4. 匯入工作流文件: instagram-video-rewriter-workflow.json"
    echo "5. 設定 Google OAuth2 憑證"
    echo "6. 執行測試驗證所有 API 連接"
    echo ""
    log_warning "重要提醒:"
    echo "- 請妥善保管您的 API 金鑰"
    echo "- 定期檢查 API 使用額度"
    echo "- 遵循各平台的使用條款"
    echo ""
}

# 主要邏輯
main() {
    case "${1:-}" in
        "install")
            full_install
            ;;
        "start")
            start_n8n
            ;;
        "start-bg")
            start_n8n --background
            ;;
        "stop")
            stop_n8n
            ;;
        "status")
            check_status
            ;;
        "test")
            run_tests
            ;;
        "help"|"--help"|"-h")
            show_usage
            ;;
        "")
            show_usage
            ;;
        *)
            log_error "未知命令: $1"
            show_usage
            exit 1
            ;;
    esac
}

# 執行主函數
main "$@"

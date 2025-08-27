#!/usr/bin/env node

/**
 * n8n 工作流同步工具
 * 將本地工作流自動同步到您的n8n帳號
 */

const fs = require('fs');
const path = require('path');

// 配置檢查
function checkConfiguration() {
    const requiredEnvVars = ['N8N_API_KEY', 'N8N_BASE_URL'];
    const missing = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missing.length > 0) {
        console.error('❌ 缺少必要的環境變數:');
        missing.forEach(varName => {
            console.error(`   - ${varName}`);
        });
        console.error('\n請設置以下環境變數：');
        console.error('export N8N_API_KEY="your_api_key_here"');
        console.error('export N8N_BASE_URL="https://your-n8n-instance.app.n8n.cloud"');
        process.exit(1);
    }
    
    console.log('✅ 環境變數檢查通過');
}

// 測試n8n API連接
async function testN8nConnection() {
    console.log('🔗 測試n8n API連接...');
    
    try {
        const fetch = (await import('node-fetch')).default;
        
        const response = await fetch(`${process.env.N8N_BASE_URL}/api/v1/workflows`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${process.env.N8N_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log(`✅ n8n連接成功，發現 ${data.data?.length || 0} 個工作流`);
        return true;
        
    } catch (error) {
        console.error('❌ n8n連接失敗:', error.message);
        return false;
    }
}

// 讀取工作流文件
function loadWorkflow(filePath) {
    if (!fs.existsSync(filePath)) {
        console.error(`❌ 找不到工作流文件: ${filePath}`);
        return null;
    }
    
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        const workflow = JSON.parse(content);
        
        console.log(`📋 已讀取工作流: ${workflow.name}`);
        return workflow;
        
    } catch (error) {
        console.error(`❌ 讀取工作流文件失敗: ${error.message}`);
        return null;
    }
}

// 檢查工作流是否已存在
async function findExistingWorkflow(workflowName) {
    try {
        const fetch = (await import('node-fetch')).default;
        
        const response = await fetch(`${process.env.N8N_BASE_URL}/api/v1/workflows`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${process.env.N8N_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`無法獲取工作流列表: ${response.statusText}`);
        }
        
        const data = await response.json();
        const existingWorkflow = data.data.find(wf => wf.name === workflowName);
        
        if (existingWorkflow) {
            console.log(`🔍 發現現有工作流: ${workflowName} (ID: ${existingWorkflow.id})`);
            return existingWorkflow;
        }
        
        console.log(`📝 這是新的工作流: ${workflowName}`);
        return null;
        
    } catch (error) {
        console.error(`❌ 查找現有工作流失敗: ${error.message}`);
        return null;
    }
}

// 創建新工作流
async function createWorkflow(workflow) {
    try {
        const fetch = (await import('node-fetch')).default;
        
        // 準備工作流數據
        const workflowData = {
            name: workflow.name,
            nodes: workflow.nodes,
            connections: workflow.connections,
            settings: workflow.settings || {},
            staticData: workflow.staticData || {},
            tags: workflow.tags || [],
            active: false // 初始設為不啟用
        };
        
        const response = await fetch(`${process.env.N8N_BASE_URL}/api/v1/workflows`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.N8N_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(workflowData)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`創建工作流失敗 (${response.status}): ${errorText}`);
        }
        
        const newWorkflow = await response.json();
        console.log(`✅ 工作流創建成功! ID: ${newWorkflow.data.id}`);
        
        return newWorkflow.data;
        
    } catch (error) {
        console.error(`❌ 創建工作流失敗: ${error.message}`);
        return null;
    }
}

// 更新現有工作流
async function updateWorkflow(workflowId, workflow) {
    try {
        const fetch = (await import('node-fetch')).default;
        
        // 準備更新數據
        const updateData = {
            name: workflow.name,
            nodes: workflow.nodes,
            connections: workflow.connections,
            settings: workflow.settings || {},
            staticData: workflow.staticData || {},
            tags: workflow.tags || []
        };
        
        const response = await fetch(`${process.env.N8N_BASE_URL}/api/v1/workflows/${workflowId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${process.env.N8N_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`更新工作流失敗 (${response.status}): ${errorText}`);
        }
        
        const updatedWorkflow = await response.json();
        console.log(`✅ 工作流更新成功! ID: ${workflowId}`);
        
        return updatedWorkflow.data;
        
    } catch (error) {
        console.error(`❌ 更新工作流失敗: ${error.message}`);
        return null;
    }
}

// 同步單個工作流
async function syncWorkflow(filePath, options = {}) {
    console.log(`\n🔄 開始同步工作流: ${path.basename(filePath)}`);
    
    // 讀取工作流
    const workflow = loadWorkflow(filePath);
    if (!workflow) return false;
    
    // 檢查是否已存在
    const existingWorkflow = await findExistingWorkflow(workflow.name);
    
    let result;
    if (existingWorkflow) {
        if (options.force || options.update) {
            console.log('🔄 更新現有工作流...');
            result = await updateWorkflow(existingWorkflow.id, workflow);
        } else {
            console.log('⚠️ 工作流已存在，使用 --force 或 --update 強制更新');
            return false;
        }
    } else {
        console.log('📝 創建新工作流...');
        result = await createWorkflow(workflow);
    }
    
    if (result) {
        console.log(`🎉 同步完成! 您可以在n8n中查看工作流: ${workflow.name}`);
        
        if (options.activate && !existingWorkflow) {
            console.log('🚀 正在啟用工作流...');
            await activateWorkflow(result.id);
        }
        
        return true;
    }
    
    return false;
}

// 啟用工作流
async function activateWorkflow(workflowId) {
    try {
        const fetch = (await import('node-fetch')).default;
        
        const response = await fetch(`${process.env.N8N_BASE_URL}/api/v1/workflows/${workflowId}/activate`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.N8N_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            console.log('✅ 工作流已啟用');
        } else {
            console.error('⚠️ 啟用工作流失敗，請手動啟用');
        }
    } catch (error) {
        console.error('⚠️ 啟用工作流時發生錯誤:', error.message);
    }
}

// 批量同步所有工作流
async function syncAllWorkflows(options = {}) {
    const workflowFiles = [
        'instagram-video-rewriter-workflow.json',
        'simple-version-workflow.json'
    ].filter(file => fs.existsSync(file));
    
    console.log(`📁 發現 ${workflowFiles.length} 個工作流文件`);
    
    let successCount = 0;
    for (const file of workflowFiles) {
        const success = await syncWorkflow(file, options);
        if (success) successCount++;
    }
    
    console.log(`\n📊 同步結果: ${successCount}/${workflowFiles.length} 成功`);
    return successCount === workflowFiles.length;
}

// 監視文件變化並自動同步
async function watchAndSync() {
    console.log('👀 開始監視工作流文件變化...');
    console.log('按 Ctrl+C 停止監視');
    
    const chokidar = require('chokidar');
    
    const watcher = chokidar.watch('*.json', {
        ignored: /node_modules/,
        persistent: true
    });
    
    watcher.on('change', async (filePath) => {
        if (filePath.includes('workflow')) {
            console.log(`\n📝 檢測到文件變化: ${filePath}`);
            await syncWorkflow(filePath, { update: true });
        }
    });
    
    // 優雅關閉
    process.on('SIGINT', () => {
        console.log('\n👋 停止文件監視');
        watcher.close();
        process.exit(0);
    });
}

// 主函數
async function main() {
    const args = process.argv.slice(2);
    const command = args[0];
    
    console.log('🎬 Instagram 影片改寫工作流 - n8n 同步工具');
    console.log('===============================================\n');
    
    // 檢查配置
    checkConfiguration();
    
    // 測試連接
    const connected = await testN8nConnection();
    if (!connected) {
        console.error('\n❌ 無法連接到n8n，請檢查配置');
        process.exit(1);
    }
    
    // 解析選項
    const options = {
        force: args.includes('--force') || args.includes('-f'),
        update: args.includes('--update') || args.includes('-u'),
        activate: args.includes('--activate') || args.includes('-a'),
        watch: args.includes('--watch') || args.includes('-w')
    };
    
    try {
        switch (command) {
            case 'sync':
                const filePath = args[1] || 'instagram-video-rewriter-workflow.json';
                await syncWorkflow(filePath, options);
                break;
                
            case 'sync-all':
                await syncAllWorkflows(options);
                break;
                
            case 'watch':
                await watchAndSync();
                break;
                
            case 'test':
                console.log('✅ 連接測試完成');
                break;
                
            default:
                console.log('使用方式:');
                console.log('  node sync-to-n8n.js sync [file] [options]     - 同步指定工作流');
                console.log('  node sync-to-n8n.js sync-all [options]        - 同步所有工作流');
                console.log('  node sync-to-n8n.js watch                     - 監視文件並自動同步');
                console.log('  node sync-to-n8n.js test                      - 測試n8n連接');
                console.log('');
                console.log('選項:');
                console.log('  --force, -f     強制覆蓋現有工作流');
                console.log('  --update, -u    更新現有工作流');
                console.log('  --activate, -a  同步後自動啟用工作流');
                console.log('  --watch, -w     監視文件變化');
                console.log('');
                console.log('範例:');
                console.log('  node sync-to-n8n.js sync --force --activate');
                console.log('  node sync-to-n8n.js sync-all --update');
                console.log('  node sync-to-n8n.js watch');
        }
    } catch (error) {
        console.error('❌ 執行錯誤:', error.message);
        process.exit(1);
    }
}

// 執行主函數
if (require.main === module) {
    main().catch(console.error);
}

module.exports = {
    syncWorkflow,
    syncAllWorkflows,
    testN8nConnection,
    watchAndSync
};

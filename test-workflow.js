// Instagram 影片改寫工作流測試腳本
// 用於驗證各個API服務的連接和功能

/**
 * 測試配置
 */
const testConfig = {
  // 測試資料
  testInstagramUrl: 'https://www.instagram.com/p/example123/',
  testCaption: '今天分享一個超實用的生活小技巧！📱✨ 學會這招之後，你的效率會提升200%！快來看看吧～ #生活技巧 #效率提升 #實用分享',
  testAudioUrl: 'https://example.com/test-audio.mp3',
  
  // API端點
  endpoints: {
    instagram: 'https://graph.instagram.com/me/media',
    openai: 'https://api.openai.com/v1/chat/completions',
    assemblyai: 'https://api.assemblyai.com/v2/transcript',
    did: 'https://api.d-id.com/talks'
  }
};

/**
 * 1. Instagram API 連接測試
 */
async function testInstagramAPI() {
  console.log('🔍 測試Instagram API連接...');
  
  try {
    const response = await fetch(`${testConfig.endpoints.instagram}?fields=id,media_type,caption,like_count&access_token=${process.env.INSTAGRAM_ACCESS_TOKEN}`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(`Instagram API Error: ${data.error.message}`);
    }
    
    console.log('✅ Instagram API 測試成功');
    console.log(`📊 發現 ${data.data?.length || 0} 個媒體項目`);
    
    return {
      success: true,
      data: data,
      mediaCount: data.data?.length || 0
    };
    
  } catch (error) {
    console.error('❌ Instagram API 測試失敗:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 2. OpenAI API 測試
 */
async function testOpenAIAPI() {
  console.log('🤖 測試OpenAI API連接...');
  
  try {
    const response = await fetch(testConfig.endpoints.openai, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '你是一個文案改寫專家。請簡潔地改寫用戶提供的文字。'
          },
          {
            role: 'user',
            content: `請改寫這段文字：${testConfig.testCaption}`
          }
        ],
        max_tokens: 200,
        temperature: 0.7
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(`OpenAI API Error: ${data.error.message}`);
    }
    
    const rewrittenText = data.choices[0]?.message?.content;
    
    console.log('✅ OpenAI API 測試成功');
    console.log('📝 原文:', testConfig.testCaption);
    console.log('✏️ 改寫:', rewrittenText);
    
    return {
      success: true,
      original: testConfig.testCaption,
      rewritten: rewrittenText,
      tokensUsed: data.usage?.total_tokens || 0
    };
    
  } catch (error) {
    console.error('❌ OpenAI API 測試失敗:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 3. AssemblyAI API 測試
 */
async function testAssemblyAIAPI() {
  console.log('🎙️ 測試AssemblyAI API連接...');
  
  try {
    // 提交轉錄請求
    const submitResponse = await fetch(testConfig.endpoints.assemblyai, {
      method: 'POST',
      headers: {
        'Authorization': process.env.ASSEMBLYAI_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        audio_url: testConfig.testAudioUrl,
        language_code: 'zh'
      })
    });
    
    if (!submitResponse.ok) {
      throw new Error(`HTTP ${submitResponse.status}: ${submitResponse.statusText}`);
    }
    
    const submitData = await submitResponse.json();
    
    if (submitData.error) {
      throw new Error(`AssemblyAI API Error: ${submitData.error}`);
    }
    
    console.log('✅ AssemblyAI 轉錄請求提交成功');
    console.log(`📋 轉錄ID: ${submitData.id}`);
    console.log('⏳ 轉錄狀態:', submitData.status);
    
    return {
      success: true,
      transcriptId: submitData.id,
      status: submitData.status
    };
    
  } catch (error) {
    console.error('❌ AssemblyAI API 測試失敗:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 4. D-ID API 測試
 */
async function testDIDAPI() {
  console.log('🎬 測試D-ID API連接...');
  
  try {
    const response = await fetch(testConfig.endpoints.did, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.DID_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        script: {
          type: 'text',
          input: '這是一個測試影片生成。Hello, this is a test video generation.'
        },
        config: {
          fluent: true,
          pad_audio: 0
        },
        source_url: 'https://d-id-public-bucket.s3.amazonaws.com/or-roman.jpg'
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(`D-ID API Error: ${data.error.message || data.error}`);
    }
    
    console.log('✅ D-ID API 測試成功');
    console.log(`🎥 影片生成ID: ${data.id}`);
    console.log('⏳ 生成狀態:', data.status);
    
    return {
      success: true,
      videoId: data.id,
      status: data.status
    };
    
  } catch (error) {
    console.error('❌ D-ID API 測試失敗:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 5. Google APIs 測試
 */
async function testGoogleAPIs() {
  console.log('📊 測試Google APIs連接...');
  
  // 注意：這個測試需要在n8n環境中使用Google節點進行
  // 這裡提供測試邏輯的框架
  
  const testResults = {
    drive: { success: false, message: '需要在n8n中使用Google Drive節點測試' },
    sheets: { success: false, message: '需要在n8n中使用Google Sheets節點測試' }
  };
  
  console.log('ℹ️ Google APIs需要在n8n工作流中直接測試');
  console.log('📁 測試Google Drive上傳功能');
  console.log('📋 測試Google Sheets寫入功能');
  
  return testResults;
}

/**
 * 6. 完整工作流模擬測試
 */
async function simulateCompleteWorkflow() {
  console.log('\n🚀 開始完整工作流模擬測試...\n');
  
  const results = {
    instagram: null,
    openai: null,
    assemblyai: null,
    did: null,
    google: null,
    overall: false
  };
  
  // 步驟1：測試Instagram API
  results.instagram = await testInstagramAPI();
  await sleep(1000);
  
  // 步驟2：測試OpenAI API
  results.openai = await testOpenAIAPI();
  await sleep(1000);
  
  // 步驟3：測試AssemblyAI API
  results.assemblyai = await testAssemblyAIAPI();
  await sleep(1000);
  
  // 步驟4：測試D-ID API
  results.did = await testDIDAPI();
  await sleep(1000);
  
  // 步驟5：測試Google APIs
  results.google = await testGoogleAPIs();
  
  // 計算整體成功率
  const successCount = Object.values(results).filter(result => 
    result && typeof result === 'object' && result.success
  ).length;
  
  const totalTests = 4; // 不包括Google (需要在n8n中測試)
  const successRate = (successCount / totalTests) * 100;
  
  results.overall = successRate >= 75; // 75%以上通過率視為成功
  
  console.log('\n📊 測試結果摘要:');
  console.log('==================');
  console.log(`Instagram API: ${results.instagram?.success ? '✅ 通過' : '❌ 失敗'}`);
  console.log(`OpenAI API: ${results.openai?.success ? '✅ 通過' : '❌ 失敗'}`);
  console.log(`AssemblyAI API: ${results.assemblyai?.success ? '✅ 通過' : '❌ 失敗'}`);
  console.log(`D-ID API: ${results.did?.success ? '✅ 通過' : '❌ 失敗'}`);
  console.log(`Google APIs: ⚠️ 需要在n8n中測試`);
  console.log('==================');
  console.log(`整體通過率: ${successRate.toFixed(1)}%`);
  console.log(`工作流就緒: ${results.overall ? '✅ 是' : '❌ 否'}`);
  
  return results;
}

/**
 * 7. 環境變數檢查
 */
function checkEnvironmentVariables() {
  console.log('🔧 檢查環境變數配置...');
  
  const requiredVars = [
    'INSTAGRAM_ACCESS_TOKEN',
    'OPENAI_API_KEY',
    'ASSEMBLYAI_API_KEY',
    'DID_API_KEY',
    'GOOGLE_DRIVE_FOLDER_ID',
    'GOOGLE_SHEETS_ID'
  ];
  
  const missingVars = [];
  const presentVars = [];
  
  requiredVars.forEach(varName => {
    if (process.env[varName]) {
      presentVars.push(varName);
      console.log(`✅ ${varName}: 已設定`);
    } else {
      missingVars.push(varName);
      console.log(`❌ ${varName}: 未設定`);
    }
  });
  
  console.log('\n📋 環境變數檢查結果:');
  console.log(`已設定: ${presentVars.length}/${requiredVars.length}`);
  
  if (missingVars.length > 0) {
    console.log('⚠️ 缺少的環境變數:');
    missingVars.forEach(varName => {
      console.log(`   - ${varName}`);
    });
  }
  
  return {
    allPresent: missingVars.length === 0,
    missing: missingVars,
    present: presentVars
  };
}

/**
 * 8. 網路連接測試
 */
async function testNetworkConnectivity() {
  console.log('🌐 測試網路連接...');
  
  const endpoints = [
    { name: 'Instagram Graph API', url: 'https://graph.instagram.com' },
    { name: 'OpenAI API', url: 'https://api.openai.com' },
    { name: 'AssemblyAI API', url: 'https://api.assemblyai.com' },
    { name: 'D-ID API', url: 'https://api.d-id.com' },
    { name: 'Google APIs', url: 'https://www.googleapis.com' }
  ];
  
  const results = [];
  
  for (const endpoint of endpoints) {
    try {
      const start = Date.now();
      const response = await fetch(endpoint.url, { method: 'HEAD' });
      const latency = Date.now() - start;
      
      results.push({
        name: endpoint.name,
        success: response.ok,
        latency: latency,
        status: response.status
      });
      
      console.log(`${response.ok ? '✅' : '❌'} ${endpoint.name}: ${latency}ms`);
      
    } catch (error) {
      results.push({
        name: endpoint.name,
        success: false,
        error: error.message
      });
      
      console.log(`❌ ${endpoint.name}: ${error.message}`);
    }
  }
  
  return results;
}

/**
 * 工具函數：延遲
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 主要測試函數
 */
async function runAllTests() {
  console.log('🧪 Instagram 影片改寫工作流 - 完整測試開始');
  console.log('================================================\n');
  
  // 1. 環境變數檢查
  const envCheck = checkEnvironmentVariables();
  console.log('\n');
  
  // 2. 網路連接測試
  await testNetworkConnectivity();
  console.log('\n');
  
  // 3. 完整工作流測試
  if (envCheck.allPresent) {
    const workflowResults = await simulateCompleteWorkflow();
    
    console.log('\n🎯 測試完成建議:');
    console.log('================');
    
    if (workflowResults.overall) {
      console.log('✅ 工作流已準備就緒，可以開始使用！');
      console.log('💡 建議先在測試環境中執行少量資料進行驗證');
    } else {
      console.log('⚠️ 部分服務連接失敗，請檢查API配置');
      console.log('📚 參考 api-setup-guide.md 獲得詳細設定說明');
    }
    
    return workflowResults;
  } else {
    console.log('⚠️ 環境變數配置不完整，無法進行API測試');
    console.log('📚 請參考 environment-variables.txt 設定所需變數');
    
    return { overall: false, reason: 'Missing environment variables' };
  }
}

// 導出測試函數供n8n使用
module.exports = {
  runAllTests,
  testInstagramAPI,
  testOpenAIAPI,
  testAssemblyAIAPI,
  testDIDAPI,
  testGoogleAPIs,
  checkEnvironmentVariables,
  testNetworkConnectivity,
  simulateCompleteWorkflow
};

// 如果直接執行此腳本
if (require.main === module) {
  runAllTests().catch(console.error);
}

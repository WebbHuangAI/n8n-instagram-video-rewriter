// Instagram 影片內容改寫工作流 - 進階腳本集合

/**
 * 1. 進階影片分析腳本
 * 用於更詳細的影片內容分析和分類
 */
function advancedVideoAnalysis() {
  const items = $input.all();
  const analysisResults = [];
  
  for (const item of items) {
    const data = item.json;
    
    // 計算詳細的互動率
    const engagementRate = data.like_count / (data.like_count + data.comments_count + 1);
    
    // 分析標題關鍵字
    const caption = data.caption || '';
    const hashtags = caption.match(/#\w+/g) || [];
    const mentions = caption.match(/@\w+/g) || [];
    
    // 內容分類
    let contentCategory = 'general';
    if (caption.includes('教學') || caption.includes('如何')) contentCategory = 'tutorial';
    if (caption.includes('開箱') || caption.includes('評測')) contentCategory = 'review';
    if (caption.includes('日常') || caption.includes('生活')) contentCategory = 'lifestyle';
    if (caption.includes('美食') || caption.includes('料理')) contentCategory = 'food';
    
    // 情感分析（簡化版）
    let sentiment = 'neutral';
    const positiveWords = ['棒', '好', '讚', '愛', '開心', '快樂', '成功'];
    const negativeWords = ['壞', '差', '失望', '難過', '失敗', '問題'];
    
    const positiveCount = positiveWords.filter(word => caption.includes(word)).length;
    const negativeCount = negativeWords.filter(word => caption.includes(word)).length;
    
    if (positiveCount > negativeCount) sentiment = 'positive';
    if (negativeCount > positiveCount) sentiment = 'negative';
    
    analysisResults.push({
      ...data,
      engagement_rate: engagementRate,
      hashtags_count: hashtags.length,
      mentions_count: mentions.length,
      content_category: contentCategory,
      sentiment: sentiment,
      caption_length: caption.length,
      has_emoji: /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u.test(caption),
      analysis_timestamp: new Date().toISOString()
    });
  }
  
  // 排序：優先選擇高互動率且情感正面的內容
  analysisResults.sort((a, b) => {
    const scoreA = a.engagement_rate * (a.sentiment === 'positive' ? 1.5 : 1) * (a.hashtags_count * 0.1 + 1);
    const scoreB = b.engagement_rate * (b.sentiment === 'positive' ? 1.5 : 1) * (b.hashtags_count * 0.1 + 1);
    return scoreB - scoreA;
  });
  
  return analysisResults.slice(0, 5).map(result => ({ json: result }));
}

/**
 * 2. 智能文案改寫提示詞生成器
 * 根據內容類型生成更精確的AI提示詞
 */
function generateSmartPrompt(originalCaption, contentCategory, sentiment, targetAudience = 'general') {
  let basePrompt = "你是一位專業的社交媒體內容創作專家。";
  
  // 根據內容類型調整提示詞
  switch (contentCategory) {
    case 'tutorial':
      basePrompt += "專精於教學內容創作，";
      break;
    case 'review':
      basePrompt += "專精於產品評測和開箱內容，";
      break;
    case 'lifestyle':
      basePrompt += "專精於生活風格內容創作，";
      break;
    case 'food':
      basePrompt += "專精於美食內容創作，";
      break;
    default:
      basePrompt += "具有豐富的內容創作經驗，";
  }
  
  // 根據情感調整
  if (sentiment === 'positive') {
    basePrompt += "善於創造正能量和激勵性的內容。";
  } else if (sentiment === 'negative') {
    basePrompt += "善於將負面情緒轉化為建設性的內容。";
  } else {
    basePrompt += "善於創造引人入勝的內容。";
  }
  
  // 根據目標受眾調整
  let audienceInstruction = "";
  switch (targetAudience) {
    case 'young':
      audienceInstruction = "使用年輕人喜愛的表達方式，加入流行元素和網路用語。";
      break;
    case 'professional':
      audienceInstruction = "使用專業但不失親和力的語調，適合職場人士。";
      break;
    case 'family':
      audienceInstruction = "使用溫馨親切的語調，適合家庭觀眾。";
      break;
    default:
      audienceInstruction = "使用通俗易懂且有吸引力的語言。";
  }
  
  const fullPrompt = `${basePrompt}

請改寫以下Instagram內容，要求：
1. 保持核心訊息和情感色彩不變
2. ${audienceInstruction}
3. 提升內容的吸引力和互動性
4. 保持適當的長度（80-120%原文長度）
5. 保留重要的標籤和提及，但可以調整位置
6. 確保語言自然流暢，避免生硬的翻譯感

原始內容：
${originalCaption}

請直接提供改寫後的內容，不需要額外說明：`;

  return fullPrompt;
}

/**
 * 3. 多語言文案處理
 * 支援多語言內容的識別和處理
 */
function multiLanguageProcessor() {
  const items = $input.all();
  const processedItems = [];
  
  for (const item of items) {
    const caption = item.json.caption || '';
    
    // 簡單的語言檢測
    let detectedLanguage = 'zh-TW'; // 預設繁體中文
    
    if (/[\u4e00-\u9fff]/.test(caption)) {
      // 包含中文字符
      if (caption.includes('的') && caption.includes('了')) {
        detectedLanguage = 'zh-CN'; // 簡體中文
      } else {
        detectedLanguage = 'zh-TW'; // 繁體中文
      }
    } else if (/[a-zA-Z]/.test(caption)) {
      detectedLanguage = 'en'; // 英文
    } else if (/[\u3040-\u309f\u30a0-\u30ff]/.test(caption)) {
      detectedLanguage = 'ja'; // 日文
    } else if (/[\uac00-\ud7af]/.test(caption)) {
      detectedLanguage = 'ko'; // 韓文
    }
    
    processedItems.push({
      ...item.json,
      detected_language: detectedLanguage,
      requires_translation: detectedLanguage !== 'zh-TW',
      processing_note: `檢測語言: ${detectedLanguage}`
    });
  }
  
  return processedItems.map(item => ({ json: item }));
}

/**
 * 4. 影片品質評估
 * 評估生成內容的品質
 */
function videoQualityAssessment(originalText, rewrittenText, videoMetadata) {
  const assessment = {
    similarity_score: 0,
    readability_score: 0,
    engagement_potential: 0,
    overall_quality: 0,
    suggestions: []
  };
  
  // 相似度評估（簡化版）
  const originalWords = originalText.toLowerCase().split(/\s+/);
  const rewrittenWords = rewrittenText.toLowerCase().split(/\s+/);
  const commonWords = originalWords.filter(word => rewrittenWords.includes(word));
  assessment.similarity_score = (commonWords.length / Math.max(originalWords.length, rewrittenWords.length)) * 100;
  
  // 可讀性評估
  const avgWordLength = rewrittenText.split(/\s+/).reduce((sum, word) => sum + word.length, 0) / rewrittenWords.length;
  const sentenceCount = rewrittenText.split(/[。！？.!?]/).length;
  assessment.readability_score = Math.max(0, 100 - (avgWordLength * 5) - (sentenceCount * 2));
  
  // 互動潛力評估
  const hasHashtags = /#\w+/.test(rewrittenText);
  const hasEmojis = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]/u.test(rewrittenText);
  const hasCallToAction = /請|分享|留言|按讚|關注/.test(rewrittenText);
  assessment.engagement_potential = (hasHashtags ? 30 : 0) + (hasEmojis ? 25 : 0) + (hasCallToAction ? 45 : 0);
  
  // 整體品質評分
  assessment.overall_quality = (assessment.similarity_score * 0.3 + assessment.readability_score * 0.3 + assessment.engagement_potential * 0.4);
  
  // 建議生成
  if (assessment.similarity_score < 30) {
    assessment.suggestions.push("改寫內容與原文差異過大，建議保持更多原意");
  }
  if (assessment.readability_score < 60) {
    assessment.suggestions.push("文字複雜度較高，建議使用更簡單的表達方式");
  }
  if (assessment.engagement_potential < 50) {
    assessment.suggestions.push("建議增加更多互動元素，如標籤、表情符號或行動呼籲");
  }
  
  return assessment;
}

/**
 * 5. 錯誤處理和重試機制
 * 處理API調用失敗的情況
 */
function apiErrorHandler(error, apiName, retryCount = 0, maxRetries = 3) {
  const errorInfo = {
    api_name: apiName,
    error_time: new Date().toISOString(),
    error_message: error.message || 'Unknown error',
    retry_count: retryCount,
    max_retries: maxRetries,
    should_retry: retryCount < maxRetries,
    next_retry_delay: Math.pow(2, retryCount) * 1000 // 指數退避
  };
  
  // 根據錯誤類型決定是否重試
  if (error.message.includes('rate limit')) {
    errorInfo.next_retry_delay = 60000; // 速率限制錯誤等待1分鐘
    errorInfo.error_type = 'rate_limit';
  } else if (error.message.includes('timeout')) {
    errorInfo.error_type = 'timeout';
  } else if (error.message.includes('authentication')) {
    errorInfo.should_retry = false; // 認證錯誤不重試
    errorInfo.error_type = 'auth_error';
  } else {
    errorInfo.error_type = 'general_error';
  }
  
  // 記錄錯誤日誌
  console.error(`API Error [${apiName}]:`, errorInfo);
  
  return errorInfo;
}

/**
 * 6. 批量處理優化器
 * 優化大量數據的處理效率
 */
function batchProcessor(items, batchSize = 5, processingFunction) {
  const batches = [];
  const results = [];
  
  // 將項目分組處理
  for (let i = 0; i < items.length; i += batchSize) {
    batches.push(items.slice(i, i + batchSize));
  }
  
  // 處理每個批次
  for (const batch of batches) {
    try {
      const batchResults = processingFunction(batch);
      results.push(...batchResults);
      
      // 批次間增加延遲避免API限制
      if (batches.indexOf(batch) < batches.length - 1) {
        // 在實際應用中這裡需要實現延遲機制
        console.log(`處理批次 ${batches.indexOf(batch) + 1}/${batches.length} 完成`);
      }
    } catch (error) {
      console.error(`批次 ${batches.indexOf(batch) + 1} 處理失敗:`, error);
      // 記錄失敗的批次以便後續重試
      results.push({
        batch_index: batches.indexOf(batch),
        error: error.message,
        status: 'failed'
      });
    }
  }
  
  return results;
}

/**
 * 7. 內容審核過濾器
 * 過濾不適當的內容
 */
function contentModerationFilter(text) {
  const moderationResult = {
    is_safe: true,
    issues: [],
    severity: 'low',
    filtered_text: text
  };
  
  // 敏感詞檢測（示例）
  const sensitiveWords = ['不當詞彙1', '不當詞彙2']; // 實際應用中需要完整的敏感詞庫
  const foundSensitiveWords = sensitiveWords.filter(word => text.includes(word));
  
  if (foundSensitiveWords.length > 0) {
    moderationResult.is_safe = false;
    moderationResult.issues.push('包含敏感詞彙');
    moderationResult.severity = 'high';
    
    // 替換敏感詞
    let filteredText = text;
    foundSensitiveWords.forEach(word => {
      filteredText = filteredText.replace(new RegExp(word, 'g'), '*'.repeat(word.length));
    });
    moderationResult.filtered_text = filteredText;
  }
  
  // 檢查垃圾內容指標
  const spamIndicators = [
    text.length < 10, // 內容過短
    /(.)\1{4,}/.test(text), // 重複字符
    (text.match(/#/g) || []).length > 10, // 過多標籤
    /立即|現在|快速|賺錢|免費/.test(text) // 常見垃圾詞彙
  ];
  
  const spamScore = spamIndicators.filter(Boolean).length;
  if (spamScore >= 2) {
    moderationResult.issues.push('疑似垃圾內容');
    moderationResult.severity = moderationResult.severity === 'high' ? 'high' : 'medium';
  }
  
  return moderationResult;
}

// 導出所有函數供n8n工作流使用
module.exports = {
  advancedVideoAnalysis,
  generateSmartPrompt,
  multiLanguageProcessor,
  videoQualityAssessment,
  apiErrorHandler,
  batchProcessor,
  contentModerationFilter
};

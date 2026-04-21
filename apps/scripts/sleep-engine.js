class SleepEngine {
  constructor(options = {}) {
    this.memoryStore = options.memoryStore || null;
    this.classifier = options.classifier || null;
    this.standardizer = options.standardizer || null;
    this.embeddingEngine = options.embeddingEngine || null;
    this.chatMemoryIntegration = options.chatMemoryIntegration || null;

    this.config = {
      idleThreshold: options.idleThreshold || 300000,
      autoInterval: options.autoInterval || 3600000,
      batchSize: options.batchSize || 20,
      similarityThreshold: options.similarityThreshold || 0.75,
      patternThreshold: options.patternThreshold || 3,
      decayThreshold: options.decayThreshold || 0.3,
      socialMemoryLimit: options.socialMemoryLimit || 500,
      chatMemoryLimit: options.chatMemoryLimit || 1000
    };

    this.isRunning = false;
    this.lastSleepTime = null;
    this.sleepCount = 0;
    this.pendingQueue = [];
  }

  async sleep(trigger = 'auto') {
    if (this.isRunning) {
      console.log('[SleepEngine] 休眠正在進行中，跳過');
      return { skipped: true, reason: 'already_running' };
    }

    if (!this.memoryStore) {
      console.warn('[SleepEngine] MemoryStore 未設置');
      return { skipped: true, reason: 'no_store' };
    }

    this.isRunning = true;
    console.log(`[SleepEngine] 進入休眠模式，觸發原因: ${trigger}`);

    const report = {
      trigger,
      startTime: new Date().toISOString(),
      phases: {}
    };

    try {
      report.phases.recall = await this.recall();
      report.phases.classify = await this.classify();
      report.phases.consolidate = await this.consolidate();
      report.phases.crystallize = await this.crystallize();
      report.phases.decay = await this.decay();
      report.phases.socialMemories = await this.processSocialMemories();
      report.phases.chatMemories = await this.processChatMemories();

      report.endTime = new Date().toISOString();
      report.duration = Date.parse(report.endTime) - Date.parse(report.startTime);
      report.success = true;

      this.lastSleepTime = report.endTime;
      this.sleepCount++;

      this._markAwakeningNeeded();

      console.log(`[SleepEngine] 休眠完成，耗時 ${report.duration}ms`);
      return report;
    } catch (error) {
      console.error('[SleepEngine] 休眠過程出錯:', error);
      report.error = error.message;
      report.success = false;
      return report;
    } finally {
      this.isRunning = false;
    }
  }

  async recall() {
    const memories = await this.memoryStore.query({
      limit: this.config.batchSize,
      orderBy: 'created',
      order: 'desc'
    });

    const unconsolidated = memories.filter(m => !m.metadata?.consolidated);

    const associations = await this._buildAssociations(memories);

    console.log(`[SleepEngine] Phase 1 - Recall: ${memories.length} 條記憶, ${associations.length} 個關聯`);

    return {
      memoriesProcessed: memories.length,
      unconsolidated: unconsolidated.length,
      associationsFound: associations.length,
      associations: associations.slice(0, 10)
    };
  }

  async classify() {
    const allMemories = await this.memoryStore.getAll();
    const unclassified = allMemories.filter(m => !m.region?.primary);

    if (unclassified.length === 0) {
      console.log('[SleepEngine] Phase 2 - Classify: 無需分類的記憶');
      return { classified: 0, skipped: true };
    }

    let classified = 0;
    let failed = 0;

    for (const memory of unclassified.slice(0, this.config.batchSize)) {
      try {
        if (!this.classifier) {
          continue;
        }

        const result = await this.classifier.classify(memory.content, { skipLLM: true });

        await this.memoryStore.update(memory.id, {
          region: {
            primary: result.primary,
            secondary: result.secondary || [],
            confidence: result.confidence || 0.5,
            distribution: result.distribution || {}
          }
        });

        classified++;
      } catch (e) {
        console.warn(`[SleepEngine] 分類失敗: ${memory.id}`, e);
        failed++;
      }
    }

    console.log(`[SleepEngine] Phase 2 - Classify: ${classified} 成功, ${failed} 失敗`);

    return { classified, failed, total: unclassified.length };
  }

  async consolidate() {
    const memories = await this.memoryStore.getAll({ limit: 50 });

    if (memories.length < 2) {
      console.log('[SleepEngine] Phase 3 - Consolidate: 記憶數量不足');
      return { merged: 0, groupsFound: 0 };
    }

    const groups = await this._findSimilarGroups(memories);

    let merged = 0;
    let failed = 0;

    for (const group of groups) {
      if (group.length >= 2) {
        try {
          await this._mergeMemories(group);
          merged++;
        } catch (e) {
          console.warn('[SleepEngine] 合併失敗:', e);
          failed++;
        }
      }
    }

    console.log(`[SleepEngine] Phase 3 - Consolidate: ${groups.length} 組, ${merged} 合併成功`);

    return { groupsFound: groups.length, merged, failed };
  }

  async crystallize() {
    const memories = await this.memoryStore.getAll();

    const patterns = await this._detectPatterns(memories);

    let crystallized = 0;

    for (const pattern of patterns) {
      if (pattern.occurrences >= this.config.patternThreshold) {
        try {
          await this._createCrystallizedMemory(pattern);
          crystallized++;
        } catch (e) {
          console.warn('[SleepEngine] 結晶化失敗:', e);
        }
      }
    }

    const unconsolidated = memories.filter(m => !m.metadata?.consolidated);
    let markedConsolidated = 0;

    for (const memory of unconsolidated.slice(0, this.config.batchSize)) {
      try {
        await this.memoryStore.update(memory.id, {
          metadata: {
            consolidated: true,
            consolidatedAt: new Date().toISOString()
          }
        });
        markedConsolidated++;
      } catch (e) {
        console.warn(`[SleepEngine] 標記鞏固失敗: ${memory.id}`, e);
      }
    }

    console.log(`[SleepEngine] Phase 4 - Crystallize: ${patterns.length} 模式, ${crystallized} 結晶化, ${markedConsolidated} 鞏固`);

    return {
      patternsDetected: patterns.length,
      crystallized,
      markedConsolidated
    };
  }

  async decay() {
    const memories = await this.memoryStore.getAll();

    let archived = 0;
    let boosted = 0;

    for (const memory of memories) {
      if (memory.metadata?.type === 'archived' || memory.metadata?.pinned) {
        continue;
      }

      const score = this._calculateDecayScore(memory);

      if (score < this.config.decayThreshold && memory.metadata?.type !== 'permanent') {
        try {
          await this.memoryStore.update(memory.id, {
            metadata: { type: 'archived' },
            score
          });
          archived++;
        } catch (e) {
          console.warn(`[SleepEngine] 歸檔失敗: ${memory.id}`, e);
        }
      } else if (score > 50 && memory.metadata?.importance >= 7) {
        boosted++;
      }
    }

    console.log(`[SleepEngine] Phase 5 - Decay: ${archived} 歸檔, ${boosted} 高價值`);

    return { archived, boosted, total: memories.length };
  }

  async processSocialMemories() {
    const result = {
      facebook: { processed: 0, vectorized: 0, stored: 0 },
      twitter: { processed: 0, vectorized: 0, stored: 0 },
      instagram: { processed: 0, vectorized: 0, stored: 0 }
    };

    const fbMemories = this._loadSocialMemories('sx_fb_post_memories');
    result.facebook.processed = fbMemories.length;
    
    const twMemories = this._loadSocialMemories('sx_twitter_tweet_memories');
    result.twitter.processed = twMemories.length;
    
    const igMemories = this._loadSocialMemories('sx_instagram_post_memories');
    result.instagram.processed = igMemories.length;

    const allSocialMemories = [
      ...fbMemories.map(m => ({ ...m, platform: 'facebook' })),
      ...twMemories.map(m => ({ ...m, platform: 'twitter' })),
      ...igMemories.map(m => ({ ...m, platform: 'instagram' }))
    ];

    if (allSocialMemories.length === 0) {
      console.log('[SleepEngine] Phase 6 - SocialMemories: 無社交媒體記憶需處理');
      return result;
    }

    const alreadyVectorized = await this._getVectorizedIds();
    const unvectorized = allSocialMemories.filter(m => !alreadyVectorized.has(m.id));

    if (unvectorized.length === 0) {
      console.log('[SleepEngine] Phase 6 - SocialMemories: 所有記憶已向量化');
      return result;
    }

    console.log(`[SleepEngine] Phase 6 - SocialMemories: ${unvectorized.length} 條待向量化`);

    for (const memory of unvectorized) {
      try {
        const content = this._buildMemoryText(memory);
        let embedding = null;

        if (this.embeddingEngine && this.embeddingEngine.isInitialized) {
          try {
            embedding = await this.embeddingEngine.embed(content);
          } catch (e) {
            console.warn('[SleepEngine] 向量化失敗，使用哈希降維:', e);
            embedding = this._simpleHashEmbedding(content);
          }
        } else {
          embedding = this._simpleHashEmbedding(content);
        }

        await this.memoryStore.create({
          content,
          embedding,
          emotion: { valence: 0.5, arousal: 0.3 },
          tags: ['social_memory', memory.platform, memory.author || memory.user || 'unknown'],
          domain: [memory.platform, 'social_media'],
          metadata: {
            type: 'permanent',
            importance: 6,
            source: `${memory.platform}_memory`,
            socialMemoryId: memory.id,
            platform: memory.platform,
            originalDate: memory.date || '',
            consolidated: true,
            vectorizedAt: new Date().toISOString()
          }
        });

        if (memory.platform === 'facebook') result.facebook.vectorized++;
        if (memory.platform === 'twitter') result.twitter.vectorized++;
        if (memory.platform === 'instagram') result.instagram.vectorized++;
      } catch (e) {
        console.warn(`[SleepEngine] 社交記憶向量化失敗: ${memory.id}`, e);
      }
    }

    await this._syncToCloud(allSocialMemories);

    result.facebook.stored = fbMemories.length;
    result.twitter.stored = twMemories.length;
    result.instagram.stored = igMemories.length;

    console.log(`[SleepEngine] Phase 6 - SocialMemories: FB=${result.facebook.vectorized}, TW=${result.twitter.vectorized}, IG=${result.instagram.vectorized} 已向量化`);

    return result;
  }

  async processChatMemories() {
    const result = {
      loaded: 0,
      vectorized: 0,
      classified: 0,
      pruned: 0,
      summarized: 0
    };

    if (!this.chatMemoryIntegration) {
      if (typeof ChatMemoryIntegration !== 'undefined') {
        this.chatMemoryIntegration = new ChatMemoryIntegration({
          memoryStore: this.memoryStore,
          embeddingEngine: this.embeddingEngine,
          classifier: this.classifier
        });
        await this.chatMemoryIntegration.initialize();
      } else {
        console.log('[SleepEngine] Phase 7 - ChatMemories: ChatMemoryIntegration 未初始化');
        return result;
      }
    }

    const chatSessions = this._loadChatSessions();
    result.loaded = chatSessions.length;

    console.log(`[SleepEngine] Phase 7 - ChatMemories: ${chatSessions.length} 個聊天會話`);

    const allChatMemories = [];
    for (const session of chatSessions) {
      if (!session.history || session.history.length === 0) continue;

      for (const message of session.history) {
        const content = this._extractChatText(message.content);
        if (content.length < 10) continue;

        allChatMemories.push({
          id: `chat_${session.id}_${message.id || Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          content: this._buildChatMemoryText(message, session),
          rawContent: content,
          role: message.role,
          sessionId: session.id,
          sessionTitle: session.title,
          timestamp: message.timestamp || session.createdAt || new Date().toISOString()
        });
      }
    }

    if (allChatMemories.length === 0) {
      console.log('[SleepEngine] Phase 7 - ChatMemories: 無聊天記憶需處理');
      return result;
    }

    const alreadyVectorized = await this._getChatVectorizedIds();
    const toVectorize = allChatMemories.filter(m => !alreadyVectorized.has(m.id));

    console.log(`[SleepEngine] Phase 7 - ChatMemories: ${toVectorize.length} 條待向量化`);

    for (const memory of toVectorize.slice(0, this.config.batchSize * 2)) {
      try {
        let embedding = null;

        if (this.embeddingEngine && this.embeddingEngine.isInitialized) {
          try {
            embedding = await this.embeddingEngine.embed(memory.content);
          } catch (e) {
            console.warn('[SleepEngine] 聊天記憶向量化失敗，使用哈希降維:', e);
            embedding = this._simpleHashEmbedding(memory.content);
          }
        } else {
          embedding = this._simpleHashEmbedding(memory.content);
        }

        const emotion = this._analyzeChatEmotion(memory.rawContent);
        const importance = this._calculateChatImportance(memory.rawContent);
        const tags = this._extractChatTags(memory.rawContent, memory.role);

        await this.memoryStore.create({
          content: memory.content,
          embedding,
          emotion,
          tags: ['chat_memory', memory.role, ...tags],
          domain: ['chat', memory.sessionId],
          metadata: {
            type: 'chat_memory',
            importance,
            source: 'chat',
            sessionId: memory.sessionId,
            sessionTitle: memory.sessionTitle,
            role: memory.role,
            originalTimestamp: memory.timestamp,
            vectorizedAt: new Date().toISOString(),
            consolidated: false
          }
        });

        result.vectorized++;
      } catch (e) {
        console.warn(`[SleepEngine] 聊天記憶處理失敗: ${memory.id}`, e);
      }
    }

    if (this.classifier) {
      result.classified = await this._classifyChatMemories();
    }

    result.pruned = await this._pruneOldChatMemories();

    result.summarized = await this._createChatSummaries(chatSessions);

    console.log(`[SleepEngine] Phase 7 - ChatMemories: ${result.vectorized} 向量化, ${result.classified} 分類, ${result.pruned} 清理`);

    return result;
  }

  _loadChatSessions() {
    try {
      const raw = localStorage.getItem('sx_chat_sessions');
      if (!raw) return [];
      const sessions = JSON.parse(raw);
      return Array.isArray(sessions) ? sessions : [];
    } catch {
      return [];
    }
  }

  _extractChatText(content) {
    if (typeof content === 'string') {
      return content.replace(/<[^>]*>/g, '').trim();
    }
    return '';
  }

  _buildChatMemoryText(message, session) {
    const role = message.role === 'user' ? '用戶' : (session.title || 'AI');
    const content = this._extractChatText(message.content);
    const timestamp = message.timestamp || new Date().toISOString();

    return `[聊天記憶] ${role} 在 ${timestamp} 說：${content}`;
  }

  async _getChatVectorizedIds() {
    const vectorized = new Set();
    try {
      const allMemories = await this.memoryStore.getAll();
      for (const m of allMemories) {
        if (m.metadata?.type === 'chat_memory' && m.metadata?.sessionId) {
          vectorized.add(m.id);
        }
      }
    } catch (e) {
      console.warn('[SleepEngine] 獲取已向量化聊天ID失敗:', e);
    }
    return vectorized;
  }

  _analyzeChatEmotion(content) {
    const emotion = { valence: 0.5, arousal: 0.5 };

    const positiveWords = ['開心', '快樂', '喜歡', '愛', '高興', '幸福', '美好', '太好了', '哈哈'];
    const negativeWords = ['難過', '傷心', '生氣', '討厭', '憤怒', '害怕', '擔心', '焦慮'];
    const highArousalWords = ['興奮', '激動', '憤怒', '驚訝', '震驚', '太棒了'];

    const text = content.toLowerCase();

    let positiveCount = positiveWords.filter(w => text.includes(w)).length;
    let negativeCount = negativeWords.filter(w => text.includes(w)).length;

    if (positiveCount > negativeCount) {
      emotion.valence = Math.min(1, 0.5 + positiveCount * 0.1);
    } else if (negativeCount > positiveCount) {
      emotion.valence = Math.max(0, 0.5 - negativeCount * 0.1);
    }

    let highCount = highArousalWords.filter(w => text.includes(w)).length;
    if (highCount > 0) {
      emotion.arousal = Math.min(1, 0.5 + highCount * 0.1);
    }

    return emotion;
  }

  _calculateChatImportance(content) {
    let importance = 5;

    if (content.length > 200) importance += 1;
    if (content.length > 500) importance += 1;

    const importantKeywords = ['重要', '記住', '不要忘記', '答應', '約定', '承諾', '永遠', '愛'];
    for (const kw of importantKeywords) {
      if (content.includes(kw)) importance += 1;
    }

    return Math.min(10, Math.max(1, importance));
  }

  _extractChatTags(content, role) {
    const tags = [role === 'user' ? 'user_message' : 'ai_response'];

    const emotionKeywords = {
      '開心': ['開心', '快樂', '哈哈', '笑', '高興'],
      '難過': ['難過', '傷心', '哭', '哭哭'],
      '生氣': ['生氣', '憤怒', '氣死', '可惡'],
      '愛': ['愛', '喜歡', '想你', '愛你']
    };

    for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
      if (keywords.some(kw => content.includes(kw))) {
        tags.push(emotion);
      }
    }

    return tags;
  }

  async _classifyChatMemories() {
    if (!this.classifier || !this.memoryStore) return 0;

    const allMemories = await this.memoryStore.getAll();
    const unclassified = allMemories.filter(m =>
      m.metadata?.type === 'chat_memory' &&
      !m.region?.primary
    );

    let classified = 0;

    for (const memory of unclassified.slice(0, this.config.batchSize)) {
      try {
        const result = await this.classifier.classify(memory.content, { skipLLM: true });

        await this.memoryStore.update(memory.id, {
          region: {
            primary: result.primary,
            secondary: result.secondary || [],
            confidence: result.confidence || 0.5
          }
        });

        classified++;
      } catch (e) {
        console.warn(`[SleepEngine] 聊天記憶分類失敗: ${memory.id}`, e);
      }
    }

    return classified;
  }

  async _pruneOldChatMemories() {
    if (!this.memoryStore) return 0;

    const allMemories = await this.memoryStore.getAll();
    const chatMemories = allMemories.filter(m => m.metadata?.type === 'chat_memory');

    if (chatMemories.length <= this.config.chatMemoryLimit) return 0;

    const toPrune = chatMemories.length - this.config.chatMemoryLimit;
    const sorted = chatMemories.sort((a, b) => {
      const impA = a.metadata?.importance || 5;
      const impB = b.metadata?.importance || 5;
      if (impA !== impB) return impA - impB;
      return new Date(a.metadata?.created) - new Date(b.metadata?.created);
    });

    let pruned = 0;
    for (const memory of sorted.slice(0, toPrune)) {
      try {
        if ((memory.metadata?.importance || 5) < 6) {
          await this.memoryStore.delete(memory.id);
          pruned++;
        }
      } catch (e) {
        console.warn(`[SleepEngine] 刪除聊天記憶失敗: ${memory.id}`, e);
      }
    }

    return pruned;
  }

  async _createChatSummaries(sessions) {
    let summarized = 0;

    for (const session of sessions.slice(0, 5)) {
      if (!session.history || session.history.length < 10) continue;

      try {
        const summary = {
          sessionId: session.id,
          sessionTitle: session.title,
          totalMessages: session.history.length,
          userMessages: session.history.filter(m => m.role === 'user').length,
          aiMessages: session.history.filter(m => m.role === 'assistant').length,
          summarizedAt: new Date().toISOString()
        };

        const summaryContent = `[聊天摘要] 會話「${session.title}」共有 ${session.history.length} 則訊息（用戶 ${summary.userMessages} 則，AI ${summary.aiMessages} 則）`;

        const existingSummary = await this.memoryStore.query({
          type: 'chat_summary',
          sessionId: session.id
        });

        if (existingSummary.length === 0) {
          await this.memoryStore.create({
            content: summaryContent,
            tags: ['chat_summary', session.id],
            domain: ['chat', 'summary'],
            metadata: {
              type: 'chat_summary',
              importance: 7,
              source: 'sleep_summary',
              sessionId: session.id,
              sessionTitle: session.title,
              summaryData: summary,
              consolidated: true
            }
          });
          summarized++;
        }
      } catch (e) {
        console.warn(`[SleepEngine] 創建聊天摘要失敗: ${session.id}`, e);
      }
    }

    return summarized;
  }

  _loadSocialMemories(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _buildMemoryText(memory) {
    const platform = memory.platform || 'unknown';
    const author = memory.author || memory.user || '未知';
    const date = memory.date || '未知日期';
    const text = memory.text || memory.content || memory.caption || '';

    if (platform === 'facebook') {
      return `[臉書記憶] ${author}在${date}發了一篇貼文：${text}`;
    }
    if (platform === 'twitter') {
      return `[推特記憶] ${author}在${date}發了一則推文：${text}`;
    }
    if (platform === 'instagram') {
      return `[Instagram記憶] ${author}在${date}發了一則貼文：${text}`;
    }
    return `[${platform}記憶] ${author}在${date}：${text}`;
  }

  _simpleHashEmbedding(text, dimensions = 384) {
    const vector = new Array(dimensions).fill(0);
    const normalized = text.toLowerCase().trim();
    
    for (let i = 0; i < normalized.length; i++) {
      const charCode = normalized.charCodeAt(i);
      const pos = i % dimensions;
      vector[pos] += Math.sin(charCode * (i + 1) * 0.1) * 0.1;
    }

    let norm = 0;
    for (let i = 0; i < dimensions; i++) {
      norm += vector[i] * vector[i];
    }
    norm = Math.sqrt(norm);

    if (norm > 0) {
      for (let i = 0; i < dimensions; i++) {
        vector[i] /= norm;
      }
    }

    return vector;
  }

  async _getVectorizedIds() {
    const vectorized = new Set();
    try {
      const allMemories = await this.memoryStore.getAll();
      for (const m of allMemories) {
        if (m.metadata?.source?.endsWith('_memory') && m.metadata?.socialMemoryId) {
          vectorized.add(m.metadata.socialMemoryId);
        }
      }
    } catch (e) {
      console.warn('[SleepEngine] 獲取已向量化ID失敗:', e);
    }
    return vectorized;
  }

  async _syncToCloud(memories) {
    try {
      const githubToken = localStorage.getItem('sx_github_token');
      const githubRepo = localStorage.getItem('sx_github_repo');
      
      if (!githubToken || !githubRepo) {
        console.log('[SleepEngine] 未連接 GitHub，跳過雲端同步');
        return;
      }

      const payload = {
        syncedAt: new Date().toISOString(),
        count: memories.length,
        memories: memories.map(m => ({
          id: m.id,
          platform: m.platform,
          author: m.author || m.user,
          date: m.date,
          text: m.text || m.content || m.caption,
          timestamp: m.timestamp
        }))
      };

      const path = `data/social_memories_${new Date().toISOString().split('T')[0]}.json`;
      
      const response = await fetch(`https://api.github.com/repos/${githubRepo}/contents/${path}`, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${githubToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: `[sleep] 同步社交媒體記憶 ${payload.count} 條`,
          content: btoa(unescape(encodeURIComponent(JSON.stringify(payload, null, 2))))
        })
      });

      if (response.ok) {
        console.log(`[SleepEngine] 雲端同步成功: ${payload.count} 條記憶`);
      } else {
        console.warn('[SleepEngine] 雲端同步失敗:', response.status);
      }
    } catch (e) {
      console.warn('[SleepEngine] 雲端同步出錯:', e);
    }
  }

  async _buildAssociations(memories) {
    const associations = [];

    for (let i = 0; i < memories.length; i++) {
      for (let j = i + 1; j < memories.length; j++) {
        const memA = memories[i];
        const memB = memories[j];

        if (memA.embedding && memB.embedding && this.embeddingEngine) {
          const similarity = this._cosineSimilarity(memA.embedding, memB.embedding);

          if (similarity >= this.config.similarityThreshold) {
            associations.push({
              memoryA: memA.id,
              memoryB: memB.id,
              similarity,
              type: 'semantic'
            });
          }
        }

        if (memA.domain && memB.domain) {
          const commonDomains = memA.domain.filter(d => memB.domain.includes(d));
          if (commonDomains.length > 0) {
            associations.push({
              memoryA: memA.id,
              memoryB: memB.id,
              commonDomains,
              type: 'domain'
            });
          }
        }
      }
    }

    return associations;
  }

  async _findSimilarGroups(memories) {
    const groups = [];
    const processed = new Set();

    for (const memory of memories) {
      if (processed.has(memory.id)) continue;
      if (!memory.embedding) continue;

      const group = [memory];
      processed.add(memory.id);

      for (const other of memories) {
        if (processed.has(other.id)) continue;
        if (!other.embedding) continue;

        const similarity = this._cosineSimilarity(memory.embedding, other.embedding);

        if (similarity >= this.config.similarityThreshold) {
          group.push(other);
          processed.add(other.id);
        }
      }

      if (group.length >= 2) {
        groups.push(group);
      }
    }

    return groups;
  }

  async _mergeMemories(group) {
    if (group.length < 2) return;

    const sorted = group.sort((a, b) => {
      const impA = a.metadata?.importance || 5;
      const impB = b.metadata?.importance || 5;
      return impB - impA;
    });

    const primary = sorted[0];
    const others = sorted.slice(1);

    const mergedContent = [primary.content];
    const mergedTags = [...(primary.tags || [])];
    const mergedDomains = [...(primary.domain || [])];

    for (const other of others) {
      if (!primary.content.includes(other.content)) {
        mergedContent.push(other.content);
      }

      for (const tag of other.tags || []) {
        if (!mergedTags.includes(tag)) {
          mergedTags.push(tag);
        }
      }

      for (const domain of other.domain || []) {
        if (!mergedDomains.includes(domain)) {
          mergedDomains.push(domain);
        }
      }
    }

    const avgEmotion = {
      valence: group.reduce((sum, m) => sum + (m.emotion?.valence || 0.5), 0) / group.length,
      arousal: group.reduce((sum, m) => sum + (m.emotion?.arousal || 0.5), 0) / group.length
    };

    const maxImportance = Math.max(...group.map(m => m.metadata?.importance || 5));

    await this.memoryStore.update(primary.id, {
      content: mergedContent.join('\n---\n'),
      tags: mergedTags,
      domain: mergedDomains,
      emotion: avgEmotion,
      metadata: {
        importance: maxImportance,
        mergedFrom: others.map(m => m.id),
        mergedAt: new Date().toISOString()
      }
    });

    for (const other of others) {
      await this.memoryStore.update(other.id, {
        metadata: {
          type: 'merged',
          mergedInto: primary.id
        }
      });
    }

    console.log(`[SleepEngine] 合併 ${group.length} 條記憶到 ${primary.id}`);
  }

  async _detectPatterns(memories) {
    const patterns = [];
    const contentMap = new Map();

    for (const memory of memories) {
      if (memory.metadata?.type === 'archived' || memory.metadata?.type === 'merged') {
        continue;
      }

      const keywords = this._extractKeywords(memory.content);

      for (const keyword of keywords) {
        if (!contentMap.has(keyword)) {
          contentMap.set(keyword, []);
        }
        contentMap.get(keyword).push(memory);
      }
    }

    for (const [keyword, relatedMemories] of contentMap) {
      if (relatedMemories.length >= this.config.patternThreshold) {
        patterns.push({
          keyword,
          occurrences: relatedMemories.length,
          memories: relatedMemories,
          avgImportance: relatedMemories.reduce((sum, m) => sum + (m.metadata?.importance || 5), 0) / relatedMemories.length
        });
      }
    }

    patterns.sort((a, b) => b.occurrences - a.occurrences);

    return patterns.slice(0, 10);
  }

  _extractKeywords(content) {
    const stopWords = new Set(['的', '是', '在', '了', '和', '有', '我', '你', '他', '她', '它', '們', '這', '那', '就', '也', '都', '會', '能', '要', '可以', 'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'this', 'that', 'these', 'those']);

    const words = content.toLowerCase().match(/[\u4e00-\u9fa5]+|[a-z]+/g) || [];

    const keywords = [];
    const seen = new Set();

    for (const word of words) {
      if (word.length < 2) continue;
      if (stopWords.has(word)) continue;
      if (seen.has(word)) continue;

      seen.add(word);
      keywords.push(word);
    }

    return keywords.slice(0, 10);
  }

  async _createCrystallizedMemory(pattern) {
    const combinedContent = pattern.memories
      .map(m => m.content)
      .join('\n');

    const avgEmotion = {
      valence: pattern.memories.reduce((sum, m) => sum + (m.emotion?.valence || 0.5), 0) / pattern.memories.length,
      arousal: pattern.memories.reduce((sum, m) => sum + (m.emotion?.arousal || 0.5), 0) / pattern.memories.length
    };

    const crystallized = await this.memoryStore.create({
      content: `【結晶記憶】關於「${pattern.keyword}」的 ${pattern.occurrences} 次相關經歷：\n${combinedContent.slice(0, 500)}`,
      emotion: avgEmotion,
      tags: ['crystallized', pattern.keyword],
      domain: [...new Set(pattern.memories.flatMap(m => m.domain || []))],
      metadata: {
        type: 'permanent',
        importance: Math.min(10, Math.round(pattern.avgImportance + 2)),
        source: 'sleep_crystallization',
        crystallizedFrom: pattern.memories.map(m => m.id),
        crystallizedAt: new Date().toISOString(),
        consolidated: true
      }
    });

    console.log(`[SleepEngine] 創建結晶記憶: ${crystallized.id}`);
    return crystallized;
  }

  _calculateDecayScore(memory) {
    if (!memory || !memory.metadata) {
      return 0;
    }

    const now = Date.now();
    const lastActive = memory.metadata.lastActive
      ? new Date(memory.metadata.lastActive).getTime()
      : now;

    const daysSinceActive = (now - lastActive) / (1000 * 60 * 60 * 24);

    const importance = memory.metadata.importance || 5;
    const activationCount = memory.metadata.activationCount || 1;

    const timeWeight = Math.exp(-0.1 * daysSinceActive);

    const arousal = memory.emotion?.arousal || 0.5;
    const emotionWeight = 1.0 + arousal * 0.5;

    let score = importance *
      Math.pow(activationCount, 0.2) *
      Math.exp(-0.05 * daysSinceActive) *
      timeWeight *
      emotionWeight;

    if (memory.metadata.resolved) {
      score *= 0.1;
    }

    if (memory.metadata.type === 'feel') {
      score = Math.max(score, 30);
    }

    if (memory.metadata.type === 'permanent') {
      score = 100;
    }

    return score;
  }

  _cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) {
      return 0;
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  enqueue(memoryId) {
    if (!this.pendingQueue.includes(memoryId)) {
      this.pendingQueue.push(memoryId);
    }
  }

  _markAwakeningNeeded() {
    try {
      localStorage.setItem('sx_sleep_completed_at', new Date().toISOString());
      localStorage.setItem('sx_needs_awakening', 'true');
      localStorage.removeItem('sx_daily_awakening_state');
      console.log('[SleepEngine] 已標記需要喚醒');
    } catch (e) {
      console.warn('[SleepEngine] 標記喚醒狀態失敗:', e);
    }
  }

  getStats() {
    return {
      isRunning: this.isRunning,
      lastSleepTime: this.lastSleepTime,
      sleepCount: this.sleepCount,
      pendingQueueSize: this.pendingQueue.length,
      config: { ...this.config }
    };
  }

  setConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    console.log('[SleepEngine] 配置已更新');
  }
}

class SleepScheduler {
  constructor(sleepEngine) {
    this.engine = sleepEngine;
    this.lastActivity = Date.now();
    this.timers = [];
    this.isStarted = false;
    this.nightlySleepTime = { hour: 23, minute: 0 };
  }

  start() {
    if (this.isStarted) {
      console.log('[SleepScheduler] 已啟動，跳過');
      return;
    }

    this.isStarted = true;

    this.timers.push(
      setInterval(async () => {
        try {
          await this.engine.sleep('scheduled');
        } catch (e) {
          console.error('[SleepScheduler] 定時休眠失敗:', e);
        }
      }, this.engine.config.autoInterval)
    );

    this.timers.push(
      setInterval(() => {
        const idle = Date.now() - this.lastActivity;
        if (idle >= this.engine.config.idleThreshold) {
          this.engine.sleep('idle').catch(e => {
            console.error('[SleepScheduler] 閒置休眠失敗:', e);
          });
        }
      }, 60000)
    );

    this._setupNightlySleep();
    this._setupActivityListeners();

    console.log('[SleepScheduler] 調度器已啟動');
  }

  _setupNightlySleep() {
    const checkNightlySleep = () => {
      const now = new Date();
      const target = new Date();
      target.setHours(this.nightlySleepTime.hour, this.nightlySleepTime.minute, 0, 0);
      
      if (now >= target) {
        target.setDate(target.getDate() + 1);
      }
      
      const delay = target - now;
      
      if (this.nightlyTimer) {
        clearTimeout(this.nightlyTimer);
      }
      
      this.nightlyTimer = setTimeout(async () => {
        console.log('[SleepScheduler] 執行每晚睡眠...');
        try {
          const report = await this.engine.sleep('nightly');
          console.log('[SleepScheduler] 每晚睡眠完成:', report.phases?.socialMemories);
        } catch (e) {
          console.error('[SleepScheduler] 每晚睡眠失敗:', e);
        }
        this._setupNightlySleep();
      }, delay);
      
      console.log(`[SleepScheduler] 下次每晚睡眠將在 ${target.toLocaleString()} 執行`);
    };
    
    checkNightlySleep();
    
    this.timers.push(
      setInterval(checkNightlySleep, 60000)
    );
  }

  setNightlySleepTime(hour, minute) {
    this.nightlySleepTime = { hour, minute };
    this._setupNightlySleep();
    console.log(`[SleepScheduler] 每晚睡眠時間已設為 ${hour}:${minute.toString().padStart(2, '0')}`);
  }

  stop() {
    for (const timer of this.timers) {
      clearInterval(timer);
    }
    if (this.nightlyTimer) {
      clearTimeout(this.nightlyTimer);
    }
    this.timers = [];
    this.isStarted = false;
    console.log('[SleepScheduler] 調度器已停止');
  }

  _setupActivityListeners() {
    const updateActivity = () => {
      this.lastActivity = Date.now();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('mousemove', updateActivity, { passive: true });
      window.addEventListener('keydown', updateActivity, { passive: true });
      window.addEventListener('click', updateActivity, { passive: true });
      window.addEventListener('scroll', updateActivity, { passive: true });
    }
  }

  onConversationEnd() {
    setTimeout(() => {
      this.engine.sleep('conversation_end').catch(e => {
        console.error('[SleepScheduler] 對話結束休眠失敗:', e);
      });
    }, 5000);
  }

  async manualTrigger() {
    return await this.engine.sleep('manual');
  }

  updateActivity() {
    this.lastActivity = Date.now();
  }

  getStatus() {
    return {
      isStarted: this.isStarted,
      lastActivity: new Date(this.lastActivity).toISOString(),
      idleTime: Date.now() - this.lastActivity,
      engineStats: this.engine.getStats()
    };
  }
}

if (typeof window !== 'undefined') {
  window.SleepEngine = SleepEngine;
  window.SleepScheduler = SleepScheduler;
}

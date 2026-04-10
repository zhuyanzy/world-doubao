const { v4: uuidv4 } = require('uuid');

class MemoryTag {
  constructor(name, category, emotionalWeight = 0.5, context = {}) {
    this.id = uuidv4();
    this.name = name;
    this.category = category;
    this.emotionalWeight = emotionalWeight;
    this.context = context;
    this.occurrenceCount = 1;
    this.lastActivated = new Date();
    this.connections = new Set();
    this.weight = this._calculateWeight();
  }

  _calculateWeight() {
    const recencyFactor = 1;
    const frequencyFactor = Math.min(1, this.occurrenceCount / 10);
    return (this.emotionalWeight * 0.6 + frequencyFactor * 0.3 + recencyFactor * 0.1);
  }

  activate() {
    this.occurrenceCount++;
    this.lastActivated = new Date();
    this.weight = this._calculateWeight();
    return this;
  }

  connect(tagId) {
    this.connections.add(tagId);
    return this;
  }
}

class MemoryLibrary {
  constructor() {
    this.tags = new Map();
    this.categories = {
      emotional: new Set(),
      spatial: new Set(),
      temporal: new Set(),
      sensory: new Set(),
      conceptual: new Set(),
      personal: new Set()
    };
  }

  addTag(name, category, emotionalWeight = 0.5, context = {}) {
    const existingTag = this.findTagByName(name);
    if (existingTag) {
      existingTag.activate();
      return existingTag;
    }

    const tag = new MemoryTag(name, category, emotionalWeight, context);
    
    if (this.categories[category]) {
      this.categories[category].add(tag.id);
    }
    
    this.tags.set(tag.id, tag);
    return tag;
  }

  findTagByName(name) {
    for (const tag of this.tags.values()) {
      if (tag.name.toLowerCase() === name.toLowerCase()) {
        return tag;
      }
    }
    return null;
  }

  getTag(id) {
    return this.tags.get(id);
  }

  extractTagsFromText(text) {
    const extracted = [];
    const emotionalKeywords = {
      'happy': 'emotional', 'sad': 'emotional', 'peaceful': 'emotional',
      'anxious': 'emotional', 'excited': 'emotional', 'nostalgic': 'emotional',
      'fear': 'emotional', 'love': 'emotional', 'anger': 'emotional'
    };
    
    const spatialKeywords = {
      'forest': 'spatial', 'mountain': 'spatial', 'ocean': 'spatial',
      'city': 'spatial', 'house': 'spatial', 'room': 'spatial',
      'sky': 'spatial', 'cave': 'spatial', 'island': 'spatial'
    };
    
    const sensoryKeywords = {
      'warm': 'sensory', 'cold': 'sensory', 'bright': 'sensory',
      'dark': 'sensory', 'loud': 'sensory', 'silent': 'sensory',
      'sweet': 'sensory', 'fragrant': 'sensory'
    };

    const lowerText = text.toLowerCase();
    
    const keywordMap = { ...emotionalKeywords, ...spatialKeywords, ...sensoryKeywords };
    
    for (const [keyword, category] of Object.entries(keywordMap)) {
      if (lowerText.includes(keyword)) {
        const tag = this.addTag(keyword, category, 0.6);
        extracted.push({
          id: tag.id,
          name: tag.name,
          category: tag.category,
          weight: tag.weight
        });
      }
    }

    const words = text.split(/\s+/);
    words.forEach(word => {
      const cleanWord = word.replace(/[^a-zA-Z\u4e00-\u9fa5]/g, '');
      if (cleanWord.length > 3 && !Object.keys(keywordMap).includes(cleanWord.toLowerCase())) {
        const tag = this.addTag(cleanWord, 'conceptual', 0.3);
        extracted.push({
          id: tag.id,
          name: tag.name,
          category: tag.category,
          weight: tag.weight
        });
      }
    });

    return extracted;
  }

  getRelatedTags(tagId, limit = 5) {
    const tag = this.tags.get(tagId);
    if (!tag) return [];

    const related = [];
    for (const otherTag of this.tags.values()) {
      if (otherTag.id !== tagId && otherTag.category === tag.category) {
        const sharedConnections = [...tag.connections].filter(c => otherTag.connections.has(c)).length;
        const similarity = sharedConnections / Math.max(1, tag.connections.size, otherTag.connections.size);
        related.push({
          tag: otherTag,
          similarity
        });
      }
    }

    return related
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit)
      .map(r => ({
        id: r.tag.id,
        name: r.tag.name,
        category: r.tag.category,
        weight: r.tag.weight
      }));
  }

  getWeightedTagsForGeneration(limit = 10) {
    return [...this.tags.values()]
      .sort((a, b) => b.weight - a.weight)
      .slice(0, limit)
      .map(t => ({
        id: t.id,
        name: t.name,
        category: t.category,
        weight: t.weight
      }));
  }

  toJSON() {
    return {
      tagCount: this.tags.size,
      categories: Object.fromEntries(
        Object.entries(this.categories).map(([k, v]) => [k, v.size])
      ),
      topTags: this.getWeightedTagsForGeneration(20)
    };
  }
}

class UserFeedbackProcessor {
  constructor(memoryLibrary) {
    this.memoryLibrary = memoryLibrary;
    this.feedbackHistory = [];
  }

  processFeedback(seedId, feedback, generatedImage) {
    const { rating, comments, preferredTags, avoidedTags } = feedback;
    
    preferredTags.forEach(tagName => {
      const tag = this.memoryLibrary.addTag(tagName, 'personal', 0.8);
      tag.activate();
    });

    avoidedTags.forEach(tagName => {
      const tag = this.memoryLibrary.findTagByName(tagName);
      if (tag) {
        tag.emotionalWeight = Math.max(0, tag.emotionalWeight - 0.2);
        tag.weight = tag._calculateWeight();
      }
    });

    const extractedCommentTags = this.memoryLibrary.extractTagsFromText(comments || '');
    extractedCommentTags.forEach(t => {
      const tag = this.memoryLibrary.getTag(t.id);
      if (tag) {
        tag.emotionalWeight = (tag.emotionalWeight + rating) / 2;
        tag.weight = tag._calculateWeight();
      }
    });

    this.feedbackHistory.push({
      seedId,
      rating,
      comments,
      preferredTags,
      avoidedTags,
      timestamp: new Date()
    });

    return {
      success: true,
      extractedTags: extractedCommentTags
    };
  }

  getRecommendations(limit = 5) {
    const highRated = this.feedbackHistory
      .filter(f => f.rating >= 0.7)
      .slice(-20);

    const recommendedTags = new Set();
    highRated.forEach(f => {
      f.preferredTags.forEach(t => recommendedTags.add(t));
    });

    return [...recommendedTags].slice(0, limit);
  }

  getEvolutionInsights() {
    const recentFeedback = this.feedbackHistory.slice(-50);
    
    const avgRating = recentFeedback.length > 0
      ? recentFeedback.reduce((sum, f) => sum + f.rating, 0) / recentFeedback.length
      : 0.5;

    const improvement = recentFeedback.length >= 10
      ? recentFeedback.slice(-10).reduce((s, f) => s + f.rating, 0) / 10 -
        recentFeedback.slice(0, 10).reduce((s, f) => s + f.rating, 0) / 10
      : 0;

    return {
      averageRating: avgRating,
      improvementTrend: improvement,
      feedbackCount: this.feedbackHistory.length,
      recommendedTags: this.getRecommendations()
    };
  }
}

module.exports = { MemoryTag, MemoryLibrary, UserFeedbackProcessor };

const express = require('express');
const { shared } = require('./worldSeed');
const { UserFeedbackProcessor } = require('../core/MemoryTagSystem');

const router = express.Router();
const { memoryLibrary } = shared;
const feedbackProcessor = new UserFeedbackProcessor(memoryLibrary);

router.post('/extract', (req, res) => {
  try {
    const { text } = req.body;
    const tags = memoryLibrary.extractTagsFromText(text);

    res.json({
      success: true,
      tags
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/tags', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const tags = memoryLibrary.getWeightedTagsForGeneration(limit);

    res.json({
      success: true,
      tags,
      stats: memoryLibrary.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/tags/:id/related', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const related = memoryLibrary.getRelatedTags(req.params.id, limit);

    res.json({
      success: true,
      relatedTags: related
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/feedback', (req, res) => {
  try {
    const { seedId, feedback, generatedImage } = req.body;
    const result = feedbackProcessor.processFeedback(seedId, feedback, generatedImage);

    res.json({
      success: true,
      ...result,
      insights: feedbackProcessor.getEvolutionInsights()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/insights', (req, res) => {
  try {
    const insights = feedbackProcessor.getEvolutionInsights();

    res.json({
      success: true,
      insights
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

const express = require('express');
const { SeedGarden } = require('../core/WorldSeed');
const { MemoryLibrary } = require('../core/MemoryTagSystem');

const router = express.Router();
const seedGarden = new SeedGarden();
const memoryLibrary = new MemoryLibrary();

router.post('/create', (req, res) => {
  try {
    const { prompt, tags = [] } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const extractedTags = memoryLibrary.extractTagsFromText(prompt);
    const allTags = [...extractedTags, ...tags];

    const seed = seedGarden.createSeed(prompt, allTags);
    
    res.json({
      success: true,
      seed: seed.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const seed = seedGarden.getSeed(req.params.id);
    
    if (!seed) {
      return res.status(404).json({ error: 'Seed not found' });
    }

    res.json({
      success: true,
      seed: seed.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/evolve', (req, res) => {
  try {
    const { rating, preferredAspects, mutatedAspects } = req.body;
    const seed = seedGarden.evolveSeed(req.params.id, {
      rating,
      preferredAspects,
      mutatedAspects
    });

    if (!seed) {
      return res.status(404).json({ error: 'Seed not found' });
    }

    res.json({
      success: true,
      seed: seed.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/crossover', (req, res) => {
  try {
    const { seedId1, seedId2 } = req.body;
    const child = seedGarden.crossoverSeeds(seedId1, seedId2);

    if (!child) {
      return res.status(404).json({ error: 'One or both seeds not found' });
    }

    res.json({
      success: true,
      child: child.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/garden/fittest', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const fittest = seedGarden.selectFittest(limit);

    res.json({
      success: true,
      seeds: fittest.map(s => s.toJSON())
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/garden/evolve-generation', (req, res) => {
  try {
    const newGeneration = seedGarden.evolveGeneration();

    res.json({
      success: true,
      generation: newGeneration.map(s => s.toJSON())
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
module.exports.shared = { seedGarden, memoryLibrary };

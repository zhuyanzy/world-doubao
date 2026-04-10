const express = require('express');
const { shared } = require('./worldSeed');

const router = express.Router();
const { seedGarden, memoryLibrary } = shared;

router.post('/generate', async (req, res) => {
  try {
    const { seedId, width = 512, height = 512, steps = 50 } = req.body;
    
    const seed = seedGarden.getSeed(seedId);
    if (!seed) {
      return res.status(404).json({ error: 'Seed not found' });
    }

    const enhancedPrompt = seed.toPrompt();
    
    const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(enhancedPrompt)}&image_size=square_hd`;

    res.json({
      success: true,
      seedId: seedId,
      prompt: seed.prompt,
      enhancedPrompt: enhancedPrompt,
      geneticCode: seed.geneticCode,
      generation: seed.generation,
      fitnessScore: seed.fitnessScore,
      imageUrl: imageUrl,
      parameters: { width, height, steps }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/generate-random', async (req, res) => {
  try {
    const themes = [
      '梦境中的漂浮岛屿', '水晶洞穴深处的秘密', '古老森林中的精灵城市',
      '云海之上的天空神殿', '时间停滞的花园', '星光编织的海洋',
      '记忆碎片组成的城堡', '雾气弥漫的神秘山谷', '彩虹连接的平行世界',
      '月光下的寂静废墟', '生命之树的根系世界', '色彩流动的抽象维度'
    ];
    
    const randomTheme = themes[Math.floor(Math.random() * themes.length)];
    const topTags = memoryLibrary.getWeightedTagsForGeneration(5);
    
    const seed = seedGarden.createSeed(randomTheme, topTags);
    const enhancedPrompt = seed.toPrompt();
    
    const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(enhancedPrompt)}&image_size=square_hd`;

    res.json({
      success: true,
      seed: seed.toJSON(),
      imageUrl: imageUrl
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/variations', async (req, res) => {
  try {
    const { seedId, variationCount = 4 } = req.body;
    
    const baseSeed = seedGarden.getSeed(seedId);
    if (!baseSeed) {
      return res.status(404).json({ error: 'Seed not found' });
    }

    const variations = [];
    for (let i = 0; i < variationCount; i++) {
      const variationSeed = seedGarden.createSeed(
        baseSeed.prompt,
        baseSeed.memoryTags
      );
      variationSeed.geneticCode = { ...baseSeed.geneticCode };
      variationSeed.mutate(0.15 * (i + 1));
      variationSeed.generation = baseSeed.generation + 1;
      
      const enhancedPrompt = variationSeed.toPrompt();
      const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(enhancedPrompt)}&image_size=square_hd`;
      
      variations.push({
        seedId: variationSeed.id,
        variationNumber: i + 1,
        mutationRate: 0.15 * (i + 1),
        enhancedPrompt: enhancedPrompt,
        geneticCode: variationSeed.geneticCode,
        imageUrl: imageUrl
      });
    }

    res.json({
      success: true,
      baseSeedId: seedId,
      variations: variations
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/style-preview', (req, res) => {
  const styles = [
    { id: 'surrealism', name: '超现实主义', description: '达利风格的梦境场景' },
    { id: 'cyberpunk', name: '赛博朋克', description: '霓虹未来都市' },
    { id: 'fantasy', name: '奇幻', description: '中世纪魔法世界' },
    { id: 'ethereal', name: '空灵', description: '缥缈仙气的意境' },
    { id: 'minimalist', name: '极简', description: '简约几何构图' },
    { id: 'baroque', name: '巴洛克', description: '华丽繁复的装饰' }
  ];

  res.json({
    success: true,
    styles: styles
  });
});

module.exports = router;

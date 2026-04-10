const { v4: uuidv4 } = require('uuid');

class WorldSeed {
  constructor(prompt, memoryTags = []) {
    this.id = uuidv4();
    this.prompt = prompt;
    this.generation = 0;
    this.memoryTags = memoryTags;
    this.geneticCode = this._generateGeneticCode();
    this.feedbackHistory = [];
    this.evolutionPath = [this.id];
    this.createdAt = new Date();
    this.fitnessScore = 0.5;
    this.complexity = this._calculateComplexity();
  }

  _generateGeneticCode() {
    const code = {
      atmosphere: this._hashToRange(this.prompt + 'atmosphere', 0, 1),
      lighting: this._hashToRange(this.prompt + 'lighting', 0, 1),
      colorPalette: this._hashToRange(this.prompt + 'color', 0, 1),
      density: this._hashToRange(this.prompt + 'density', 0, 1),
      surrealism: this._hashToRange(this.prompt + 'surreal', 0, 1),
      natureElements: this._hashToRange(this.prompt + 'nature', 0, 1),
      architecture: this._hashToRange(this.prompt + 'arch', 0, 1),
      emotion: this._hashToRange(this.prompt + 'emotion', 0, 1)
    };
    
    this.memoryTags.forEach(tag => {
      const tagInfluence = tag.weight || 0.5;
      Object.keys(code).forEach(key => {
        code[key] = (code[key] + this._hashToRange(tag.name + key, 0, 1) * tagInfluence) / 2;
      });
    });
    
    return code;
  }

  _hashToRange(str, min, max) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return min + (Math.abs(hash) / 2147483647) * (max - min);
  }

  _calculateComplexity() {
    const baseComplexity = this.prompt.length / 100;
    const tagComplexity = this.memoryTags.length * 0.1;
    return Math.min(1, baseComplexity + tagComplexity);
  }

  evolve(feedback) {
    const { rating = 0.5, preferredAspects = [], mutatedAspects = [] } = feedback;
    
    this.feedbackHistory.push({
      generation: this.generation,
      rating,
      preferredAspects,
      mutatedAspects,
      timestamp: new Date()
    });

    this.fitnessScore = (this.fitnessScore * this.generation + rating) / (this.generation + 1);
    this.generation++;

    const mutationRate = (1 - rating) * 0.3;
    mutatedAspects.forEach(aspect => {
      if (this.geneticCode.hasOwnProperty(aspect)) {
        const mutation = (Math.random() - 0.5) * mutationRate * 2;
        this.geneticCode[aspect] = Math.max(0, Math.min(1, this.geneticCode[aspect] + mutation));
      }
    });

    preferredAspects.forEach(aspect => {
      if (this.geneticCode.hasOwnProperty(aspect)) {
        this.geneticCode[aspect] = (this.geneticCode[aspect] + 1) / 2;
      }
    });

    this.complexity = this._calculateComplexity();
    this.evolutionPath.push(uuidv4());
    
    return this;
  }

  crossover(otherSeed) {
    const childPrompt = `${this.prompt} | ${otherSeed.prompt}`;
    const combinedTags = [...this.memoryTags, ...otherSeed.memoryTags];
    
    const child = new WorldSeed(childPrompt, combinedTags);
    
    Object.keys(this.geneticCode).forEach(key => {
      child.geneticCode[key] = Math.random() > 0.5 
        ? this.geneticCode[key] 
        : otherSeed.geneticCode[key];
    });
    
    child.generation = Math.max(this.generation, otherSeed.generation) + 1;
    child.fitnessScore = (this.fitnessScore + otherSeed.fitnessScore) / 2;
    child.evolutionPath = [...this.evolutionPath, ...otherSeed.evolutionPath, child.id];
    
    return child;
  }

  mutate(mutationRate = 0.1) {
    Object.keys(this.geneticCode).forEach(key => {
      if (Math.random() < mutationRate) {
        const mutation = (Math.random() - 0.5) * 0.2;
        this.geneticCode[key] = Math.max(0, Math.min(1, this.geneticCode[key] + mutation));
      }
    });
    return this;
  }

  toPrompt() {
    const atmosphericTerms = ['ethereal misty', 'bright clear', 'dark stormy', 'dreamy foggy', 'crystal sharp'];
    const lightingTerms = ['golden hour', 'neon glow', 'moonlit', 'sunbeams through clouds', 'bioluminescent'];
    const colorTerms = ['vibrant saturated', 'pastel soft', 'monochrome elegant', 'psychedelic rainbow', 'earth tones'];
    const densityTerms = ['spacious open', 'layered deep', 'intricately detailed', 'minimal serene', 'crowded bustling'];
    const surrealTerms = ['photorealistic', 'surreal dreamlike', 'abstract geometric', 'melting clocks', 'impossible architecture'];
    const natureTerms = ['lush forest', 'vast ocean', 'mountain peaks', 'desert oasis', 'celestial sky'];
    const archTerms = ['ancient ruins', 'futuristic city', 'floating islands', 'crystal palace', 'organic growth'];
    const emotionTerms = ['peaceful serene', 'mysterious eerie', 'epic grand', 'intimate cozy', 'chaotic energetic'];

    const getTerm = (terms, value) => terms[Math.floor(value * terms.length) % terms.length];

    const enhancedPrompt = [
      this.prompt,
      getTerm(atmosphericTerms, this.geneticCode.atmosphere),
      getTerm(lightingTerms, this.geneticCode.lighting),
      getTerm(colorTerms, this.geneticCode.colorPalette),
      getTerm(densityTerms, this.geneticCode.density),
      getTerm(surrealTerms, this.geneticCode.surrealism),
      getTerm(natureTerms, this.geneticCode.natureElements),
      getTerm(archTerms, this.geneticCode.architecture),
      getTerm(emotionTerms, this.geneticCode.emotion),
      ...this.memoryTags.map(t => t.name)
    ].join(', ');

    return enhancedPrompt;
  }

  toJSON() {
    return {
      id: this.id,
      prompt: this.prompt,
      enhancedPrompt: this.toPrompt(),
      generation: this.generation,
      memoryTags: this.memoryTags,
      geneticCode: this.geneticCode,
      fitnessScore: this.fitnessScore,
      complexity: this.complexity,
      evolutionPath: this.evolutionPath,
      feedbackHistory: this.feedbackHistory,
      createdAt: this.createdAt
    };
  }
}

class SeedGarden {
  constructor() {
    this.seeds = new Map();
    this.population = [];
  }

  createSeed(prompt, memoryTags = []) {
    const seed = new WorldSeed(prompt, memoryTags);
    this.seeds.set(seed.id, seed);
    this.population.push(seed.id);
    return seed;
  }

  getSeed(id) {
    return this.seeds.get(id);
  }

  evolveSeed(id, feedback) {
    const seed = this.seeds.get(id);
    if (!seed) return null;
    return seed.evolve(feedback);
  }

  crossoverSeeds(id1, id2) {
    const seed1 = this.seeds.get(id1);
    const seed2 = this.seeds.get(id2);
    if (!seed1 || !seed2) return null;
    
    const child = seed1.crossover(seed2);
    this.seeds.set(child.id, child);
    this.population.push(child.id);
    return child;
  }

  selectFittest(limit = 10) {
    return this.population
      .map(id => this.seeds.get(id))
      .filter(Boolean)
      .sort((a, b) => b.fitnessScore - a.fitnessScore)
      .slice(0, limit);
  }

  evolveGeneration(feedbackFn) {
    const fittest = this.selectFittest(Math.floor(this.population.length / 2));
    
    while (fittest.length > 1) {
      const i = Math.floor(Math.random() * fittest.length);
      const j = Math.floor(Math.random() * fittest.length);
      if (i !== j) {
        const child = this.crossoverSeeds(fittest[i].id, fittest[j].id);
        if (child) {
          child.mutate(0.2);
        }
        break;
      }
    }
    
    return this.selectFittest(10);
  }
}

module.exports = { WorldSeed, SeedGarden };

import { MemoryStore } from '../memory/MemoryStore.js';

export class BinbinAgent {
  constructor(config) {
    this.name = config.name ?? 'binbin';
    this.instructions = config.instructions;
    this.model = config.model ?? 'claude-opus-4-6';
    this.tools = config.tools ?? [];
    this.memory = new MemoryStore(config.memoryLimit ?? 50);
    this.maxIterations = config.maxIterations ?? 10;
    this.temperature = config.temperature ?? 0.5;
    this.config = config;
  }

  decide(optionA, optionB, context = '') {
    // Binary decision between two options based on agent's instructions
    const prompt = `Given: "${context}"\nOption A: ${optionA}\nOption B: ${optionB}\nWhich is better? Respond with just "A" or "B" and one sentence why.`;
    this.memory.add({ role: 'user', content: prompt });
    return { optionA, optionB, context };
  }

  withTools(tools) {
    return new BinbinAgent({ ...this.config, tools: [...this.tools, ...tools] });
  }

  clone(overrides = {}) {
    return new BinbinAgent({ ...this.config, ...overrides });
  }
}

import { BinbinAgent, Runner } from 'binbin-agent';

const agent = new BinbinAgent({
  name: 'binbin',
  instructions: 'You are a direct, no-fluff assistant. Be concise.',
  model: 'claude-opus-4-6',
});

const result = await Runner.run(agent, 'What is the difference between TCP and UDP in one sentence?');
console.log(result.output);

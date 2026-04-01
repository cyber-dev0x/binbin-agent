#!/usr/bin/env node
import { BinbinAgent } from './agent/BinbinAgent.js';
import { Runner } from './agent/Runner.js';

const [,, ...args] = process.argv;
const input = args.join(' ');

if (!input) {
  console.log(`
  binbin-agent — lightweight autonomous AI agent

  Usage:
    binbin "your task here"

  Examples:
    binbin "Summarize what REST APIs are"
    binbin "Should I use Postgres or MongoDB for a simple blog?"
    binbin "Write a bash script that counts lines in all .js files"

  Env: ANTHROPIC_API_KEY
  `);
  process.exit(0);
}

const agent = new BinbinAgent({
  name: 'binbin',
  instructions: 'You are Binbin — a focused, no-fluff AI agent. Answer precisely. When making decisions, be clear and direct. Think in binary: yes/no, do/skip, A/B.',
  model: 'claude-opus-4-6',
});

console.log(`\n🤖 binbin thinking...\n`);

const result = await Runner.run(agent, input, {
  onStep: (step) => {
    if (step.type === 'tool_call') console.log(`  → ${step.content}`);
  },
});

console.log(result.output);
console.log(`\n  tokens: ${result.usage.inputTokens} in / ${result.usage.outputTokens} out\n`);

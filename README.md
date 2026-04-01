<div align="center">

```
  ___ _       ___ _
 | _ |_)_ _  | _ |_)_ _
 | _ \ | ' \ | _ \ | ' \
 |___/_|_||_||___/_|_||_|

  A G E N T
```

**Lightweight autonomous AI agent. Think binary, act fast.**

[![npm](https://img.shields.io/npm/v/binbin-agent?color=black&style=flat-square)](https://www.npmjs.com/package/binbin-agent)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg?style=flat-square)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/cyber-dev0x/binbin-agent/ci.yml?branch=main&style=flat-square)](https://github.com/cyber-dev0x/binbin-agent/actions)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-black?style=flat-square)](https://nodejs.org/)

</div>

---

Binbin is a minimal AI agent built for fast, focused task execution. No framework bloat — just an agent, a runner, tools, and a decision tree. Powered by Anthropic Claude.

The name comes from "binary" — Binbin agents think in yes/no, A/B, do/skip. Clear decisions, clean output.

## Install

```bash
npm install binbin-agent
# or globally
npm install -g binbin-agent
```

## CLI

```bash
export ANTHROPIC_API_KEY=sk-ant-...

binbin "Should I use Postgres or MongoDB for a simple blog?"
binbin "Write a bash one-liner that finds all TODO comments in .js files"
binbin "Summarize the CAP theorem in 3 bullet points"
```

## Quickstart

```js
import { BinbinAgent, Runner } from 'binbin-agent';

const agent = new BinbinAgent({
  name: 'binbin',
  instructions: 'You are a direct, no-fluff assistant.',
  model: 'claude-opus-4-6',
});

const result = await Runner.run(agent, 'What is the difference between TCP and UDP?');
console.log(result.output);
```

## Decision Trees

The killer feature. Build logic trees where each node is a yes/no question — the agent answers each one and the tree routes accordingly.

```js
import { BinbinAgent, Runner, DecisionTree } from 'binbin-agent';

const agent = new BinbinAgent({
  instructions: 'Answer YES or NO to each question. Be decisive.',
  model: 'claude-opus-4-6',
});

const tree = new DecisionTree()
  .node('start', 'Is the project expected to have more than 10,000 users?', {
    yes: 'scale',
    no: 'simple',
  })
  .node('scale', 'Does the team have DevOps experience?', {
    yes: 'k8s',
    no: 'managed',
  })
  .node('simple', 'Is there a tight budget constraint?', {
    yes: 'vps',
    no: 'paas',
  });

const path = await tree.evaluate(Runner, agent);
// [{ node: 'start', answer: 'yes' }, { node: 'scale', answer: 'no' }, ...]
```

## Tools

```js
import { BinbinAgent, Runner, HttpTool, ShellTool, Tool } from 'binbin-agent';

// Built-in tools
const agent = new BinbinAgent({
  instructions: 'You can fetch URLs and run safe shell commands.',
  model: 'claude-opus-4-6',
  tools: [HttpTool, ShellTool],
});

// Custom tool
const myTool = Tool.create({
  name: 'get_weather',
  description: 'Get weather for a city',
  inputSchema: {
    type: 'object',
    properties: { city: { type: 'string' } },
    required: ['city'],
  },
  execute: async ({ city }) => {
    const res = await fetch(`https://wttr.in/${city}?format=3`);
    return res.text();
  },
});

const result = await Runner.run(
  agent.withTools([myTool]),
  'What is the weather in Tokyo?',
  { onStep: (step) => console.log(step.content) }
);
```

## Memory

Agents maintain conversation memory across calls — sliding window, configurable size:

```js
const agent = new BinbinAgent({
  instructions: '...',
  model: 'claude-opus-4-6',
  memoryLimit: 100,
});

await Runner.run(agent, 'My name is Alex.');
const result = await Runner.run(agent, 'What is my name?');
// → "Your name is Alex."

agent.memory.clear(); // reset
agent.memory.size();  // number of stored messages
```

## API

### `BinbinAgent`

```js
new BinbinAgent({
  name?: string,           // default: 'binbin'
  instructions: string,
  model?: string,          // default: 'claude-opus-4-6'
  tools?: Tool[],
  memoryLimit?: number,    // default: 50
  maxIterations?: number,  // default: 10
  temperature?: number,    // default: 0.5
})

agent.withTools(tools: Tool[]): BinbinAgent
agent.clone(overrides?): BinbinAgent
agent.memory: MemoryStore
```

### `Runner`

```js
Runner.run(agent, input, options?) → Promise<{ output, steps, usage }>

options.onStep = (step) => void   // called on each tool call / result
```

### `DecisionTree`

```js
new DecisionTree()
  .node(id, question, { yes?, no?, action? })
  .evaluate(Runner, agent) → Promise<Array<{ node, question, answer }>>
```

### Built-in Tools

| Tool | Description |
|---|---|
| `HttpTool` | HTTP GET requests |
| `ShellTool` | Safe shell commands (`ls`, `echo`, `date`, `pwd`, `cat`, `wc`, `head`, `tail`) |

## Architecture

```
binbin-agent/
├── src/
│   ├── agent/
│   │   ├── BinbinAgent.js    # Agent config + memory wiring
│   │   ├── Runner.js         # Anthropic API loop with tool execution
│   │   └── DecisionTree.js   # Binary decision tree evaluator
│   ├── memory/
│   │   └── MemoryStore.js    # Sliding window message store
│   ├── tools/
│   │   ├── Tool.js           # Tool factory
│   │   ├── HttpTool.js       # HTTP GET tool
│   │   └── ShellTool.js      # Safe shell tool
│   ├── cli.js                # CLI entry point
│   └── index.js              # Public exports
└── examples/
    ├── basic.js
    └── decision.js
```

## Contributing

```bash
git clone https://github.com/cyber-dev0x/binbin-agent.git
cd binbin-agent
npm install
npm test
```

## License

MIT

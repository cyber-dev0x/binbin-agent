import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export class Runner {
  static async run(agent, input, options = {}) {
    const steps = [];
    agent.memory.add({ role: 'user', content: input });

    const messages = agent.memory.getHistory()
      .filter(m => m.role !== 'system')
      .map(m => ({ role: m.role, content: m.content }));

    const tools = agent.tools.map(t => ({
      name: t.name,
      description: t.description,
      input_schema: t.inputSchema,
    }));

    let finalOutput = '';
    let currentMessages = messages;
    let inputTokens = 0;
    let outputTokens = 0;

    for (let i = 0; i < agent.maxIterations; i++) {
      const res = await client.messages.create({
        model: agent.model,
        max_tokens: 4096,
        system: agent.instructions,
        temperature: agent.temperature,
        messages: currentMessages,
        ...(tools.length > 0 && { tools }),
      });

      inputTokens += res.usage.input_tokens;
      outputTokens += res.usage.output_tokens;

      if (res.stop_reason === 'end_turn') {
        const text = res.content.find(b => b.type === 'text');
        finalOutput = text?.text ?? '';
        steps.push({ type: 'response', content: finalOutput });
        break;
      }

      if (res.stop_reason === 'tool_use') {
        const toolResults = [];
        for (const block of res.content.filter(b => b.type === 'tool_use')) {
          const tool = agent.tools.find(t => t.name === block.name);
          const step = { type: 'tool_call', content: `→ ${block.name}`, toolCall: block };
          steps.push(step);
          options.onStep?.(step);

          let result;
          try { result = tool ? await tool.execute(block.input) : `Tool "${block.name}" not found`; }
          catch (e) { result = `Error: ${e.message}`; }

          steps.push({ type: 'tool_result', content: result });
          toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: result });
        }
        currentMessages = [...currentMessages, { role: 'assistant', content: res.content }, { role: 'user', content: toolResults }];
      }
    }

    agent.memory.add({ role: 'assistant', content: finalOutput });
    return { output: finalOutput, steps, usage: { inputTokens, outputTokens } };
  }
}

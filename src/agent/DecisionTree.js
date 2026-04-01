export class DecisionTree {
  constructor() {
    this.nodes = new Map();
    this.root = null;
  }

  node(id, question, options = {}) {
    this.nodes.set(id, { id, question, yes: options.yes ?? null, no: options.no ?? null, action: options.action ?? null });
    if (!this.root) this.root = id;
    return this;
  }

  async evaluate(agentRunner, agent) {
    let current = this.root;
    const path = [];

    while (current) {
      const node = this.nodes.get(current);
      if (!node) break;

      const result = await agentRunner.run(agent, `Answer YES or NO: ${node.question}`);
      const answer = result.output.trim().toUpperCase().startsWith('Y') ? 'yes' : 'no';

      path.push({ node: node.id, question: node.question, answer });

      if (node.action) await node.action(answer);
      current = node[answer];
    }

    return path;
  }
}

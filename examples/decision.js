import { BinbinAgent, Runner, DecisionTree } from 'binbin-agent';

const agent = new BinbinAgent({
  name: 'binbin-decider',
  instructions: 'You are a decision-making agent. Answer YES or NO to questions. Be decisive.',
  model: 'claude-opus-4-6',
});

const tree = new DecisionTree()
  .node('start', 'Is the project expected to have more than 10,000 users?', { yes: 'scale', no: 'simple' })
  .node('scale', 'Does the team have DevOps experience?', { yes: 'k8s', no: 'managed' })
  .node('simple', 'Is there a tight budget constraint?', { yes: 'vps', no: 'paas' })
  .node('k8s', 'Use Kubernetes on bare metal.', {})
  .node('managed', 'Use managed Kubernetes (EKS/GKE).', {})
  .node('vps', 'Use a single VPS (DigitalOcean/Hetzner).', {})
  .node('paas', 'Use a PaaS (Railway/Render/Fly.io).', {});

const path = await tree.evaluate(Runner, agent);
console.log('\nDecision path:');
path.forEach(p => console.log(`  [${p.answer.toUpperCase()}] ${p.question}`));

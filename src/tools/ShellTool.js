import { Tool } from './Tool.js';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

export const ShellTool = Tool.create({
  name: 'shell',
  description: 'Run a safe shell command and return stdout. Only whitelisted commands allowed.',
  inputSchema: {
    type: 'object',
    properties: {
      command: { type: 'string', description: 'Command to run (e.g. "ls", "date", "echo")' },
      args: { type: 'array', items: { type: 'string' }, description: 'Arguments' },
    },
    required: ['command'],
  },
  execute: async ({ command, args = [] }) => {
    const allowed = ['ls', 'echo', 'date', 'pwd', 'cat', 'wc', 'head', 'tail'];
    if (!allowed.includes(command)) return `Command "${command}" not allowed. Allowed: ${allowed.join(', ')}`;
    try {
      const { stdout, stderr } = await exec(command, args, { timeout: 5000 });
      return (stdout + stderr).trim() || '(no output)';
    } catch (e) { return `Error: ${e.message}`; }
  },
});

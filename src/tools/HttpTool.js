import { Tool } from './Tool.js';

export const HttpTool = Tool.create({
  name: 'http_request',
  description: 'Make HTTP GET requests to fetch data from URLs.',
  inputSchema: {
    type: 'object',
    properties: {
      url: { type: 'string', description: 'URL to fetch' },
      headers: { type: 'object', description: 'Optional headers' },
    },
    required: ['url'],
  },
  execute: async ({ url, headers = {} }) => {
    const res = await fetch(url, { headers });
    const text = await res.text();
    return text.slice(0, 4000);
  },
});

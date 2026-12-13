#!/usr/bin/env node
import { createMcpServer, SERVER_INFO } from '../src/server.mjs';

const args = process.argv.slice(2);
if (args.includes('--version') || args.includes('-v')) {
  process.stdout.write(`${SERVER_INFO.version}\n`);
  process.exit(0);
}
if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(
    [
      `${SERVER_INFO.name} v${SERVER_INFO.version}`,
      'Official MCP stdio server for Hedra Up (https://hedraup.com).',
      '',
      'Environment variables:',
      '  HEDRAUP_API_KEY       Required for authenticated tools (starts with hu_live_...)',
      '  HEDRAUP_API_BASE_URL  Optional override (default: https://api.hedraup.com/v1)',
      '',
      'Usage (Claude Desktop / Cursor / Antigravity):',
      '  npx -y @hedralab/mcp-server',
      '',
    ].join('\n'),
  );
  process.exit(0);
}

const server = createMcpServer();
server.connectStdio(process.stdin, process.stdout);

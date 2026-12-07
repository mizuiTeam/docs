import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { getConfig } from '@/lib/docs/config';
import { getLocales } from '@/lib/docs/locales';
import { search } from '@/lib/search/core';
import { getSearchRecords } from '@/lib/search/records';
import { getOrigin } from '@/lib/site';

/**
 * Servidor MCP da documentação (botão "Conectar ao VS Code"), como o /mcp do Mintlify.
 * Stateless: cada requisição cria um servidor; só leitura do conteúdo público.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_QUERY_LENGTH = 200;
const MAX_CONTENT_LENGTH = 1500;

function createServer() {
  const config = getConfig();
  const toolName = `Search${config.name.replace(/[^A-Za-z0-9]/g, '')}`;
  const server = new McpServer({ name: config.name, version: '1.0.0' });
  const locales = getLocales() as [string, ...string[]];

  server.registerTool(
    toolName,
    {
      title: `Search ${config.name}`,
      description: `Search across the ${config.name} knowledge base to find relevant information, how-to guides and answers about its products. Returns contextual content with titles and direct links to the documentation pages.`,
      inputSchema: {
        query: z.string().min(1).max(MAX_QUERY_LENGTH).describe('A query to search the content with.'),
        language: z
          .enum(locales)
          .optional()
          .describe(`Language of the pages to search (${locales.join(', ')}). Omit to search every language.`),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query, language }) => {
      const origin = getOrigin();
      const results = search(getSearchRecords(language), query, 10);
      if (!results.length) {
        return { content: [{ type: 'text', text: `No results found for "${query}".` }] };
      }
      return {
        content: results.map((result) => ({
          type: 'text' as const,
          text: [
            `Title: ${[result.pageTitle, result.heading].filter(Boolean).join(' › ')}`,
            `Link: ${origin}${result.href}`,
            `Content: ${result.content.slice(0, MAX_CONTENT_LENGTH)}`,
          ].join('\n'),
        })),
      };
    },
  );

  return server;
}

async function handle(request: Request) {
  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}

export { handle as POST, handle as GET, handle as DELETE };

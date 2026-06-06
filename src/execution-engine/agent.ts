import { query, type Options } from '@anthropic-ai/claude-agent-sdk';
import { config } from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const modulePath = fileURLToPath(import.meta.url);
const moduleDir = dirname(modulePath);

config({ path: resolve(moduleDir, '..', '..', '.env') });

export async function runSession(prompt: string, cwd?: string): Promise<string> {
  const anthropicApiKey = process.env.ANTHROPIC_API_KEY;

  if (!anthropicApiKey) {
    throw new Error('ANTHROPIC_API_KEY is required. Set it in .env or the environment.');
  }

  const options: Options = {
    cwd,
    permissionMode: 'acceptEdits',
    env: {
      ...process.env,
      ANTHROPIC_API_KEY: anthropicApiKey,
    },
  };

  let finalText = '';

  for await (const message of query({ prompt, options })) {
    if (message.type !== 'assistant') {
      continue;
    }

    for (const block of message.message.content) {
      if (block.type === 'text') {
        finalText += block.text;
      }
    }
  }

  return finalText;
}

if (process.argv[1] === modulePath) {
  runSession('List the files in this directory.')
    .then((result) => {
      console.log(result);
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
}

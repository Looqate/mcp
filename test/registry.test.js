// server.json is the listing on the official MCP registry. It should say what the live
// server's card says, so a version raised on looqate.app and not here (or here and not
// there) fails the daily check.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const listing = JSON.parse(readFileSync(new URL('../server.json', import.meta.url), 'utf8'));
const site = new URL(process.env.MCP_URL ?? 'https://looqate.app/mcp').origin;

test('server.json matches the live server card', async () => {
  const card = await (await fetch(`${site}/.well-known/mcp/server-card.json`)).json();
  assert.deepEqual(
    { name: listing.name, title: listing.title, version: listing.version, remotes: listing.remotes },
    { name: card.name, title: card.title, version: card.version, remotes: card.remotes },
  );
});

test('server.json keeps to the registry’s limits and never says a toilet works', () => {
  assert.ok(listing.description.length <= 100);
  assert.ok(listing.title.length <= 100);
  assert.doesNotMatch(JSON.stringify(listing), /working/i);
});

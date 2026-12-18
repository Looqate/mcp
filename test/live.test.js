// Calls the live server, as an MCP client would. Set MCP_URL to check another copy.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const url = new URL(process.env.MCP_URL ?? 'https://looqate.app/mcp');
const client = new Client({ name: 'looqate-mcp-checks', version: '1.0.0' });
const call = (name, args) => client.callTool({ name, arguments: args });

before(() => client.connect(new StreamableHTTPClientTransport(url)));
after(() => client.close());

test('says who it is', () => {
  assert.equal(client.getServerVersion().name, 'looqate');
});

test('has two tools, and both only read', async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ['get_toilet', 'search_toilets']);
  for (const tool of tools) {
    assert.equal(tool.annotations?.readOnlyHint, true, tool.name);
    assert.equal(tool.annotations?.destructiveHint, false, tool.name);
  }
});

test('search_toilets finds toilets near a place, nearest first', async () => {
  const result = await call('search_toilets', { place: 'Leeds station', limit: 5 });
  assert.notEqual(result.isError, true);
  const { toilets, license } = result.structuredContent;
  assert.ok(toilets.length > 0);
  assert.equal(license, 'ODbL-1.0');
  for (const toilet of toilets) assert.match(toilet.url, /^https:\/\/looqate\.app\/loos\/\d+-/);
  const distances = toilets.map((t) => t.distance_m);
  assert.deepEqual(distances, [...distances].sort((a, b) => a - b));
});

test('search_toilets finds toilets near a latitude and longitude', async () => {
  const result = await call('search_toilets', { near: { lat: 51.5308, lng: -0.1238 }, limit: 3 });
  assert.ok(result.structuredContent.toilets.length > 0);
});

test('search_toilets outside the UK and Ireland: no toilets and a message, not an error', async () => {
  const result = await call('search_toilets', { near: { lat: 48.8566, lng: 2.3522 } });
  assert.notEqual(result.isError, true);
  assert.deepEqual(result.structuredContent.toilets, []);
  assert.ok(result.structuredContent.message);
});

test('get_toilet reads one toilet from a search', async () => {
  const search = await call('search_toilets', { place: 'Leeds station', limit: 1 });
  const [first] = search.structuredContent.toilets;
  const result = await call('get_toilet', { id: first.id });
  assert.notEqual(result.isError, true);
  assert.equal(result.structuredContent.id, first.id);
  assert.equal(result.structuredContent.url, first.url);
});

test('get_toilet with an id that is not a toilet: a message, not an error', async () => {
  const result = await call('get_toilet', { id: 999999999 });
  assert.notEqual(result.isError, true);
  assert.match(result.structuredContent.message, /No toilet/);
});

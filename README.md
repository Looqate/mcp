# Looqate MCP server

[![Live](https://github.com/looqate/mcp/actions/workflows/check.yml/badge.svg)](https://github.com/looqate/mcp/actions/workflows/check.yml) [![mcptry](https://mcptry.com/badge/app.looqate/looqate)](https://mcptry.com/servers/app.looqate/looqate)

Find accessible and Changing Places toilets in the UK and Ireland from Claude, ChatGPT, VS Code, Cursor or any other AI assistant that supports MCP. It's [Looqate](https://looqate.app)'s own hosted server: read-only, free, with no account or sign-in.

```
https://looqate.app/mcp
```

It's listed on the [official MCP registry](https://registry.modelcontextprotocol.io/v0/servers?search=app.looqate/looqate) as `app.looqate/looqate`.

## Add it

**Claude** (claude.ai and the desktop app): Settings → Connectors → Add custom connector, and paste the address.

**Claude Code:**

```bash
claude mcp add --transport http looqate https://looqate.app/mcp
```

**VS Code** (`.vscode/mcp.json`):

```json
{ "servers": { "looqate": { "type": "http", "url": "https://looqate.app/mcp" } } }
```

**Cursor** (`~/.cursor/mcp.json`):

```json
{ "mcpServers": { "looqate": { "url": "https://looqate.app/mcp" } } }
```

**Apps that can only start a local server:** run it through [mcp-remote](https://www.npmjs.com/package/mcp-remote):

```json
{ "mcpServers": { "looqate": { "command": "npx", "args": ["-y", "mcp-remote", "https://looqate.app/mcp"] } } }
```

## Things to ask

- "Find an accessible toilet near Leeds station that's open now."
- "Is there a Changing Places toilet with a hoist near NW5 1RB?"
- "Which free toilets near me don't need a RADAR key?"
- "Have people reported problems with the toilets at Manchester Piccadilly?"

## Tools

Both tools only read. Neither can add, change or report anything.

### `search_toilets`

Toilets near a place, postcode, or latitude and longitude, nearest first. Each has its opening hours, how to get in (such as needing a RADAR key), equipment, cost and any problems people have reported.

| Input | |
|---|---|
| `place` | A place or postcode, with the town when it could be in more than one: `"Kings Cross, London"`, `"NW5 1RB"` |
| `near` | `{ "lat": …, "lng": … }` instead of `place` |
| `within_km` | `1`, `2`, `5`, `10` or `"any"`. Default 5, or any for a whole county or region |
| `limit` | How many, nearest first |
| `open` | Open now |
| `free` | Free to use |
| `public` | Open to the public |
| `baby` | Baby changing |
| `working` | Not reported closed or broken |

If a place name is in more than one town, it lists the matching places instead of toilets, so the assistant can ask which one.

### `get_toilet`

One toilet's details by its id from `search_toilets`, including any update from whoever runs it.

### What the answers mean

- A missing detail (`null`) means Looqate doesn't know, not that the answer is no.
- Reported problems are what visitors have said and nobody has cleared yet. Looqate doesn't check toilets itself.

## Privacy

The assistant sends Looqate only what it searches for: the place or spot, and any filters. Looqate doesn't store it. A place name goes to [Photon](https://photon.komoot.io) to find where it is; a spot never leaves Looqate. More in the [privacy policy](https://looqate.app/privacy).

## Licence

Results are under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/), like Looqate's [open data download](https://looqate.app/open-data): credit "Looqate, including data © OpenStreetMap contributors" if you publish them.

The server runs on looqate.app and its code isn't in this repo. This repo has the documentation and the [checks](test/live.test.js) that run against the live server every day, under the MIT licence.

## Registry listing

[`server.json`](server.json) is the listing on the official MCP registry. Other MCP directories copy from it. The daily check fails if it stops matching the live server's card (name, title, version and address).

To change it, raise `version` here to match the server on looqate.app (a published version can't change), then make a release tagged with that version, such as `v1.0.2`. The release publishes it to the registry.

## Problems

[Open an issue](https://github.com/looqate/mcp/issues), or use the contact details at [looqate.app](https://looqate.app).

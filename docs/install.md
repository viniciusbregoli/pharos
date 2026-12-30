# Add the Pharos MCP server to an agent

Pharos is a local MCP server that helps coding agents choose UI patterns, components and motion. It runs over stdio with [Bun](https://bun.sh/), needs no account or API key, and makes no network requests while running.

If you are an agent, follow the steps below on the user's machine. Ask before installing Bun, and change only the `pharos` entry in the client's configuration.

## 1. Find Bun

```sh
command -v bun || ls ~/.bun/bin/bun
```

If neither exists, ask the user before installing it with `curl -fsSL https://bun.sh/install | bash`. On Windows use `powershell -c "irm bun.sh/install.ps1 | iex"`.

## 2. Download the server

```sh
mkdir -p ~/.local/share/pharos-mcp
curl -fsSL https://pharos.viniciusbregoli.dev/pharos.mjs -o ~/.local/share/pharos-mcp/pharos.mjs
```

## 3. Register it

Use the instructions for the client you are running in. Replace `/path/to/bun` with the path from step 1 and `/path/to/pharos.mjs` with the absolute path of the downloaded file. Desktop apps often start without the shell's `PATH`, and `~` is not expanded in configuration files.

If a `pharos` server is already registered, update that entry instead of adding another.

### Claude Code

```sh
claude mcp add --scope user pharos -- /path/to/bun /path/to/pharos.mjs
```

### Codex

```sh
codex mcp add pharos -- /path/to/bun /path/to/pharos.mjs
```

### Gemini CLI

```sh
gemini mcp add --scope user pharos /path/to/bun /path/to/pharos.mjs
```

### OpenCode

```sh
opencode mcp add pharos --global -- /path/to/bun /path/to/pharos.mjs
```

### Cursor, VS Code, Claude Desktop and other clients

Merge this entry into the client's MCP configuration and keep any servers already there.

```json
{
  "mcpServers": {
    "pharos": {
      "command": "/path/to/bun",
      "args": ["/path/to/pharos.mjs"]
    }
  }
}
```

| Client | File |
|---|---|
| Cursor | `~/.cursor/mcp.json` |
| VS Code with Copilot | `~/.copilot/mcp-config.json`. Also set `"type": "stdio"` and `"tools": ["*"]` on the entry. |
| Claude Desktop | `claude_desktop_config.json`, opened from Settings > Developer > Edit Config |

For any other client, check its MCP documentation for the file location and format. It needs a stdio server with the command and argument above.

## 4. Check the connection

Restart the client or start a new session, since most clients load MCP servers only at startup. The server should list seven tools: `recommend`, `search`, `get_pattern`, `compare`, `get_project`, `save_project` and `feedback`.

Then try it on a real screen:

> Use the Pharos MCP and figure out the best components and motions for this screen. Apply them using the existing design system.

## Update or remove

To update, repeat step 2 and restart the client. To remove Pharos, delete the `pharos` entry from the client and then `~/.local/share/pharos-mcp/pharos.mjs`. That folder also holds saved project preferences, so ask the user before deleting anything else in it.

## Optional: semantic search

Without this step Pharos uses keyword search and curated plans. To add a local embedding model, run the following in a temporary directory with Git installed, then restart the client. This downloads the model from Hugging Face and ONNX Runtime from npm. Repeat it after updating the server.

```sh
git clone --depth 1 https://github.com/viniciusbregoli/pharos.git
cd pharos
bun install --frozen-lockfile
bun run setup:semantic
```

# Contributing to mcp-screenshot

Thanks for your interest in contributing!

## Development Setup

```bash
git clone https://github.com/zhandos717/mcp-screenshot.git
cd mcp-screenshot
npm install
```

### Run in development

```bash
npm start
```

### Build

```bash
npm run build
```

## Project Structure

```
src/
  index.ts    # MCP server entry point — tools, handlers, transport
```

## Guidelines

- Keep it simple — this is a focused, single-purpose MCP server
- Use the `McpServer` high-level API from `@modelcontextprotocol/sdk`
- Validate parameters with `zod` schemas
- Return MCP errors with helpful recovery hints (not raw exceptions)
- Test on macOS before submitting (the server depends on `screencapture`)

## Adding a New Tool

1. Define the tool using `server.tool()` with a name, description, zod schema, and handler
2. Use `captureAndReturn()` helper for anything that produces a screenshot
3. Update `README.md` with the new tool in the Available Tools table

## Submitting Changes

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Make your changes
4. Test locally with Claude Code or MCP Inspector
5. Submit a pull request

## Testing with MCP Inspector

```bash
npx @modelcontextprotocol/inspector
```

Connect to the server via stdio and verify tool listing and execution.

## Code Style

- TypeScript strict mode
- ES modules (`"type": "module"`)
- No unnecessary dependencies

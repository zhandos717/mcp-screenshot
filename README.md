# mcp-screenshot

MCP server for macOS screen capture. Allows Claude Code to take screenshots of your screen for visual debugging.

## Tools

### `screenshot_fullscreen`
Captures the entire screen.

| Parameter | Type   | Required | Description                        |
|-----------|--------|----------|------------------------------------|
| `display` | number | no       | Display number (1 = main display)  |

### `screenshot_region`
Captures a specific rectangular region.

| Parameter | Type   | Required | Description                  |
|-----------|--------|----------|------------------------------|
| `x`       | number | yes      | X coordinate of top-left     |
| `y`       | number | yes      | Y coordinate of top-left     |
| `width`   | number | yes      | Width in pixels              |
| `height`  | number | yes      | Height in pixels             |

## Setup

### 1. Install

```bash
git clone https://github.com/zhandos717/mcp-screenshot.git
cd mcp-screenshot
npm install
```

### 2. Configure Claude Code

Add to `~/.mcp.json`:

```json
{
  "mcpServers": {
    "screenshot": {
      "command": "npx",
      "args": ["tsx", "/path/to/mcp-screenshot/src/index.ts"]
    }
  }
}
```

### 3. Grant screen recording permission

**System Settings > Privacy & Security > Screen Recording** — enable for your terminal or IDE.

### 4. Restart Claude Code

After restart, `screenshot_fullscreen` and `screenshot_region` tools will be available.

## Usage

Just ask Claude Code:
- "Look at my screen"
- "Take a screenshot"
- "What's on my display right now?"

## Requirements

- macOS (uses native `screencapture` CLI)
- Node.js 18+

## License

MIT

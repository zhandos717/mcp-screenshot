import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { execFile } from "node:child_process";
import { readFile, unlink } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

const server = new Server(
  { name: "mcp-screenshot", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

function getTmpPath(): string {
  return join(tmpdir(), `screenshot-${randomUUID()}.png`);
}

function runScreencapture(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    execFile("screencapture", args, (error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

async function captureAndReturn(args: string[]) {
  const tmpFile = getTmpPath();
  await runScreencapture([...args, tmpFile]);
  const buffer = await readFile(tmpFile);
  const base64 = buffer.toString("base64");
  await unlink(tmpFile).catch(() => {});
  return {
    content: [
      {
        type: "image" as const,
        data: base64,
        mimeType: "image/png",
      },
    ],
  };
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "screenshot_fullscreen",
      description:
        "Take a screenshot of the entire screen. Use this to see what the user sees on their display.",
      inputSchema: {
        type: "object" as const,
        properties: {
          display: {
            type: "number",
            description:
              "Display number (1 = main display). Default: captures main display.",
          },
        },
      },
    },
    {
      name: "screenshot_region",
      description:
        "Take a screenshot of a specific rectangular region of the screen.",
      inputSchema: {
        type: "object" as const,
        properties: {
          x: { type: "number", description: "X coordinate of top-left corner" },
          y: { type: "number", description: "Y coordinate of top-left corner" },
          width: { type: "number", description: "Width in pixels" },
          height: { type: "number", description: "Height in pixels" },
        },
        required: ["x", "y", "width", "height"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "screenshot_fullscreen") {
    const captureArgs = ["-x", "-t", "png"];
    const display = (args as { display?: number }).display;
    if (display) {
      captureArgs.push("-D", String(display));
    }
    return captureAndReturn(captureArgs);
  }

  if (name === "screenshot_region") {
    const { x, y, width, height } = args as {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    return captureAndReturn([
      "-x",
      "-t",
      "png",
      "-R",
      `${x},${y},${width},${height}`,
    ]);
  }

  throw new Error(`Unknown tool: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});

#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { execFile } from "node:child_process";
import { readFile, unlink } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

const server = new McpServer(
  {
    name: "mcp-screenshot",
    version: "1.0.0",
  },
  {
    instructions:
      "Use screenshot_fullscreen to capture the entire screen. " +
      "Use screenshot_region only when you know the exact pixel coordinates. " +
      "Screenshots are returned as PNG images encoded in base64.",
  }
);

function getTmpPath(): string {
  return join(tmpdir(), `mcp-screenshot-${randomUUID()}.png`);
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
  try {
    await runScreencapture([...args, tmpFile]);
    const buffer = await readFile(tmpFile);
    const base64 = buffer.toString("base64");
    return {
      content: [
        {
          type: "image" as const,
          data: base64,
          mimeType: "image/png",
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      isError: true,
      content: [
        {
          type: "text" as const,
          text: `Screenshot failed: ${message}. Ensure Screen Recording permission is granted in System Settings > Privacy & Security > Screen Recording.`,
        },
      ],
    };
  } finally {
    await unlink(tmpFile).catch(() => {});
  }
}

server.tool(
  "screenshot_fullscreen",
  "Capture the entire screen as a PNG image. Returns the screenshot encoded in base64. Requires macOS Screen Recording permission.",
  {
    display: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe("Display number (1 = main display). Omit to capture the main display."),
  },
  async ({ display }) => {
    const args = ["-x", "-t", "png"];
    if (display) {
      args.push("-D", String(display));
    }
    return captureAndReturn(args);
  }
);

server.tool(
  "screenshot_region",
  "Capture a specific rectangular region of the screen as a PNG image. Coordinates are in pixels from the top-left corner of the display.",
  {
    x: z.number().int().min(0).describe("X coordinate of the top-left corner in pixels"),
    y: z.number().int().min(0).describe("Y coordinate of the top-left corner in pixels"),
    width: z.number().int().min(1).describe("Width of the region in pixels"),
    height: z.number().int().min(1).describe("Height of the region in pixels"),
  },
  async ({ x, y, width, height }) => {
    return captureAndReturn(["-x", "-t", "png", "-R", `${x},${y},${width},${height}`]);
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("mcp-screenshot: failed to start:", err);
  process.exit(1);
});

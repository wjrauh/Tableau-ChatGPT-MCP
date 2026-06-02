// server.js

import express from "express";
import cors from "cors";
import { z } from "zod";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// -----------------------------
// Local configuration
// -----------------------------

const PORT = process.env.PORT || 3333;

// Your Mule gateway.
// Mule handles the PAT → Tableau session token exchange.
const MULE_GATEWAY_BASE_URL =
  process.env.MULE_GATEWAY_BASE_URL || "http://127.0.0.1:8081";

// If your Mule gateway requires a simple internal bearer token,
// set this in PowerShell before running node:
//
// $env:MULE_GATEWAY_TOKEN = "your-token-here"
//
// If Mule does not require a gateway token, leave it blank.
const MULE_GATEWAY_TOKEN = process.env.MULE_GATEWAY_TOKEN || "";

// -----------------------------
// Helper: call Mule gateway
// -----------------------------

async function callMule(path, options = {}) {
  const url = `${MULE_GATEWAY_BASE_URL}${path}`;

  const headers = {
    Accept: "application/json",
    ...(options.headers || {})
  };

  if (MULE_GATEWAY_TOKEN) {
    headers.Authorization = `Bearer ${MULE_GATEWAY_TOKEN}`;
  }

  const response = await fetch(url, {
    method: options.method || "GET",
    headers,
    body: options.body
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(
      `Mule/Tableau request failed.\nStatus: ${response.status}\nURL: ${url}\nResponse:\n${text}`
    );
  }

  return text;
}

// -----------------------------
// MCP server
// -----------------------------

const server = new McpServer({
  name: "tableau-mcp-via-mule",
  version: "1.0.0"
});

// Simple test tool
server.tool(
  "ping",
  "Checks whether the Tableau MCP bridge is running.",
  {},
  async () => {
    return {
      content: [
        {
          type: "text",
          text: "Tableau MCP bridge is running."
        }
      ]
    };
  }
);

// Health check through Mule, if you have a Mule health endpoint.
// If you do not have /health on Mule, this may fail, but the MCP server itself can still work.
server.tool(
  "check_mule_gateway",
  "Checks whether the Mule gateway is reachable.",
  {},
  async () => {
    try {
      const result = await callMule("/health");

      return {
        content: [
          {
            type: "text",
            text: result
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text:
              "Mule gateway check failed. This does not always mean Tableau is broken; it may only mean Mule does not expose /health.\n\n" +
              error.message
          }
        ]
      };
    }
  }
);

// Recommended tool: calls a friendly Mule endpoint.
// This assumes your Mule flow exposes:
//
// GET /tableau/workbooks
//
// and Mule handles PAT sign-in + Tableau site ID internally.
server.tool(
  "list_tableau_workbooks",
  "Lists Tableau workbooks from the configured Tableau Cloud site.",
  {},
  async () => {
    try {
      const result = await callMule("/tableau/workbooks");

      return {
        content: [
          {
            type: "text",
            text: result
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: error.message
          }
        ]
      };
    }
  }
);

// Generic GET tool for testing Tableau REST paths through Mule.
// Example path:
// /api/3.28/sites/{siteId}/workbooks
server.tool(
  "tableau_rest_get",
  "Calls a Tableau REST API GET path through the Mule gateway.",
  {
    path: z
      .string()
      .describe(
        "The REST path to call through Mule, for example /api/3.28/sites/{siteId}/workbooks or /tableau/workbooks."
      )
  },
  async ({ path }) => {
    try {
      if (!path.startsWith("/")) {
        path = `/${path}`;
      }

      const result = await callMule(path);

      return {
        content: [
          {
            type: "text",
            text: result
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: error.message
          }
        ]
      };
    }
  }
);

// -----------------------------
// Browser-friendly routes
// -----------------------------

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "tableau-mcp-via-mule",
    mcpEndpoint: "/mcp",
    healthEndpoint: "/health"
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "tableau-mcp-via-mule",
    port: PORT,
    muleGateway: MULE_GATEWAY_BASE_URL,
    hasMuleGatewayToken: Boolean(MULE_GATEWAY_TOKEN),
    mcpEndpoint: "/mcp"
  });
});

// This only makes browser testing cleaner.
// MCP clients use POST, not GET.
app.get("/mcp", (req, res) => {
  res.json({
    status: "ok",
    message: "MCP endpoint is running. MCP clients should use POST.",
    endpoint: "/mcp"
  });
});

// -----------------------------
// MCP HTTP endpoint
// -----------------------------

app.post("/mcp", async (req, res) => {
  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        error: "MCP server error",
        detail: error.message
      });
    }
  }
});

// Some clients may send OPTIONS preflight requests.
app.options("/mcp", (req, res) => {
  res.sendStatus(204);
});

// -----------------------------
// Start server
// -----------------------------

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Tableau MCP bridge running on http://0.0.0.0:${PORT}`);
  console.log(`Health endpoint: http://0.0.0.0:${PORT}/health`);
  console.log(`MCP endpoint: http://0.0.0.0:${PORT}/mcp`);
  console.log(`Mule gateway: ${MULE_GATEWAY_BASE_URL}`);
});
// Streamable HTTP bridge to Kapruka MCP server

const MCP_URL = process.env.KAPRUKA_MCP_URL ?? "https://mcp.kapruka.com/mcp";

type JsonRpcRequest = {
  jsonrpc: "2.0";
  id?: number | string;
  method: string;
  params?: Record<string, unknown>;
};

async function mcpPost(
  body: JsonRpcRequest | JsonRpcRequest[],
  sessionId?: string
): Promise<{ data: unknown; sessionId?: string }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;

  const res = await fetch(MCP_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  const newSession = res.headers.get("Mcp-Session-Id") ?? sessionId;
  const contentType = res.headers.get("content-type") ?? "";
  const text = await res.text().catch(() => "");

  // Notifications return 202 with empty body
  if (res.status === 202 || !text) {
    return { data: null, sessionId: newSession ?? undefined };
  }

  if (!res.ok) {
    throw new Error(`MCP HTTP ${res.status}: ${text.slice(0, 200)}`);
  }

  // SSE stream response
  if (contentType.includes("text/event-stream")) {
    const dataLine = text.split("\n").find((l) => l.startsWith("data: "));
    if (dataLine) {
      return { data: JSON.parse(dataLine.slice(6)), sessionId: newSession ?? undefined };
    }
    throw new Error("MCP SSE response missing data");
  }

  const data = JSON.parse(text);
  return { data, sessionId: newSession ?? undefined };
}

function extractResult(data: unknown): unknown {
  if (!data || typeof data !== "object") return data;

  // Batch response
  if (Array.isArray(data)) {
    const last = data[data.length - 1] as { result?: unknown; error?: { message: string } };
    if (last?.error) throw new Error(last.error.message);
    return last?.result;
  }

  const obj = data as { result?: unknown; error?: { message: string } };
  if (obj.error) throw new Error(obj.error.message);
  return obj.result;
}

// Create MCP session and call a tool
export async function callKaprukaTool(
  toolName: string,
  args: Record<string, unknown>
): Promise<string> {
  // Step 1: initialize session
  const init = await mcpPost({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "kavya-agent", version: "1.0.0" },
    },
  });

  const sessionId = init.sessionId;
  if (!sessionId) throw new Error("MCP session not established");

  // Step 2: send initialized notification
  await mcpPost(
    { jsonrpc: "2.0", method: "notifications/initialized", params: {} },
    sessionId
  );

  // Step 3: call tool
  const call = await mcpPost(
    {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: toolName, arguments: { params: args } },
    },
    sessionId
  );

  const result = extractResult(call.data) as {
    content?: Array<{ type: string; text?: string }>;
    isError?: boolean;
  };

  const text = result?.content?.find((c) => c.type === "text")?.text ?? "";
  if (result?.isError || text.startsWith("Error:")) {
    throw new Error(text.replace(/^Error:\s*/, "") || "MCP tool failed");
  }
  if (text.startsWith("No products found")) {
    throw new Error(text);
  }
  return text;
}

// Parse JSON tool response safely
export function parseMcpJson<T>(text: string): T {
  return JSON.parse(text) as T;
}

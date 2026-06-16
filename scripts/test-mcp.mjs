// Quick MCP smoke test
const MCP_URL = "https://mcp.kapruka.com/mcp";

async function mcpPost(body, sessionId) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;

  const res = await fetch(MCP_URL, { method: "POST", headers, body: JSON.stringify(body) });
  const session = res.headers.get("Mcp-Session-Id") ?? sessionId;
  const ct = res.headers.get("content-type") ?? "";
  const text = await res.text();

  console.log("status", res.status, "ct", ct, "session", session, "len", text.length);

  if (!text) return { data: null, sessionId: session };

  if (ct.includes("text/event-stream")) {
    const line = text.split("\n").find((l) => l.startsWith("data: "));
    return { data: line ? JSON.parse(line.slice(6)) : null, sessionId: session };
  }
  return { data: JSON.parse(text), sessionId: session };
}

async function main() {
  const init = await mcpPost({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "test", version: "1.0" },
    },
  });
  const sid = init.sessionId;
  await mcpPost({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }, sid);

  const call = await mcpPost(
    {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "kapruka_search_products",
        arguments: {
          params: { q: "chocolate cake", limit: 2, include_stubs: false, response_format: "json" },
        },
      },
    },
    sid
  );

  const result = call.data?.result ?? call.data;
  const text = result?.content?.[0]?.text ?? JSON.stringify(result);
  console.log("RESULT:", text.slice(0, 800));
}

main().catch(console.error);

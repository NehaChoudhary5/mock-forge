import { useEffect, useRef, useState } from "react";
import axios from "axios";

const API = "http://localhost:4000";

export default function App() {
  const [json, setJson] = useState("");
  const [routes, setRoutes] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [response, setResponse] = useState<any>(null);
  const wsRef = useRef<WebSocket | null>(null);

  async function importSpec() {
    try {
      const parsed = JSON.parse(json);
      await axios.post(`${API}/admin/import`, parsed);
      loadRoutes();
    } catch (err) {
      console.error("Invalid JSON or import failed", err);
      alert("Invalid JSON");
    }
  }

  async function loadRoutes() {
    try {
      const res = await axios.get(`${API}/admin/routes`);
      setRoutes(res.data || []);
    } catch (err) {
      console.error("Failed to load routes", err);
    }
  }

  async function testRoute(method: string, path: string) {
    try {
      const res = await fetch(`${API}${path}`, { method });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
      setResponse(data);
    } catch (err) {
      console.error("Test failed", err);
      setResponse({ error: "Request failed" });
    }
  }

  function formatJson() {
    try {
      const parsed = JSON.parse(json);
      const formatted = JSON.stringify(parsed, null, 2);
      setJson(formatted);
    } catch {
      alert("Invalid JSON — cannot format");
    }
  }

  function resetAll() {
    setJson("");
    setRoutes([]);
    setResponse(null);
    setLogs([]);
  }

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:4000/ws");
    wsRef.current = ws;
    ws.onmessage = (event) => {
      try {
        const log = JSON.parse(event.data);
        setLogs((prev) => [log, ...prev].slice(0, 100));
      } catch (err) {
        console.error("Invalid WS log", err);
      }
    };
    ws.onerror = (err) => console.error("WebSocket error", err);
    ws.onclose = () => console.log("WebSocket disconnected");
    return () => ws.close();
  }, []);

  useEffect(() => {
    loadRoutes();
  }, []);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: 16,
        padding: 16,
        height: "100vh",
        boxSizing: "border-box",
        background: "#0b0f14",
        color: "#e6e6e6",
        fontFamily: "system-ui"
      }}
    >
      {/* LEFT - IMPORT */}
      <div className="panel">
        <h3 className="panel-heading">Import OpenAPI</h3>
        <textarea
        placeholder="Enter your JSON Spec"
          style={{
            flex: 1,
            width: "100%",
            resize: "none",
            background: "#0f172a",
            color: "#e6e6e6",
            border: "1px solid #334155",
            borderRadius: 8,
            padding: 10,
            fontSize: 14,
            lineHeight: 1.5,
            fontFamily:
              "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            overflow: "auto"
          }}
          value={json}
          onChange={(e) => setJson(e.target.value)}
        />
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button className="blue-btn" onClick={formatJson}>
            Format JSON
          </button>
          <button className="green-btn" onClick={importSpec}>
            Generate Mocks
          </button>
          <button className="blue-btn" onClick={resetAll}>
              Reset
            </button>
        </div>
      </div>

      {/* MIDDLE - ROUTES */}
      <div className="panel">
        <h3 className="panel-heading">Routes</h3>
        {routes.length === 0 && (
          <div style={{ fontSize: 12, opacity: 0.6 }}>
            No routes yet. Import OpenAPI spec.
          </div>
        )}
        <div style={{ flex: 1, overflow: "auto" }}>
          {routes.map((r, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: 8,
                marginBottom: 8,
                background: "#0f172a",
                borderRadius: 8
              }}
            >
              <div style={{ fontSize: 13 }}>
                <b>{r.method}</b> {r.path}
              </div>
              <button
                style={{ padding: "4px 8px", fontSize: 12 }}
                onClick={() => testRoute(r.method, r.path)}
              >
                Test
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT - RESPONSE */}
      <div className="panel">
        <h3 className="panel-heading">Response</h3>
        {response ? (
          <pre
            style={{
              flex: 1,
              fontSize: 12,
              color: "#22c55e",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              margin: 0,
              background: "#0f172a",
              borderRadius: 8,
              padding: 10
            }}
          >
            {JSON.stringify(response, null, 2)}
          </pre>
        ) : (
          <div style={{ fontSize: 12, opacity: 0.6 }}>
            No response yet. Test a route.
          </div>
        )}
      </div>
    </div>
  );
}

import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import { randomUUID } from "crypto";
import Database from "better-sqlite3";
import { generateMock } from "./mockGenerator";

/* ---------------- APP INIT ---------------- */
const app = Fastify({ logger: true });

/* ---------------- WS CLIENTS ---------------- */
const clients = new Set<any>();

/* ---------------- PLUGINS ---------------- */
app.register(cors, {
  origin: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
});

app.register(websocket);

/* ---------------- DB ---------------- */
const db = new Database("mockforge.db");

db.exec(`
CREATE TABLE IF NOT EXISTS logs (
  id TEXT PRIMARY KEY,
  method TEXT,
  path TEXT,
  status INTEGER,
  latency INTEGER,
  response TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

/* ---------------- TYPES ---------------- */
type RouteDefinition = {
  method: string;
  path: string;
  status: number;
  response: any;
  rules?: Array<{
    when: {
      params?: Record<string, string>;
      query?: Record<string, string>;
    };
    response: any;
  }>;
};

const routes: RouteDefinition[] = [];

/* ---------------- EDGE CASES ---------------- */
const edgeCases = {
  slowApi: false,
  delayMs: 1000,
  random500s: false,
  nullResponse: false,
  malformedJson: false
};

function applyEdgeCases(payload: any) {
  if (edgeCases.nullResponse) return null;
  if (edgeCases.malformedJson) return "<<<INVALID_JSON>>>";
  return payload;
}

/* ---------------- PARAM PARSER ---------------- */
function extractParams(routePath: string, url: string) {
  const params: Record<string, string> = {};

  const routeParts = routePath.split("/");
  const urlParts = url.split("?")[0].split("/");

  routeParts.forEach((part, i) => {
    if (part.startsWith("{")) {
      const key = part.replace("{", "").replace("}", "");
      params[key] = urlParts[i];
    }
  });

  return params;
}

/* ---------------- ROUTE MATCHER ---------------- */
function matchRoute(method: string, url: string) {
  const cleanUrl = url.split("?")[0];

  return routes.find((r) => {
    if (r.method !== method) return false;

    const routeParts = r.path.split("/");
    const urlParts = cleanUrl.split("/");

    if (routeParts.length !== urlParts.length) return false;

    return routeParts.every((part, i) => {
      return part.startsWith("{") || part === urlParts[i];
    });
  });
}

/* ---------------- RULE ENGINE ---------------- */
function resolveResponse(route: RouteDefinition, url: string) {
  const params = extractParams(route.path, url);

  if (route.rules?.length) {
    for (const rule of route.rules) {
      const match = Object.entries(rule.when?.params || {})
        .every(([k, v]) => params[k] === v);

      if (match) return rule.response;
    }
  }

  return route.response;
}

/* ---------------- WS ---------------- */
function broadcastLog(log: any) {
  const msg = JSON.stringify(log);

  for (const c of clients) {
    try {
      c.socket.send(msg);
    } catch {}
  }
}

/* ---------------- ADMIN: IMPORT ---------------- */
app.post("/admin/import", async (req: any) => {
  const body = req.body;
  routes.length = 0;

  const paths = body?.paths || {};
  const components = body?.components;

  for (const [path, methods] of Object.entries(paths)) {
    for (const [method, spec] of Object.entries(methods as any)) {

      const status =
        Number(Object.keys(spec?.responses || {})[0]) || 200;

      const schema =
        spec?.responses?.[String(status)]?.content?.["application/json"]?.schema;

      routes.push({
        method: method.toUpperCase(),
        path,
        status,
        response: generateMock(schema, components)
      });
    }
  }

  return { success: true, count: routes.length };
});

/* ---------------- ADMIN ROUTES ---------------- */
app.get("/admin/routes", async () => routes);

/* ---------------- ADMIN LOGS ---------------- */
app.get("/admin/logs", async () => {
  return db
    .prepare(`SELECT * FROM logs ORDER BY created_at DESC LIMIT 100`)
    .all();
});

/* ---------------- EDGE CASES ---------------- */
app.post("/admin/edge-cases", async (req: any) => {
  Object.assign(edgeCases, req.body);
  return { success: true, edgeCases };
});

/* ---------------- REPLAY ---------------- */
app.post("/admin/replay", async (req: any) => {
  const { method, path } = req.body;
  const route = matchRoute(method, path);
  return route || { error: "Route not found" };
});

/* ---------------- MOCK HANDLER ---------------- */
app.route({
  method: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  url: "*",
  handler: async (req: any, reply: any) => {
    const start = Date.now();
    const url = req.url;

    const route = matchRoute(req.method, url);

    if (!route) {
      return reply.status(404).send({ error: "Mock route not found" });
    }

    if (edgeCases.random500s && Math.random() < 0.3) {
      return reply.status(500).send({ error: "Random failure" });
    }

    if (edgeCases.slowApi) {
      await new Promise((r) => setTimeout(r, edgeCases.delayMs));
    }

    const payload = applyEdgeCases(resolveResponse(route, url));
    const latency = Date.now() - start;

    const status = route.status ?? 200;

    db.prepare(`
      INSERT INTO logs (id, method, path, status, latency, response)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      randomUUID(),
      route.method,
      route.path,
      status,
      latency,
      JSON.stringify(payload)
    );

    const log = {
      method: route.method,
      path: route.path,
      status,
      latency,
      response: payload
    };

    broadcastLog(log);

    return reply.status(status).send(payload);
  }
});

/* ---------------- WEBSOCKET ---------------- */
app.register(async function (app) {
  app.get("/ws", { websocket: true }, (conn) => {
    clients.add(conn);

    conn.on("close", () => {
      clients.delete(conn);
    });
  });
});

/* ---------------- START ---------------- */
app.listen({ port: 4000, host: "0.0.0.0" });

console.log("🚀 MockForge running on http://localhost:4000");
// Smoke test dokumentasi Swagger, OpenAPI, routing, dan proteksi JWT tanpa database sungguhan.
const assert = require("node:assert/strict");
const test = require("node:test");

process.env.NODE_ENV = "development";
process.env.DB_DIALECT = "postgres";
process.env.DB_USER = "postgres";
process.env.DB_DATABASE = "test";
process.env.JWT_ACCESS_SECRET = "test-only-access-secret";
process.env.JWT_REFRESH_SECRET = "test-only-refresh-secret";

let databaseCalls = 0;
const dbPath = require.resolve("../config/db");
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: async () => {
    databaseCalls++;
  },
};

const app = require("../index");
const apiRouter = require("../routes/api");

// Mengekstrak seluruh operasi HTTP dari router Express (termasuk sub-router bertingkat).
function collectRouterOperations(router, prefix = "") {
  const operations = [];
  for (const layer of router.stack) {
    if (layer.route) {
      const routePath = layer.route.path === "/" && prefix ? "" : layer.route.path;
      const fullPath = `${prefix}${routePath}`.replace(/:(\w+)/g, "{$1}");
      for (const method of Object.keys(layer.route.methods)) {
        operations.push(`${method} ${fullPath}`);
      }
    } else if (layer.name === "router" && layer.handle?.stack) {
      const mountMatch = layer.regexp.source
        .replace("\\/?(?=\\/|$)", "")
        .replace(/\\\//g, "/")
        .replace("^", "");
      operations.push(...collectRouterOperations(layer.handle, `${prefix}${mountMatch}`));
    }
  }
  return operations;
}

test("Swagger, OpenAPI, JWT, dan kecocokan 21 operasi dengan router", async () => {
  const server = app.listen(0, "127.0.0.1");
  try {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    const base = `http://127.0.0.1:${server.address().port}`;

    // 1. Swagger UI harus bisa diakses tanpa DB init.
    const docsRes = await fetch(`${base}/api-docs`);
    assert.equal(docsRes.status, 200);
    assert.match(await docsRes.text(), /SwaggerUIBundle/);

    // 2. OpenAPI JSON harus valid dan cocok dengan seluruh route terdaftar.
    const specRes = await fetch(`${base}/openapi.json`);
    assert.equal(specRes.status, 200);
    const spec = await specRes.json();
    assert.equal(spec.openapi, "3.0.3");
    assert.equal(spec.servers[0].url, "/api");
    assert.equal(databaseCalls, 0);

    const actual = collectRouterOperations(apiRouter);
    const documented = Object.entries(spec.paths).flatMap(([p, ops]) =>
      Object.keys(ops).map((m) => `${m} ${p}`)
    );
    assert.deepEqual(documented.sort(), actual.sort());
    assert.equal(documented.length, 21);

    // 3. Verifikasi security scheme dan seluruh $ref schema.
    const publicPaths = new Set(["/health", "/auth/register", "/auth/login", "/auth/refresh"]);
    for (const [pathKey, ops] of Object.entries(spec.paths)) {
      for (const op of Object.values(ops)) {
        assert.deepEqual(op.security, publicPaths.has(pathKey) ? [] : [{ bearerAuth: [] }]);
      }
    }

    const verifyRefs = (node) => {
      if (!node || typeof node !== "object") return;
      if (node.$ref) {
        assert.ok(spec.components.schemas[node.$ref.split("/").pop()], node.$ref);
      }
      for (const child of Object.values(node)) verifyRefs(child);
    };
    verifyRefs(spec);

    // 4. Endpoint terproteksi harus mengembalikan 401 tanpa token dan memicu lazy DB init sekali.
    const protectedRes = await fetch(`${base}/api/v1/collections`);
    assert.equal(protectedRes.status, 401);
    assert.equal((await protectedRes.json()).message, "Access token diperlukan.");
    assert.equal(databaseCalls, 1);

    // 5. Validasi login kosong harus mengembalikan 400 tanpa memanggil DB ulang.
    const loginRes = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(loginRes.status, 400);
    assert.equal(databaseCalls, 1);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

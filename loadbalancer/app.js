/**
 * Express load balancer using http-proxy-middleware.
 * Configuration is loaded from environment variables (see .env.example).
 *
 * Install deps:  npm install express http-proxy-middleware axios dotenv
 * Run:           node load-balancer.js
 */

require("dotenv").config();

const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const axios = require("axios");
// ---- Configuration (from environment) ----------------------------------

const LB_PORT = process.env.LB_PORT || 8080;

const backends = (process.env.BACKEND_URLS || "")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean)
  .map((url) => ({ url, healthy: true }));

if (backends.length === 0) {
  console.error("No backends configured. Set BACKEND_URLS in your .env file.");
  process.exit(1);
}

const HEALTH_CHECK_PATH = process.env.HEALTH_CHECK_PATH || "/health";
const HEALTH_CHECK_INTERVAL_MS =
  Number(process.env.HEALTH_CHECK_INTERVAL_MS) || 5000;
const HEALTH_CHECK_TIMEOUT_MS =
  Number(process.env.HEALTH_CHECK_TIMEOUT_MS) || 2000;

// ---- Round-robin selection ---------------------------------------------

let currentIndex = 0;

function getNextBackend() {
  for (let i = 0; i < backends.length; i++) {
    currentIndex = (currentIndex + 1) % backends.length;
    if (backends[currentIndex].healthy) {
      return backends[currentIndex];
    }
  }
  return null;
}

// ---- Health checks -------------------------------------------------------

async function checkHealth(backend) {
  try {
    const res = await axios.get(`${backend.url}${HEALTH_CHECK_PATH}`, {
      timeout: HEALTH_CHECK_TIMEOUT_MS,
    });
    backend.healthy = res.status >= 200 && res.status < 300;
  } catch {
    backend.healthy = false;
  }
}

function startHealthChecks() {
  backends.forEach(checkHealth); // initial check
  setInterval(() => backends.forEach(checkHealth), HEALTH_CHECK_INTERVAL_MS);
}

// ---- App ----------------------------------------------------------

const app = express();

// 1. Health check for the load balancer itself (uses the configured path)
app.get(HEALTH_CHECK_PATH, (req, res) => res.sendStatus(200));

// 2. Status endpoint to check which backend servers are currently healthy/running
app.get("/backends", (req, res) => {
  res.json(backends);
});

// 3. Middleware to check if at least one backend is healthy before proxying
app.use((req, res, next) => {
  const hasHealthy = backends.some((b) => b.healthy);
  if (!hasHealthy) {
    res.status(503).send("503 Service Unavailable: no healthy backends");
    return;
  }
  next();
});

const proxy = createProxyMiddleware({
  changeOrigin: true,
  router: (req) => {
    const backend = getNextBackend();
    if (!backend) {
      throw new Error("NO_HEALTHY_BACKENDS");
    }
    req._chosenBackend = backend.url;
    return backend.url;
  },
  on: {
    proxyReq: (proxyReq, req) => {
      console.log(`${req.method} ${req.originalUrl} -> ${req._chosenBackend}`);
    },
    proxyRes: (proxyRes, req, res) => {
      // Add custom header to let the client know which backend served the request
      if (req._chosenBackend) {
        proxyRes.headers["x-served-by"] = req._chosenBackend;
      }
    },
    error: (err, req, res) => {
      console.error("Proxy error:", err.message);
      const status = err.message === "NO_HEALTHY_BACKENDS" ? 503 : 502;
      res.writeHead(status, { "Content-Type": "text/plain" });
      res.end(
        status === 503
          ? "503 Service Unavailable: no healthy backends"
          : "502 Bad Gateway: backend request failed",
      );
    },
  },
});

// 3. Register proxy middleware for all other requests
app.use("/", proxy);

app.listen(LB_PORT, () => {
  console.log(`Load balancer listening on http://localhost:${LB_PORT}`);
  console.log("Backends:", backends.map((b) => b.url).join(", "));
  console.log(
    `Health check path: ${HEALTH_CHECK_PATH}, interval: ${HEALTH_CHECK_INTERVAL_MS}ms`,
  );
  startHealthChecks();
});

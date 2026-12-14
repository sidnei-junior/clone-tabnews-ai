import { spawn, spawnSync } from "node:child_process";

const PORT = Number(process.env.TEST_PORT ?? 3001);
const BASE_URL = `http://localhost:${PORT}`;
const STARTUP_TIMEOUT_MS = 30_000;

let server;

function stopServer() {
  if (!server || server.exitCode !== null) return;
  // O servidor roda em um grupo de processos próprio: encerra o grupo inteiro.
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch {
    server.kill("SIGTERM");
  }
}

async function waitForServer() {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`O servidor encerrou com código ${server.exitCode}.`);
    }

    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  throw new Error(`O servidor não respondeu em ${BASE_URL} a tempo.`);
}

export async function setup({ provide }) {
  const build = spawnSync("npx", ["next", "build"], { stdio: "inherit" });
  if (build.status !== 0) {
    throw new Error("Falha no build do Next.js.");
  }

  server = spawn("npx", ["next", "start", "--port", String(PORT)], {
    stdio: "inherit",
    detached: true,
  });

  // Garante que o servidor não fique órfão se o Vitest for interrompido.
  process.once("exit", stopServer);

  try {
    await waitForServer();
  } catch (error) {
    stopServer();
    throw error;
  }

  provide("baseUrl", BASE_URL);
}

export async function teardown() {
  stopServer();
}

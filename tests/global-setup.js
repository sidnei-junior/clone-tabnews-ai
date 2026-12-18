import { spawn, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const PORT = Number(process.env.TEST_PORT ?? 3001);
const BASE_URL = `http://localhost:${PORT}`;
const STARTUP_TIMEOUT_MS = 30_000;
const DATABASE_TIMEOUT_MS = 60_000;

// O `next start` roda em produção e não carrega o .env.development sozinho.
const DEVELOPMENT_ENV = parseEnv(readFileSync(".env.development", "utf8"));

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

async function startDatabase() {
  const up = spawnSync("npm", ["run", "services:up"], { stdio: "inherit" });
  if (up.status !== 0) {
    throw new Error("Falha ao subir o banco de dados com Docker Compose.");
  }

  const deadline = Date.now() + DATABASE_TIMEOUT_MS;

  while (Date.now() < deadline) {
    // --host localhost evita o falso positivo do servidor temporário da inicialização,
    // que só escuta no socket Unix.
    const ready = spawnSync("docker", [
      "exec",
      "postgres-dev",
      "pg_isready",
      "--host",
      "localhost",
    ]);
    if (ready.status === 0) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error("O banco de dados não ficou pronto a tempo.");
}

export async function setup({ provide }) {
  await startDatabase();

  const build = spawnSync("npx", ["next", "build"], { stdio: "inherit" });
  if (build.status !== 0) {
    throw new Error("Falha no build do Next.js.");
  }

  server = spawn("npx", ["next", "start", "--port", String(PORT)], {
    stdio: "inherit",
    detached: true,
    env: { ...process.env, ...DEVELOPMENT_ENV },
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

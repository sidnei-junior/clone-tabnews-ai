import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  test("retorna 200 com a data atual e os dados do banco", async () => {
    const before = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);

    const updatedAt = new Date(body.updated_at);
    expect(body.updated_at).toBe(updatedAt.toISOString());
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(before - 1000);
    expect(updatedAt.getTime()).toBeLessThanOrEqual(Date.now() + 1000);

    expect(body.dependencies.database).toEqual({
      version: "19.0",
      max_connections: 100,
      opened_connections: 1,
    });
  });
});

// Teste sem expect de propósito para testar o CI.
describe("GET /api/v1/status sem verificação", () => {
  test("faz a requisição", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });
});

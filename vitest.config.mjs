import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    // Faz o build, sobe o servidor de produção antes dos testes e o desliga no fim.
    globalSetup: ["./tests/global-setup.js"],
    // A primeira requisição pode disparar a geração da página.
    testTimeout: 15_000,
  },
});

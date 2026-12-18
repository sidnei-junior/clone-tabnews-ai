import database from "../../../../infra/database.js";

export async function GET() {
  const updatedAt = new Date().toISOString();

  const versionResult = await database.query("SHOW server_version;");
  const maxConnectionsResult = await database.query("SHOW max_connections;");
  const openedConnectionsResult = await database.query({
    text: "SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname = $1;",
    values: [process.env.POSTGRES_DB],
  });

  return Response.json({
    updated_at: updatedAt,
    dependencies: {
      database: {
        version: "16.0", // Versão errada de propósito para testar o CI.
        max_connections: Number(maxConnectionsResult.rows[0].max_connections),
        opened_connections: openedConnectionsResult.rows[0].count,
      },
    },
  });
}

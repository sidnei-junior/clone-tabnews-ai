import { Client } from "pg";

function getClientConfig() {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: true,
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

async function query(queryObject) {
  const client = new Client(getClientConfig());

  await client.connect();
  try {
    return await client.query(queryObject);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;

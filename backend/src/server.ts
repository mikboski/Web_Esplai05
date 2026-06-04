import { buildApp } from "./app.js";
import { env } from "./shared/config/env.js";

const app = buildApp();

const host = env.BACKEND_HOST;
const port = env.BACKEND_PORT;

try {
  await app.listen({ host, port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

const close = async (signal: string) => {
  app.log.info({ signal }, "Shutting down backend");
  await app.close();
  process.exit(0);
};

process.on("SIGINT", () => {
  void close("SIGINT");
});

process.on("SIGTERM", () => {
  void close("SIGTERM");
});

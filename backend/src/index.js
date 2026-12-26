import { createApp } from "./app.js";
import { config } from "./config.js";

const app = createApp();

const server = app.listen(config.port, config.host, () => {
  console.log(`IshBor serveri ishga tushdi: http://localhost:${config.port} (${config.nodeEnv})`);
});

function shutdown(signal) {
  console.log(`\n${signal} signali qabul qilindi, server to'xtatilmoqda...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 4000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

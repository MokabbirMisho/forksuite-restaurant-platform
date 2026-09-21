import { config } from "dotenv";
import mongoose from "mongoose";
import { createApp } from "./app";

config({ path: [".env.local", ".env"], quiet: true });

const port = Number(process.env.PORT ?? 4000);
const app = createApp();

const server = app.listen(port, "127.0.0.1", () => {
  console.log(`ForkSuite backend listening on http://127.0.0.1:${port}`);
});

let isShuttingDown = false;

async function shutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`${signal} received. Closing backend server.`);
  server.close((error) => {
    if (error) {
      console.error(error);
      process.exitCode = 1;
    }
  });
  server.closeIdleConnections();
  await mongoose.disconnect();
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

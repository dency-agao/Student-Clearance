import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { testConnection } from "./config/db.js";
import env from "./config/environment.js";

// Import models to register associations before server starts
import "./models/index.js";

const PORT = env.port;

const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    const server = app.listen(PORT, () => {
      console.log("╔══════════════════════════════════════════════╗");
      console.log("║          ClearCampus API Server              ║");
      console.log("╠══════════════════════════════════════════════╣");
      console.log(`║  Status:      Running                        ║`);
      console.log(`║  Port:        ${PORT}                           ║`);
      console.log(`║  Environment: ${env.nodeEnv.padEnd(14)}              ║`);
      console.log(`║  Frontend:    ${env.cors.frontendUrl.padEnd(14)}║`);
      console.log("╚══════════════════════════════════════════════╝");
      console.log(`\n🚀 API ready at http://localhost:${PORT}/api`);
      console.log(`❤  Health:     http://localhost:${PORT}/api/health\n`);
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      console.log(`\n⚡ ${signal} received. Shutting down gracefully...`);
      server.close(() => {
        console.log("✅ HTTP server closed.");
        process.exit(0);
      });

      // Force exit if graceful shutdown takes too long
      setTimeout(() => {
        console.error("❌ Forced shutdown after timeout.");
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT",  () => shutdown("SIGINT"));

    process.on("unhandledRejection", (reason, promise) => {
      console.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
    });

    process.on("uncaughtException", (error) => {
      console.error("❌ Uncaught Exception:", error);
      process.exit(1);
    });

  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

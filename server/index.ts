import { app } from "./src/app";
import { env } from "./src/configs/env";
import { dbConnection, mongoose } from "./src/configs/dbConnection";
// import sync from "./src/helpers/sync";

const startServer = async (): Promise<void> => {
  try {
    // Connect to database before accepting traffic:
    await dbConnection();

    // Start HTTP server:
    const server = app.listen(env.PORT, () => {
      console.log(`Server running on http://127.0.0.1:${env.PORT}`);
    });

    // Graceful Shutdown Handler:
    const handleShutdown = async (signal: string) => {
      console.log(`\n${signal} signal received: closing HTTP server...`);
      server.close(async () => {
        console.log("HTTP server closed.");
        try {
          await mongoose.connection.close();
          console.log("MongoDB connection closed.");
          process.exit(0);
        } catch (dbErr) {
          console.error("Error during MongoDB disconnection:", dbErr);
          process.exit(1);
        }
      });

      // Force shutdown after 10s if hanging:
      setTimeout(() => {
        console.error("Could not close connections in time, forcefully shutting down");
        process.exit(1);
      }, 10000).unref();
    };

    process.on("SIGINT", () => handleShutdown("SIGINT"));
    process.on("SIGTERM", () => handleShutdown("SIGTERM"));

  // Sync
      // sync()


  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

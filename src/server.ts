
import app from "./app.js";
import config from "./config/index.js";
import { initializeDatabase, testConnection } from "./db/index.js";

const startServer = async (): Promise<void> => {
  try {
    // Connect to PostgreSQL first
    await testConnection();
    await initializeDatabase();

    // Start Express server
    app.listen(config.port, () => {
      console.log(`EventHive server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

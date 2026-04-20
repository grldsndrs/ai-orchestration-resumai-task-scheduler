import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from the project root
dotenv.config({ path: path.join(__dirname, "../../../../.env") });

import workerService from "../../../../server/workerService.js";

console.log("[WebJob] Starting NexusWorker continuous WebJob...");

// In a real production scenario, the WebJob would authenticate using Client Credentials (daemon)
// or a stored Refresh Token. For this scaffold, we'll check if a token is provided via ENV or
// wait for the dispatcher to provide one.
const token = process.env.GRAPH_ACCESS_TOKEN || "SCAFFOLD_TOKEN";

// Start the polling loop
workerService.startPolling(token).catch((err) => {
  console.error("[WebJob] Fatal error in workerService:", err);
  process.exit(1);
});

// --- Graceful Shutdown Protocol ---
// Azure WebJobs creates a file at %WEBJOBS_SHUTDOWN_FILE% when it wants to stop the job.
const shutdownFile = process.env.WEBJOBS_SHUTDOWN_FILE;

if (shutdownFile) {
  console.log(`[WebJob] Listening for shutdown signal at: ${shutdownFile}`);

  const checkShutdown = setInterval(() => {
    if (fs.existsSync(shutdownFile)) {
      console.log(
        "[WebJob] Shutdown signal detected. Initiating graceful shutdown...",
      );
      clearInterval(checkShutdown);

      // Stop the polling loop in the worker service
      workerService.stopPolling();

      // Allow time for current operations to finish (up to stopping_wait_time)
      setTimeout(() => {
        console.log("[WebJob] Graceful shutdown complete. Exiting.");
        process.exit(0);
      }, 2000);
    }
  }, 1000);
} else {
  console.warn(
    "[WebJob] WEBJOBS_SHUTDOWN_FILE env var not set. Graceful shutdown disabled.",
  );
}

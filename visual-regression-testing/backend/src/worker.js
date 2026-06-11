import "dotenv/config";
import { Worker } from "bullmq";
import Redis from "ioredis";
import { processTestRunJob } from "./workers/test.processor.js";
import { initializeBucket } from "./config/storage.js";

await initializeBucket();

const connection = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

const worker = new Worker("test-runs", processTestRunJob, { connection });

worker.on("completed", (job) => {
  console.log(`Job ${job.id} has completed!`);
});

worker.on("failed", (job, err) => {
  console.log(`Job ${job.id} has failed with ${err.message}`);
});

console.log("Worker started successfully. Listening for test runs...");

import { Queue, QueueEvents } from "bullmq";
import Redis from "ioredis";

const connection = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

export const testQueue = new Queue("test-runs", { connection });
export const testQueueEvents = new QueueEvents("test-runs", { connection });

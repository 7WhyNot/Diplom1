import Redis from "ioredis";

const RUN_EVENTS_CHANNEL = "vrt:run-events";

let publisher = null;

function getPublisher() {
  if (!publisher) {
    publisher = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
  }
  return publisher;
}

export async function publishRunEvent(event) {
  await getPublisher().publish(RUN_EVENTS_CHANNEL, JSON.stringify(event));
}

export function subscribeToRunEvents(onEvent) {
  const subscriber = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
  subscriber.subscribe(RUN_EVENTS_CHANNEL);
  subscriber.on("message", (_channel, raw) => {
    try {
      onEvent(JSON.parse(raw));
    } catch {
      // malformed payloads from the bus must never break an open stream
    }
  });
  return () => subscriber.quit().catch(() => {});
}

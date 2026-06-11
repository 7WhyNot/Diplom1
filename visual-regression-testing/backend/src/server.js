import "dotenv/config";
import express from "express";
import cors from "cors";
import router from "./routes/index.js";
import ciRouter from "./routes/ci.routes.js";
import { initializeBucket } from "./config/storage.js";

await initializeBucket();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", router);
app.use("/api/v1/ci", ciRouter);

app.use((err, req, res, _next) => {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  res.status(status).json({ error: message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`API server listening on port ${PORT}`);
});

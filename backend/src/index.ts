import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env, assertAiConfigured } from "./config/env";
import { healthRouter } from "./routes/health";
import { cvRouter } from "./routes/cv";
import { analysisRouter } from "./routes/analysis";
import { authRouter } from "./routes/auth";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { logger } from "./utils/logger";

assertAiConfigured();

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Chrome extension requests send an `Origin: chrome-extension://<id>` header.
      // Allow configured origins, plus no-origin requests (server-to-server / curl / health checks).
      if (!origin || env.corsAllowedOrigins.length === 0 || env.corsAllowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.use("/health", healthRouter);
app.use("/api/cv", cvRouter);
app.use("/api/analysis", analysisRouter);
app.use("/api/auth", authRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  logger.info(`CV Optimizer backend listening on port ${env.port}`, { nodeEnv: env.nodeEnv, aiProvider: env.aiProvider });
});

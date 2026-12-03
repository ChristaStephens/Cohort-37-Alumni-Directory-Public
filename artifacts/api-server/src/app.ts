import express, { type Express, type ErrorRequestHandler } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();
// The managed preview/published reverse proxy is the sole trusted hop.
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use((req, res, next) => {
  // Alumni submissions have their own rate-limited image parser.
  if (req.method === "POST" && /^\/api\/alumni(?:\/rec[A-Za-z0-9]+\/requests)?\/?$/.test(req.path)) {
    next();
  } else express.json({ limit: "32kb" })(req, res, next);
});
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

const requestErrors: ErrorRequestHandler = (error, _req, res, next) => {
  if (error?.type === "entity.too.large") {
    res.status(413).json({ error: "The attachment is too large. Choose an image no larger than 5 MB." });
  } else if (error?.type === "entity.parse.failed") {
    res.status(400).json({ error: "The submission could not be read. Please try again." });
  } else next(error);
};
app.use(requestErrors);

export default app;

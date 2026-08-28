import "dotenv/config";
import http from "node:http";
import compression from "compression";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import { Server } from "socket.io";
import { ZodError } from "zod";
import { rateLimit } from "express-rate-limit";
import { env } from "./config.js";
import { api } from "./routes.js";
import { requireAuth } from "./auth.js";
import { pool } from "./db/client.js";

const app = express(); const server = http.createServer(app);
const origins = env.CORS_ORIGINS.split(",").map(v => v.trim()).filter(Boolean);
app.disable("x-powered-by"); app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } })); app.use(compression()); app.use(cors({ origin: (origin, cb) => cb(null, !origin || origins.includes(origin)), credentials: false })); app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: "draft-8", legacyHeaders: false }));
app.use("/api/v1", api);
app.use((_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found." } }));
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => { if (error instanceof ZodError) return res.status(422).json({ error: { code: "VALIDATION_ERROR", message: "Request validation failed.", details: error.flatten() } }); console.error(error); res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." } }); });
const io = new Server(server, { cors: { origin: origins, methods: ["GET", "POST"] } });
io.use((socket, next) => { const request = socket.request as Request; request.headers.authorization = `Bearer ${socket.handshake.auth.token ?? ""}`; requireAuth(request, { status: () => ({ json: () => undefined }) } as unknown as Response, () => request.auth ? next() : next(new Error("unauthorized"))); });
io.on("connection", socket => { const auth = (socket.request as Request).auth!; socket.join(`user:${auth.id}`); socket.on("trip:join", (tripId: string) => { if (/^[0-9a-f-]{36}$/i.test(tripId)) socket.join(`trip:${tripId}`); }); });
server.listen(env.PORT, () => console.info(`API listening on ${env.PORT}`));
async function shutdown() { io.close(); await pool.end(); server.close(); }
process.on("SIGTERM", shutdown); process.on("SIGINT", shutdown);

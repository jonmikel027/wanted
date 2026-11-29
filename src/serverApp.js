import express from 'express';
import { posterRouter } from './routes/poster.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { userRouter } from "./routes/user.routes.js";
import { errorHandler } from './middlewares/errors.middleware.js';
import { swaggerUi, swaggerSpec } from "./config/swagger.js";

const serverApp = express();

serverApp.use(express.json());

serverApp.use("/posters", posterRouter);
serverApp.use("/auth", authRouter);
serverApp.use("/users", userRouter);
serverApp.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

serverApp.get("/health", (req, res) => {
    res.json({ "status": "server ok" });
});

serverApp.use(errorHandler);


export { serverApp };
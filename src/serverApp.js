import express from 'express';
import cookieParser from 'cookie-parser';

import { posterRouter } from './routes/poster.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { userRouter } from "./routes/user.routes.js";

import { posterViewRouter } from './routes/view.routes/poster.view.routes.js';
import { authViewRouter } from "./routes/view.routes/auth.view.routes.js";

import { errorHandler } from './middlewares/errors.middleware.js';

const serverApp = express();

serverApp.set("view engine", "ejs");
serverApp.set("views", "./src/views");

serverApp.use(express.json());
serverApp.use(express.static("public"));
serverApp.use(express.urlencoded({ extended: false }));
serverApp.use(cookieParser());

serverApp.use("/posters", posterRouter);
serverApp.use("/auth", authRouter);
serverApp.use("/users", userRouter);

serverApp.use("/", posterViewRouter);
serverApp.use("/", authViewRouter);

serverApp.get("/health", (req, res) => {
    res.json({ "status": "server ok" });
});

serverApp.use(errorHandler);


export { serverApp };
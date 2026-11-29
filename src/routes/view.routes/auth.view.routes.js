import { Router } from "express";
import {
    renderLogin,
    submitLogin
} from "../../controllers/view.controllers/auth.view.controller.js";

const authViewRouter = Router();

authViewRouter.get("/login", renderLogin);
authViewRouter.post("/login", submitLogin);

export { authViewRouter };
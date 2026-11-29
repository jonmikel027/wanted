import { Router } from "express";
import { renderHome, renderPosterDetail, submitLead } from "../../controllers/view.controllers/poster.view.controller.js";
import { validatePosterId } from "../../middlewares/validatePosterId.middleware.js";

const posterViewRouter = Router();

posterViewRouter.get("/", renderHome);
posterViewRouter.get("/carteles/:posterId", validatePosterId, renderPosterDetail);
posterViewRouter.post("/carteles/:posterId/pistas", validatePosterId, submitLead);

export { posterViewRouter };
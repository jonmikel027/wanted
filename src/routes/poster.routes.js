import { Router } from "express";
import { validatePosterId } from "../middlewares/validatePosterId.middleware.js";
import { authenticateUser, optionalAuthenticateUser } from "../middlewares/auth.middleware.js";
import { validateLeadId } from "../middlewares/validateLeadId.middleware.js";
import {
    getAllPosters,
    getPosterById,
    postPoster,
    editPoster,
    deletePoster
} from "../controllers/poster.controller.js";
import {
    postLead,
    getPosterLeads,
    deleteLead
} from "../controllers/lead.controller.js"


const posterRouter = Router();

posterRouter.get("/", getAllPosters);
posterRouter.get("/:posterId",optionalAuthenticateUser, validatePosterId, getPosterById);
posterRouter.get("/:posterId/leads", authenticateUser, validatePosterId, getPosterLeads);
posterRouter.post("/", authenticateUser, postPoster);
posterRouter.post("/:posterId/leads", validatePosterId, postLead);
posterRouter.patch("/:posterId", authenticateUser, validatePosterId, editPoster);
posterRouter.delete("/:posterId", authenticateUser, validatePosterId, deletePoster);
posterRouter.delete("/:posterId/leads/:leadId", authenticateUser, validatePosterId, validateLeadId, deleteLead);

export { posterRouter };
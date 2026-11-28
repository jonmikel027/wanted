import { findPosterById, addLeadToPoster, findPosterLeads, deleteLeadFromPoster } from "../services/poster.service.js"
import { hasPosterPermissions } from "../utils/postersPermissions.js";

async function postLead(req, res, next) {

    const posterId = req.params.posterId;

    const poster = await findPosterById(posterId);

    if (!poster) {
        const error = new Error("Cartel no encontrado");
        error.status = 404;
        return next(error);
    }

    if (poster.openTipLine === false) {
        const error = new Error("Este cartel no admite pistas ciudadanas.");
        error.status = 403;
        return next(error);
    }

    const updatedPoster = await addLeadToPoster(posterId, {
        message: req.body.message
    });

    res.status(201).json({ message: "Pista enviada correctamente." });
}

async function getPosterLeads(req, res, next) {

    const posterId = req.params.posterId;

    const poster = await findPosterLeads(posterId);

    if (!poster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(poster.leads);
}

async function deleteLead(req, res, next) {

    const posterId = req.params.posterId;
    const leadId = req.params.leadId;
    const poster = await findPosterById(posterId);

    if (!poster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    if (hasPosterPermissions(req.user, poster) === false) {
        const error = new Error("No tienes permiso para eliminar pistas de este cartel.");
        error.status = 403;
        return next(error);
    }

    const leadsFromPoster = await findPosterLeads(posterId);
    const leadToDelete = leadsFromPoster?.leads.id(leadId);

    if (!leadToDelete) {
        const error = new Error("Pista no encontrada.");
        error.status = 404;
        return next(error);
    }

    const updatedPoster = await deleteLeadFromPoster(posterId, leadId);

    if (!updatedPoster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    res.status(200).json({ message: "Pista eliminada correctamente." });
}

export { postLead, getPosterLeads, deleteLead };

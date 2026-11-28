import { findPosterById, addLeadToPoster, findPosterleads } from "../services/poster.service.js"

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

    const poster = await findPosterleads(posterId);

    if (!poster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(poster.leads);
}

export { postLead, getPosterLeads };

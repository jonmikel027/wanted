import { findPosterById, listAllPosters, addLeadToPoster } from "../../services/poster.service.js";

async function renderHome(req, res) {

    const posters = await listAllPosters();

    res.render("home", { posters });
}

async function renderPosterDetail(req, res, next) {

    const posterId = req.params.posterId;
    const poster = await findPosterById(posterId);

    if (!poster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    res.render("poster-detail", {
        poster,
        leadSent: req.query.pista === "enviada"
    });
}

async function submitLead(req, res, next) {

    const posterId = req.params.posterId;
    const poster = await findPosterById(posterId);

    if (!poster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    if (poster.openTipLine === false) {
        const error = new Error("Este cartel no admite pistas ciudadanas.");
        error.status = 403;
        return next(error);
    }

    await addLeadToPoster(posterId, {
        message: req.body.message
    });

    res.redirect(303, `/carteles/${posterId}?pista=enviada`);
}

export {
    renderHome,
    renderPosterDetail,
    submitLead,
};
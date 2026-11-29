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

    res.render("poster-detail", { poster });
}

export {
    renderHome,
    renderPosterDetail
};
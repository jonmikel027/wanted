import { hasPosterPermissions } from "../utils/postersPermissions.js";
import {
    listAllPosters,
    findPosterById,
    createPoster,
    updatePosterById,
    deletePosterById,
    findPosterLeads
} from "../services/poster.service.js";

async function getAllPosters(req, res) {

    const allPosters = await listAllPosters();

    res.json(allPosters);
}

async function getPosterById(req, res, next) {

    const posterId = req.params.posterId;
    const poster = await findPosterById(posterId);
    const user = req.user;

    if (!poster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    if (!user) {
        return res.json(poster);
    }

    const posterLeads = await findPosterLeads(posterId);

    res.json({ poster, leads: posterLeads });
}

async function postPoster(req, res) {

    const { wantedPerson, photoUrl, info, reward, status, openTipLine } = req.body;

    const newPoster = await createPoster({
        wantedPerson,
        photoUrl,
        info,
        reward,
        status,
        openTipLine,
        createdBy: req.user.userId
    });

    res.status(201).json(newPoster);
}

async function editPoster(req, res, next) {

    const posterToEditId = req.params.posterId;

    const posterToEdit = await findPosterById(posterToEditId);

    if (!posterToEdit) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    if (!hasPosterPermissions(req.user, posterToEdit)) {
        const error = new Error("No tienes permiso para editar este cartel.");
        error.status = 403;
        return next(error);
    }

    const editableFields = ["wantedPerson", "photoUrl", "info", "reward", "status", "openTipLine"];

    const posterNewData = {};

    for (const field of editableFields) {
        if (req.body[field] !== undefined) {
            posterNewData[field] = req.body[field];
        }
    }

    const editedPoster = await updatePosterById(posterToEditId, posterNewData);

    if (!editedPoster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    res.status(200).json(editedPoster);
}

async function deletePoster(req, res, next) {

    const posterToDeleteId = req.params.posterId;

    const posterToDelete = await findPosterById(posterToDeleteId);

    if (!posterToDelete) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    if (!hasPosterPermissions(req.user, posterToDelete)) {
        const error = new Error("No tienes permiso para eliminar este cartel.");
        error.status = 403;
        return next(error);
    }

    const deletedPoster = await deletePosterById(posterToDeleteId);

    if (!deletedPoster) {
        const error = new Error("Cartel no encontrado.");
        error.status = 404;
        return next(error);
    }

    res.status(200).json({ mensaje: "200 Ok. Cartel eliminado." });
}

export {
    getAllPosters,
    getPosterById,
    postPoster,
    editPoster,
    deletePoster
};
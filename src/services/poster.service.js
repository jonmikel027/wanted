import { PosterModel } from "../models/poster.model.js";

async function listAllPosters() {

    const allPosters = await PosterModel.find().select("-leads");
    return allPosters;
}

async function findPosterById(posterId) {

    const foundPoster = await PosterModel.findById(posterId).select("-leads");
    return foundPoster;
}

async function createPoster(posterData) {

    const newPoster = await PosterModel.create(posterData);
    return newPoster;
}

async function updatePosterById(posterId, posterData) {

    const updatedPoster = await PosterModel.findByIdAndUpdate(posterId,
        { $set: posterData },
        { returnDocument: "after", runValidators: true }
    );

    return updatedPoster;
}

async function deletePosterById(posterId) {

    const deletedPoster = await PosterModel.findByIdAndDelete(posterId);
    return deletedPoster;
}

async function addLeadToPoster(posterId, leadData) {

    const updatedPoster = await PosterModel.findByIdAndUpdate(posterId,
        { $push: { leads: leadData } },
        { returnDocument: "after", runValidators: true }
    );
    return updatedPoster;
}

async function findPosterLeads(posterId) {
    const foundPosterLeads = await PosterModel.findById(posterId).select("leads");
    return foundPosterLeads;
}

async function deleteLeadFromPoster(posterId, leadId) {
    const updatedPoster = await PosterModel.findByIdAndUpdate(posterId,
        { $pull: { leads: { _id: leadId } } },
        { returnDocument: "after" }
    );

    return updatedPoster;
}

export {
    listAllPosters,
    findPosterById,
    createPoster,
    updatePosterById,
    deletePosterById,
    addLeadToPoster,
    findPosterLeads,
    deleteLeadFromPoster
};
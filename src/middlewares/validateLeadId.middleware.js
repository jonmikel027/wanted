import mongoose from "mongoose";

function validateLeadId(req, res, next) {

    const leadId = req.params.leadId;

    if (!mongoose.isObjectIdOrHexString(leadId)) {
        const error = new Error("ID de pista no válido.");
        error.status = 400;
        return next(error);
    }

    next();
}

export { validateLeadId };
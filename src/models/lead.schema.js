import mongoose from "mongoose";

const leadSchema = new mongoose.Schema({
    message: {
        type: String,
        maxlength: [500, "La pista no puede superar los 500 caracteres."],
        required: [true, "El mensaje de la pista es obligatorio."],
        trim: true
    }
}, {
    timestamps: { createdAt: true, updatedAt: false }
});

export { leadSchema };
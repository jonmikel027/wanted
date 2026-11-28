import { updateUserStatusById, listAllUsers } from "../services/user.service.js";

async function updateUserStatus(req, res, next) {

    const userId = req.params.userId;
    const isActive = req.body.isActive;

    if (typeof isActive !== "boolean") {
        const error = new Error("El estado del usuario debe ser true o false.");
        error.status = 400;
        return next(error);
    }

    const updatedUser = await updateUserStatusById(userId, isActive);

    if (!updatedUser) {
        const error = new Error("Usuario no encontrado.");
        error.status = 404;
        return next(error);
    }

    res.status(200).json({
        message: "Estado del usuario actualizado.",
        user: {
            _id: updatedUser._id,
            name: updatedUser.name,
            badge: updatedUser.badge,
            isActive: updatedUser.isActive
        }
    });
}

async function getAllUsers(req, res, next) {

    const allUsers = await listAllUsers();

    res.status(200).json(allUsers);
}

export { updateUserStatus, getAllUsers };
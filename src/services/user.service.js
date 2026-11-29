import { UserModel } from "../models/user.model.js";

async function findUserByBadge(badge) {

    const foundUser = await UserModel.findOne({ badge });
    return foundUser;
}

async function findUserById(userId) {
    const foundUser = await UserModel.findById(userId);
    return foundUser;
}

async function createUser(userData) {

    const newUser = await UserModel.create(userData);
    return newUser;
}

async function updateUserStatusById(userId, isActive) {

    const updatedStatus = await UserModel.findByIdAndUpdate(userId,
        { $set: { isActive: isActive } },
        { returnDocument: "after", runValidators: true }
    );

    return updatedStatus;
}

async function listAllUsers() {

    const allUsers = await UserModel.find().select("_id name badge role isActive");
    return allUsers;
}

export {
    findUserByBadge,
    findUserById,
    createUser,
    updateUserStatusById,
    listAllUsers
};
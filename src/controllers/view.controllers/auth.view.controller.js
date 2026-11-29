import { loginUser } from "../../services/auth.service.js";

async function renderLogin(req, res) {
    res.render("login", { error: null });
}

async function submitLogin(req, res, next) {

    try {
        const { token } = await loginUser({
            badge: req.body.badge,
            password: req.body.password
        });

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/"
        });

        res.redirect(303, "/");
    } catch (error) {
        if (error.status === 400 ||
            error.status === 401 ||
            error.status === 403) {

            return res.status(error.status).render("login", {
                error: error.message
            });
        }

        return next(error);
    }
}

export { renderLogin, submitLogin };
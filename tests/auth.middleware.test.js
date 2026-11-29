import { beforeEach, test, expect, vi } from "vitest";
import jwt from "jsonwebtoken";
import { findUserById } from "../src/services/user.service.js";
import {
    authenticateUser,
    optionalAuthenticateUser
} from "../src/middlewares/auth.middleware.js";

vi.mock("jsonwebtoken", () => ({
    default: { verify: vi.fn() }
}));

vi.mock("../src/services/user.service.js", () => ({
    findUserById: vi.fn()
}));

beforeEach(() => {
    vi.resetAllMocks();
});

function createRequest(authorization) {
    return {
        headers: authorization === undefined ? {} : { authorization }
    };
}

function expectError(next, status, message) {
    expect(next).toHaveBeenCalledTimes(1);

    const error = next.mock.calls[0][0];

    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(status);
    expect(error.message).toBe(message);
}

test("rechazar una petición sin token", async () => {
    const req = createRequest();
    const next = vi.fn();

    await authenticateUser(req, {}, next);

    expectError(next, 401, "Inicia sesión antes de continuar.");
    expect(findUserById).not.toHaveBeenCalled();
});

test("rechazar un formato de autorización incorrecto", async () => {
    const req = createRequest("Basic token");
    const next = vi.fn();

    await authenticateUser(req, {}, next);

    expectError(next, 401, "Formato de autorización no válido.");
    expect(jwt.verify).not.toHaveBeenCalled();
});

test("rechazar un token inválido", async () => {
    jwt.verify.mockImplementation(() => {
        throw new Error("invalid token");
    });

    const req = createRequest("Bearer token-invalido");
    const next = vi.fn();

    await authenticateUser(req, {}, next);

    expectError(next, 401, "Token no válido.");
    expect(findUserById).not.toHaveBeenCalled();
});

test("rechazar un token caducado", async () => {
    jwt.verify.mockImplementation(() => {
        const error = new Error("expired");
        error.name = "TokenExpiredError";
        throw error;
    });

    const req = createRequest("Bearer token-caducado");
    const next = vi.fn();

    await authenticateUser(req, {}, next);

    expectError(
        next,
        401,
        "La sesión ha caducado. Inicia sesión de nuevo."
    );
});

test("rechazar un token de una cuenta inexistente", async () => {
    jwt.verify.mockReturnValue({ userId: "agente-001" });
    findUserById.mockResolvedValue(null);

    const req = createRequest("Bearer token");
    const next = vi.fn();

    await authenticateUser(req, {}, next);

    expectError(next, 401, "La cuenta asociada al token ya no existe.");
    expect(req.user).toBeUndefined();
});

test("rechazar una cuenta desactivada", async () => {
    jwt.verify.mockReturnValue({ userId: "agente-001" });
    findUserById.mockResolvedValue({
        _id: "agente-001",
        role: "user",
        isActive: false
    });

    const req = createRequest("Bearer token");
    const next = vi.fn();

    await authenticateUser(req, {}, next);

    expectError(next, 403, "La cuenta está desactivada.");
    expect(req.user).toBeUndefined();
});

test("autenticar una cuenta activa y rellenar req.user", async () => {
    jwt.verify.mockReturnValue({ userId: "agente-001" });
    findUserById.mockResolvedValue({
        _id: "agente-001",
        role: "user",
        isActive: true
    });

    const req = createRequest("Bearer token");
    const next = vi.fn();

    await authenticateUser(req, {}, next);

    expect(findUserById).toHaveBeenCalledWith("agente-001");
    expect(req.user).toEqual({
        userId: "agente-001",
        role: "user"
    });
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
});

test("permitir una petición anónima con autenticación opcional", async () => {
    const req = createRequest();
    const next = vi.fn();

    await optionalAuthenticateUser(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
    expect(jwt.verify).not.toHaveBeenCalled();
    expect(findUserById).not.toHaveBeenCalled();
    expect(req.user).toBeUndefined();
});

test("autenticar un token válido con autenticación opcional", async () => {
    jwt.verify.mockReturnValue({ userId: "agente-001" });
    findUserById.mockResolvedValue({
        _id: "agente-001",
        role: "user",
        isActive: true
    });

    const req = createRequest("Bearer token");
    const next = vi.fn();

    await optionalAuthenticateUser(req, {}, next);

    expect(req.user).toEqual({
        userId: "agente-001",
        role: "user"
    });
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
});

test("rechazar un token inválido con autenticación opcional", async () => {
    jwt.verify.mockImplementation(() => {
        throw new Error("invalid token");
    });

    const req = createRequest("Bearer token-invalido");
    const next = vi.fn();

    await optionalAuthenticateUser(req, {}, next);

    expectError(next, 401, "Token no válido.");
    expect(req.user).toBeUndefined();
});
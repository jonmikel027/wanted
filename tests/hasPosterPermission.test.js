import { test, expect } from "vitest";
import { hasPosterPermissions } from "../src/utils/postersPermissions.js";

const poster = { createdBy: "agente-001" };

test("permitir al administrador gestionar un cartel ajeno", () => {
    const user = { userId: "admin-001", role: "admin" };

    expect(hasPosterPermissions(user, poster)).toBe(true);
});

test("permitir al creador gestionar su cartel", () => {
    const user = { userId: "agente-001", role: "user" };

    expect(hasPosterPermissions(user, poster)).toBe(true);
});

test("rechazar a un agente que no es el creador", () => {
    const user = { userId: "agente-002", role: "user" };

    expect(hasPosterPermissions(user, poster)).toBe(false);
});
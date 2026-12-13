import { afterEach, beforeEach, describe, expect, it } from "vitest";
import jwt from "jsonwebtoken";
import { generateToken } from "../../utils/jwt.js";

describe("generateToken", () => {
    const originalSecret = process.env.JWT_SECRET;

    beforeEach(() => {
        process.env.JWT_SECRET = "test-secret-key";
    });

    afterEach(() => {
        if (originalSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = originalSecret;
        }
    });

    it("creates a valid JWT containing user id and role", () => {
        const user = { _id: "507f1f77bcf86cd799439011", role: "admin" };
        const token = generateToken(user);

        expect(typeof token).toBe("string");

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        expect(decoded.id).toBe(user._id);
        expect(decoded.role).toBe(user.role);
        expect(decoded.exp).toBeDefined();
    });

    it("throws when JWT_SECRET is missing", () => {
        delete process.env.JWT_SECRET;
        const user = { _id: "507f1f77bcf86cd799439011", role: "user" };

        expect(() => generateToken(user)).toThrow();
    });
});
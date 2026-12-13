import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { auth, authorizeRole, authAdmin } from "../../middlewares/auth.js";
import { AppError } from "../../utils/AppError.js";

describe("auth middleware", () => {
    const originalSecret = env.JWT_SECRET;

    beforeEach(() => {
        env.JWT_SECRET = "test-secret-key";
        vi.restoreAllMocks();
    });

    afterEach(() => {
        env.JWT_SECRET = originalSecret;
    });

    it("attaches decoded user payload to req.userData and calls next for a valid Bearer token", () => {
        const payload = { _id: "123", role: "user" };
        vi.spyOn(jwt, "verify").mockReturnValue(payload);

        const req = { headers: { authorization: "Bearer valid.jwt.token" } };
        const res = {};
        const next = vi.fn();

        auth(req, res, next);

        expect(jwt.verify).toHaveBeenCalledWith("valid.jwt.token", "test-secret-key");
        expect(req.userData).toEqual(payload);
        expect(next).toHaveBeenCalledTimes(1);
    });

    it("throws 401 AppError when authorization header is missing or malformed", () => {
        const req = { headers: {} };
        const res = {};
        const next = vi.fn();

        expect(() => auth(req, res, next)).toThrow(AppError);
        try {
            auth(req, res, next);
        } catch (err) {
            expect(err.status).toBe(401);
            expect(err.type).toBe("auth");
        }
        expect(next).not.toHaveBeenCalled();
    });

    it("throws 401 AppError when jwt.verify fails", () => {
        vi.spyOn(jwt, "verify").mockImplementation(() => {
            throw new Error("invalid signature");
        });

        const req = { headers: { authorization: "Bearer bad.token" } };
        const res = {};
        const next = vi.fn();

        expect(() => auth(req, res, next)).toThrow(AppError);
        try {
            auth(req, res, next);
        } catch (err) {
            expect(err.status).toBe(401);
            expect(err.type).toBe("auth");
        }
        expect(next).not.toHaveBeenCalled();
    });
});

describe("authorizeRole and authAdmin middlewares", () => {
    it("calls next when user role is allowed by authorizeRole", () => {
        const middleware = authorizeRole("admin", "manager");
        const req = { userData: { _id: "1", role: "manager" } };
        const res = {};
        const next = vi.fn();

        middleware(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });

    it("throws 403 AppError when user role is not allowed", () => {
        const middleware = authorizeRole("admin");
        const req = { userData: { _id: "1", role: "user" } };
        const res = {};
        const next = vi.fn();

        expect(() => middleware(req, res, next)).toThrow(AppError);
        try {
            middleware(req, res, next);
        } catch (err) {
            expect(err.status).toBe(403);
            expect(err.type).toBe("auth");
        }
        expect(next).not.toHaveBeenCalled();
    });

    it("allows admin and blocks non-admin in authAdmin", () => {
        const adminReq = { userData: { _id: "1", role: "admin" } };
        const userReq = { userData: { _id: "2", role: "user" } };
        const res = {};
        const adminNext = vi.fn();
        const userNext = vi.fn();

        authAdmin(adminReq, res, adminNext);
        expect(adminNext).toHaveBeenCalledTimes(1);

        expect(() => authAdmin(userReq, res, userNext)).toThrow(AppError);
        try {
            authAdmin(userReq, res, userNext);
        } catch (err) {
            expect(err.status).toBe(403);
            expect(err.type).toBe("auth");
        }
        expect(userNext).not.toHaveBeenCalled();
    });
});
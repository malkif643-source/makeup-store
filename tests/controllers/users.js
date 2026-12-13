import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../models/users.js", () => ({
    default: {
        findOne: vi.fn(),
        findById: vi.fn(),
        create: vi.fn(),
    },
}));

vi.mock("../../utils/jwt.js", () => ({
    generateToken: vi.fn(() => "mock-jwt-token"),
}));

import User from "../../models/users.js";
import { generateToken } from "../../utils/jwt.js";
import { register, login, updatePassword } from "../../controllers/users.js";

describe("users controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // --- register ---

    it("throws 409 AppError when email already exists during register", async () => {
        User.findOne.mockResolvedValue({ _id: "1", email: "a@test.com" });

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await expect(
            register({ body: { email: "a@test.com", password: "123" } }, res, vi.fn())
        ).rejects.toMatchObject({
            message: "email already in use",
            status: 409,
        });

        expect(User.create).not.toHaveBeenCalled();
    });

    it("creates a user with role user and returns 201 with user and token", async () => {
        User.findOne.mockResolvedValue(null);
        const createdUser = { _id: "1", email: "new@test.com", role: "user" };
        User.create.mockResolvedValue(createdUser);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await register(
            { body: { email: "new@test.com", password: "123", fullName: "Test" } },
            res,
            vi.fn()
        );

        expect(User.create).toHaveBeenCalledWith({
            email: "new@test.com",
            password: "123",
            fullName: "Test",
            role: "user",
        });
        expect(generateToken).toHaveBeenCalledWith(createdUser);
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            user: createdUser,
            token: "mock-jwt-token",
        });
    });

    it("propagates error when User.create rejects", async () => {
        User.findOne.mockResolvedValue(null);
        User.create.mockRejectedValue(new Error("DB error"));

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await expect(
            register({ body: { email: "err@test.com", password: "123" } }, res, vi.fn())
        ).rejects.toThrow("DB error");
    });

    // --- login ---

    it("throws 401 AppError when user is not found during login", async () => {
        User.findOne.mockResolvedValue(null);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await expect(
            login({ body: { email: "missing@test.com", password: "123" } }, res, vi.fn())
        ).rejects.toMatchObject({
            message: "invalid email or password",
            status: 401,
        });
    });

    it("throws 401 AppError when password does not match during login", async () => {
        const mockUser = {
            _id: "1",
            email: "user@test.com",
            comparePassword: vi.fn().mockResolvedValue(false),
        };
        User.findOne.mockResolvedValue(mockUser);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await expect(
            login({ body: { email: "user@test.com", password: "wrong" } }, res, vi.fn())
        ).rejects.toMatchObject({
            message: "invalid email or password",
            status: 401,
        });

        expect(mockUser.comparePassword).toHaveBeenCalledWith("wrong");
    });

    it("returns user and token when login credentials are valid", async () => {
        const mockUser = {
            _id: "1",
            email: "user@test.com",
            comparePassword: vi.fn().mockResolvedValue(true),
        };
        User.findOne.mockResolvedValue(mockUser);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await login({ body: { email: "user@test.com", password: "123" } }, res, vi.fn());

        expect(mockUser.comparePassword).toHaveBeenCalledWith("123");
        expect(generateToken).toHaveBeenCalledWith(mockUser);
        expect(res.json).toHaveBeenCalledWith({
            user: mockUser,
            token: "mock-jwt-token",
        });
    });

    // --- updatePassword ---

    it("throws 404 AppError when user is not found during updatePassword", async () => {
        User.findById.mockResolvedValue(null);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await expect(
            updatePassword(
                { body: { id: "507f1f77bcf86cd799439011", currentPassword: "old", newPassword: "new" } },
                res,
                vi.fn()
            )
        ).rejects.toMatchObject({
            message: "user not found",
            status: 404,
        });
    });

    it("throws 401 AppError when currentPassword is invalid during updatePassword", async () => {
        const mockUser = {
            _id: "507f1f77bcf86cd799439011",
            password: "hashed-password",
            comparePassword: vi.fn().mockResolvedValue(false),
            save: vi.fn(),
        };
        User.findById.mockResolvedValue(mockUser);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await expect(
            updatePassword(
                { body: { id: mockUser._id, currentPassword: "wrong", newPassword: "new" } },
                res,
                vi.fn()
            )
        ).rejects.toMatchObject({
            message: "invalid current password",
            status: 401,
        });

        expect(mockUser.save).not.toHaveBeenCalled();
    });

    it("updates password, calls save, and returns success message", async () => {
        const mockUser = {
            _id: "507f1f77bcf86cd799439011",
            password: "old-password",
            comparePassword: vi.fn().mockResolvedValue(true),
            save: vi.fn().mockResolvedValue(undefined),
        };
        User.findById.mockResolvedValue(mockUser);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await updatePassword(
            { body: { id: mockUser._id, currentPassword: "old-password", newPassword: "new-password" } },
            res,
            vi.fn()
        );

        expect(mockUser.password).toBe("new-password");
        expect(mockUser.save).toHaveBeenCalledTimes(1);
        expect(res.json).toHaveBeenCalledWith({ message: "password updated successfully" });
    });
});
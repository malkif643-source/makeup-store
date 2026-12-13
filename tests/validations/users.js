import { describe, expect, it } from "vitest";
import {
    signInSchema,
    registerSchema,
    updatePasswordSchema,
} from "../../validations/users.js";

const validRegisterData = {
    fullName: "Dana Levi",
    email: "dana@example.com",
    password: "password123",
    repeatPassword: "password123",
    phone: "050-1234567",
    address: {
        street: "Jabotinsky",
        houseNumber: "5",
        city: "Bnei Brak",
        zipCode: "",
    },
};

describe("user validations", () => {
    it("validates signInSchema for valid and invalid inputs", () => {
        expect(
            signInSchema.validate({ email: "user@example.com", password: "123" }).error
        ).toBeUndefined();
        expect(signInSchema.validate({ email: "not-an-email", password: "123" }).error).toBeDefined();
        expect(signInSchema.validate({ email: "user@example.com" }).error).toBeDefined();
    });

    it("validates registerSchema and applies default role", () => {
        const { error, value } = registerSchema.validate(validRegisterData);

        expect(error).toBeUndefined();
        expect(value.role).toBe("user");
    });

    it("rejects registerSchema when passwords do not match or phone/email is invalid", () => {
        expect(
            registerSchema.validate({ ...validRegisterData, repeatPassword: "different" }).error
        ).toBeDefined();
        expect(
            registerSchema.validate({ ...validRegisterData, phone: "12345" }).error
        ).toBeDefined();
        expect(
            registerSchema.validate({ ...validRegisterData, email: "bad-email" }).error
        ).toBeDefined();
    });

    it("validates updatePasswordSchema for matching and non-matching passwords", () => {
        expect(
            updatePasswordSchema.validate({ password: "newpassword", repeatPassword: "newpassword" }).error
        ).toBeUndefined();
        expect(
            updatePasswordSchema.validate({ password: "newpassword", repeatPassword: "wrong" }).error
        ).toBeDefined();
        expect(
            updatePasswordSchema.validate({ password: "123", repeatPassword: "123" }).error
        ).toBeDefined();
    });
});
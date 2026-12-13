import { describe, expect, it, vi } from "vitest";
import { AppError } from "../../utils/AppError.js";
import { errorHandler, pathNotFound } from "../../middlewares/errors.js";

describe("errors middlewares", () => {
    it("pathNotFound throws a 404 AppError with url and method", () => {
        const req = { url: "/missing", method: "GET" };

        expect(() => pathNotFound(req, {}, vi.fn())).toThrowError(
            expect.objectContaining({
                message: "/missing GET is not found",
                status: 404,
                type: "page-not-found",
            })
        );
    });

    it("errorHandler returns status and json error payload", () => {
        const jsonMock = vi.fn();
        const statusMock = vi.fn().mockReturnValue({ json: jsonMock });
        const res = { status: statusMock };
        const err = new AppError("Invalid input", 400, "validation-error");

        errorHandler(err, {}, res, vi.fn());

        expect(statusMock).toHaveBeenCalledWith(400);
        expect(jsonMock).toHaveBeenCalledWith({
            error: { msg: "Invalid input", type: "validation-error" },
        });
    });

    it("errorHandler falls back to 500 for plain errors", () => {
        const jsonMock = vi.fn();
        const statusMock = vi.fn().mockReturnValue({ json: jsonMock });
        const res = { status: statusMock };

        errorHandler(new Error("Crash"), {}, res, vi.fn());

        expect(statusMock).toHaveBeenCalledWith(500);
        expect(jsonMock).toHaveBeenCalledWith({
            error: { msg: "Crash", type: "server error" },
        });
    });
});
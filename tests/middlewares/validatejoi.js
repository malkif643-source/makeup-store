import { describe, expect, it, vi } from "vitest";
import Joi from "joi";
import { validateBody } from "../../middlewares/validatejoi.js";

describe("validateBody middleware", () => {
    const schema = Joi.object({
        name: Joi.string().trim().lowercase().required(),
        count: Joi.number().integer().positive().default(1),
    });

    it("normalizes req.body and calls next when input is valid", () => {
        const middleware = validateBody(schema);
        const req = { body: { name: "  BOOK  " } };
        const next = vi.fn();

        middleware(req, {}, next);

        expect(req.body).toEqual({ name: "book", count: 1 });
        expect(next).toHaveBeenCalledOnce();
    });

    it("throws 400 AppError when validation fails", () => {
        const middleware = validateBody(schema);
        const req = { body: { name: "Book", count: -5 } };

        expect(() => middleware(req, {}, vi.fn())).toThrowError(
            expect.objectContaining({
                status: 400,
                type: "validation-error",
            })
        );
    });
});
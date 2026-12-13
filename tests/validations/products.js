import { describe, expect, it } from "vitest";
import { productSchema } from "../../validations/products.js";

describe("productSchema", () => {
    it("accepts a valid product and applies defaults", () => {
        const { error, value } = productSchema.validate({
            name: "CHAIR",
            price: 25,
        });

        expect(error).toBeUndefined();
        expect(value).toEqual({
            name: "chair",
            price: 25,
            stockQuantity: 0,
        });
    });

    it("accepts a valid product with custom stockQuantity", () => {
        const { error, value } = productSchema.validate({
            name: "Desk",
            price: 120,
            stockQuantity: 5,
        });

        expect(error).toBeUndefined();
        expect(value.stockQuantity).toBe(5);
    });

    it("rejects missing name or non-positive price and stockQuantity", () => {
        expect(productSchema.validate({ price: 25 }).error).toBeDefined();
        expect(productSchema.validate({ name: "Chair", price: 0 }).error).toBeDefined();
        expect(productSchema.validate({ name: "Chair", price: -10 }).error).toBeDefined();
        expect(
            productSchema.validate({ name: "Chair", price: 10, stockQuantity: -2 }).error
        ).toBeDefined();
        expect(
            productSchema.validate({ name: "Chair", price: 10, stockQuantity: 1.5 }).error
        ).toBeDefined();
    });
});
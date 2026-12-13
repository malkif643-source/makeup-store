import { describe, expect, it } from "vitest";
import { orderSchema } from "../../validations/orders.js";

const validId = "507f1f77bcf86cd799439011";
const validProductId = "507f1f77bcf86cd799439022";

const baseValidOrder = {
    userId: validId,
    shippingAddress: {
        street: "Herzl",
        houseNumber: "12",
        city: "Bnei Brak",
    },
    items: [
        {
            productId: validProductId,
            quantity: 2,
        },
    ],
};

describe("orderSchema", () => {
    it("accepts a valid order", () => {
        const { error, value } = orderSchema.validate(baseValidOrder);

        expect(error).toBeUndefined();
        expect(value.items).toHaveLength(1);
    });

    it("accepts valid paymentStatus values", () => {
        expect(
            orderSchema.validate({ ...baseValidOrder, paymentStatus: "שולם" }).error
        ).toBeUndefined();
        expect(
            orderSchema.validate({ ...baseValidOrder, paymentStatus: "ממתין לאישור" }).error
        ).toBeUndefined();
    });

    it("rejects invalid ids, empty items, invalid quantity, or bad paymentStatus", () => {
        expect(orderSchema.validate({ ...baseValidOrder, userId: "123" }).error).toBeDefined();
        expect(orderSchema.validate({ ...baseValidOrder, items: [] }).error).toBeDefined();
        expect(
            orderSchema.validate({
                ...baseValidOrder,
                items: [{ productId: validProductId, quantity: 0 }],
            }).error
        ).toBeDefined();
        expect(
            orderSchema.validate({
                ...baseValidOrder,
                shippingAddress: { street: "Herzl", city: "Bnei Brak" },
            }).error
        ).toBeDefined();
        expect(
            orderSchema.validate({ ...baseValidOrder, paymentStatus: "בוטל" }).error
        ).toBeDefined();
    });
});
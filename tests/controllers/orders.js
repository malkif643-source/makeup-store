import { beforeEach, describe, expect, it, vi } from "vitest";
import Order from "../../models/orders.js";
import Product from "../../models/products.js";
import {
    getAllOrders,
    getOrderById,
    addOrder,
    updateOrder,
    deleteOrder,
} from "../../controllers/orders.js";

describe("orders controller", () => {
    const originals = {
        find: Order.find,
        findById: Order.findById,
        findByIdAndUpdate: Order.findByIdAndUpdate,
        findByIdAndDelete: Order.findByIdAndDelete,
        countDocuments: Order.countDocuments,
        productFind: Product.find,
    };

    beforeEach(() => {
        Order.find = vi.fn();
        Order.findById = vi.fn();
        Order.findByIdAndUpdate = vi.fn();
        Order.findByIdAndDelete = vi.fn();
        Order.countDocuments = vi.fn();
        Product.find = vi.fn();
    });

    it("throws 404 when getOrderById receives an invalid id", async () => {
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(getOrderById({ params: { id: "not-valid" } }, res, vi.fn())).rejects.toMatchObject({ status: 404 });
        expect(Order.findById).not.toHaveBeenCalled();
    });

    it("returns the order when getOrderById finds it", async () => {
        const mockOrder = { _id: "507f1f77bcf86cd799439011", totalAmount: 150 };
        const secondPopulate = vi.fn().mockResolvedValue(mockOrder);
        const firstPopulate = vi.fn().mockReturnValue({ populate: secondPopulate });
        Order.findById.mockReturnValue({ populate: firstPopulate });

        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await getOrderById({ params: { id: mockOrder._id } }, res, vi.fn());

        expect(Order.findById).toHaveBeenCalledWith(mockOrder._id);
        expect(res.json).toHaveBeenCalledWith(mockOrder);
    });

    it("throws 404 when getOrderById does not find an order", async () => {
        const secondPopulate = vi.fn().mockResolvedValue(null);
        const firstPopulate = vi.fn().mockReturnValue({ populate: secondPopulate });
        Order.findById.mockReturnValue({ populate: firstPopulate });

        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(getOrderById({ params: { id: "507f1f77bcf86cd799439011" } }, res, vi.fn())).rejects.toMatchObject({ status: 404 });
    });

    it("throws 404 when deleteOrder receives an invalid id", async () => {
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(deleteOrder({ params: { id: "not-valid" } }, res, vi.fn())).rejects.toMatchObject({ status: 404 });
        expect(Order.findByIdAndDelete).not.toHaveBeenCalled();
    });

    it("throws 404 when deleteOrder does not find an order", async () => {
        Order.findByIdAndDelete.mockResolvedValue(null);
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(deleteOrder({ params: { id: "507f1f77bcf86cd799439011" } }, res, vi.fn())).rejects.toMatchObject({ status: 404 });
    });

    it("returns 204 when deleteOrder deletes an existing order", async () => {
        const deletedOrder = { _id: "507f1f77bcf86cd799439011", totalAmount: 100 };
        Order.findByIdAndDelete.mockResolvedValue(deletedOrder);
        const sendMock = vi.fn();
        const res = { status: vi.fn().mockReturnValue({ send: sendMock }), json: vi.fn() };

        await deleteOrder({ params: { id: deletedOrder._id } }, res, vi.fn());

        expect(Order.findByIdAndDelete).toHaveBeenCalledWith(deletedOrder._id);
        expect(res.status).toHaveBeenCalledWith(204);
        expect(sendMock).toHaveBeenCalledTimes(1);
    });

    it("throws 404 when updateOrder receives an invalid id", async () => {
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(updateOrder({ params: { id: "not-valid" }, body: {} }, res, vi.fn())).rejects.toMatchObject({ status: 404 });
        expect(Order.findByIdAndUpdate).not.toHaveBeenCalled();
    });

    it("throws 404 when updateOrder does not find an order", async () => {
        Order.findByIdAndUpdate.mockResolvedValue(null);
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(
            updateOrder({ params: { id: "507f1f77bcf86cd799439011" }, body: { orderStatus: "נשלחה" } }, res, vi.fn())
        ).rejects.toMatchObject({ status: 404 });
    });

    it("returns the updated order when updateOrder succeeds", async () => {
        const updatedOrder = { _id: "507f1f77bcf86cd799439011", orderStatus: "נשלחה", totalAmount: 100 };
        Order.findByIdAndUpdate.mockResolvedValue(updatedOrder);
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };

        await updateOrder({ params: { id: updatedOrder._id }, body: { orderStatus: "נשלחה" } }, res, vi.fn());

        expect(Order.findByIdAndUpdate).toHaveBeenCalledWith(
            updatedOrder._id,
            { orderStatus: "נשלחה" },
            { new: true, runValidators: true }
        );
        expect(res.json).toHaveBeenCalledWith(updatedOrder);
    });

    it("throws 400 when addOrder has no items", async () => {
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(addOrder({ body: { userId: "507f1f77bcf86cd799439012", items: [] } }, res, vi.fn())).rejects.toMatchObject({ status: 400 });
    });

    it("throws 404 when product in addOrder is not found", async () => {
        Product.find.mockResolvedValue([]);
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(
            addOrder(
                {
                    body: {
                        userId: "507f1f77bcf86cd799439012",
                        items: [{ productId: "507f1f77bcf86cd799439099", quantity: 1 }],
                    },
                },
                res,
                vi.fn()
            )
        ).rejects.toMatchObject({ status: 404 });
    });

    it("returns paginated orders and total count with default query values", async () => {
        const mockOrders = [{ _id: "1", totalAmount: 100 }];
        const limitMock = vi.fn().mockResolvedValue(mockOrders);
        const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
        const populateMock = vi.fn().mockReturnValue({ skip: skipMock });
        Order.find.mockReturnValue({ populate: populateMock });
        Order.countDocuments.mockResolvedValue(1);

        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await getAllOrders({ query: {} }, res, vi.fn());

        expect(skipMock).toHaveBeenCalledWith(0);
        expect(limitMock).toHaveBeenCalledWith(10);
        expect(res.json).toHaveBeenCalledWith({ data: mockOrders, total: 1 });
    });

    it("calculates skip correctly for a custom page and limit", async () => {
        const mockOrders = [{ _id: "2", totalAmount: 200 }];
        const limitMock = vi.fn().mockResolvedValue(mockOrders);
        const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
        const populateMock = vi.fn().mockReturnValue({ skip: skipMock });
        Order.find.mockReturnValue({ populate: populateMock });
        Order.countDocuments.mockResolvedValue(15);

        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await getAllOrders({ query: { page: 3, limit: 5 } }, res, vi.fn());

        expect(skipMock).toHaveBeenCalledWith(10);
        expect(limitMock).toHaveBeenCalledWith(5);
        expect(res.json).toHaveBeenCalledWith({ data: mockOrders, total: 15 });
    });

    it("throws 400 when page or limit is invalid in getAllOrders", async () => {
        const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        await expect(getAllOrders({ query: { page: 0, limit: 10 } }, res, vi.fn())).rejects.toMatchObject({ status: 400 });
    });

    it("restores original methods after tests", () => {
        Order.find = originals.find;
        Order.findById = originals.findById;
        Order.findByIdAndUpdate = originals.findByIdAndUpdate;
        Order.findByIdAndDelete = originals.findByIdAndDelete;
        Order.countDocuments = originals.countDocuments;
        Product.find = originals.productFind;
        expect(true).toBe(true);
    });
});
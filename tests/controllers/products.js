import { vi } from "vitest";

vi.mock("../../models/products.js", () => ({
default: Object.assign(vi.fn(),{
find: vi.fn(),
findById: vi.fn(),
findByIdAndUpdate: vi.fn(),
findByIdAndDelete: vi.fn(),
}),
}));
import Product from "../../models/products.js"
import { getAllProducts, getProductById, addProduct, updateProduct, deleteProduct } from "../../controllers/products.js";
import { beforeEach, describe, expect, it } from "vitest";

describe("products controller", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns 404 when getProductById receives an invalid id", async () => {
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await getProductById({ params: { id: "not-valid" } }, res, vi.fn());

        expect(Product.findById).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(404);
    });

    it("returns 200 and the product when getProductById finds it", async () => {
        const mockProduct = { _id: "507f1f77bcf86cd799439011", name: "Lipstick" };
        Product.findById.mockResolvedValue(mockProduct);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await getProductById({ params: { id: mockProduct._id } }, res, vi.fn());

        expect(Product.findById).toHaveBeenCalledWith(mockProduct._id);
        expect(res.json).toHaveBeenCalledWith({ product: mockProduct });
    });
    it("returns 404 when getProductById does not find a product", async () => {
        Product.findById.mockResolvedValue(null);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await getProductById({ params: { id: "507f1f77bcf86cd799439011" } }, res, vi.fn());

        expect(Product.findById).toHaveBeenCalledWith("507f1f77bcf86cd799439011");
        expect(res.status).toHaveBeenCalledWith(404);
    });
    it("returns 404 when deleteProduct does not find a product", async () => {
        Product.findByIdAndDelete.mockResolvedValue(null);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await deleteProduct({ body: { id: "507f1f77bcf86cd799439011" } }, res, vi.fn());

        expect(Product.findByIdAndDelete).toHaveBeenCalledWith("507f1f77bcf86cd799439011");
        expect(res.status).toHaveBeenCalledWith(404);
    });
    it("returns 204 when deleteProduct deletes an existing product", async () => {
        const deletedProduct = { _id: "507f1f77bcf86cd799439011", name: "Item" };
        Product.findByIdAndDelete.mockResolvedValue(deletedProduct);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await deleteProduct({ body: { id: deletedProduct._id } }, res, vi.fn());

        expect(Product.findByIdAndDelete).toHaveBeenCalledWith(deletedProduct._id);
        expect(res.status).toHaveBeenCalledWith(204);
    });
    it("returns 404 when deleteProduct receives an invalid id", async () => {
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await deleteProduct({ body: { id: "not-valid" } }, res, vi.fn());

        expect(Product.findByIdAndDelete).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(404);
    });
    it("returns 404 when updateProduct receives an invalid id", async () => {
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await updateProduct({ params: { id: "not-valid" }, body: {} }, res, vi.fn());

        expect(Product.findByIdAndUpdate).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(404);
    });

    it("returns 404 when updateProduct does not find a product", async () => {
        Product.findByIdAndUpdate.mockResolvedValue(null);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await updateProduct(
            { params: { id: "507f1f77bcf86cd799439011" }, body: { x: { price: 50 }, y: "newCat" } },
            res,
            vi.fn()
        );

        expect(Product.findByIdAndUpdate).toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(404);
    });

    it("returns the updated product when updateProduct succeeds", async () => {
        const updatedProduct = {
            _id: "507f1f77bcf86cd799439011",
            name: "Item",
            price: 50,
            categories: ["newCat"],
        };
        Product.findByIdAndUpdate.mockResolvedValue(updatedProduct);

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await updateProduct(
            { params: { id: updatedProduct._id }, body: { x: { price: 50 }, y: "newCat" } },
            res,
            vi.fn()
        );

        expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(
            updatedProduct._id,
            {
                $set: { price: 50 },
                $addToSet: { categories: "newCat" },
            },
            { new: true }
        );
        expect(res.json).toHaveBeenCalledWith(updatedProduct);
    });
    it("creates a new product, calls save, and returns status 201", async () => {
        const save = vi.fn().mockResolvedValue(undefined);
        Product.mockImplementation(function (data) {
            Object.assign(this, data, { save });
        });

        const body = { name: "Item", price: 100 };
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await addProduct({ body }, res, vi.fn());

        expect(Product).toHaveBeenCalledWith(body);
        expect(save).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining(body));
    });

    it("returns the saved product fields in the 201 response", async () => {
        const save = vi.fn().mockResolvedValue(undefined);
        Product.mockImplementation(function (data) {
            Object.assign(this, data, { save, _id: "507f1f77bcf86cd799439011" });
        });

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await addProduct({ body: { name: "Book", price: 30 } }, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ _id: "507f1f77bcf86cd799439011", name: "Book" })
        );
    });

    it("returns status 500 when save rejects with an error", async () => {
        const save = vi.fn().mockRejectedValue(new Error("DB save error"));
        Product.mockImplementation(function (data) {
            Object.assign(this, data, { save });
        });

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await addProduct({ body: { name: "Item" } }, res, vi.fn());

        expect(save).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(500);
    });
    it("returns paginated products and total count with default query values", async () => {
        const mockProducts = [{ _id: "1", name: "Item 1" }];
        const limitMock = vi.fn().mockResolvedValue(mockProducts);
        const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
        const countMock = vi.fn().mockResolvedValue(1);

        Product.find
            .mockReturnValueOnce({ skip: skipMock })
            .mockReturnValueOnce({ countDocuments: countMock });

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await getAllProducts({ query: {} }, res, vi.fn());

        expect(skipMock).toHaveBeenCalledWith(0);
        expect(limitMock).toHaveBeenCalledWith(10);
        expect(res.json).toHaveBeenCalledWith({ data: mockProducts, total: 1 });
    });

    it("calculates skip correctly for a custom page and limit", async () => {
        const mockProducts = [{ _id: "2", name: "Item 2" }];
        const limitMock = vi.fn().mockResolvedValue(mockProducts);
        const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
        const countMock = vi.fn().mockResolvedValue(15);

        Product.find
            .mockReturnValueOnce({ skip: skipMock })
            .mockReturnValueOnce({ countDocuments: countMock });

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await getAllProducts({ query: { page: 3, limit: 5 } }, res, vi.fn());

        expect(skipMock).toHaveBeenCalledWith(10);
        expect(limitMock).toHaveBeenCalledWith(5);
        expect(res.json).toHaveBeenCalledWith({ data: mockProducts, total: 15 });
    });

    it("returns status 500 when querying products rejects with an error", async () => {
        Product.find.mockImplementation(() => {
            throw new Error("DB query failed");
        });

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };

        await getAllProducts({ query: {} }, res, vi.fn());

        expect(res.status).toHaveBeenCalledWith(500);
    });
});


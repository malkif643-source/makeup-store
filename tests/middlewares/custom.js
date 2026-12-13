import { describe, expect, it, vi } from "vitest";
import { printMsg } from "../../middlewares/custom.js";

describe("printMsg middleware", () => {
    it("attaches date and username and calls next", () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
        const req = { url: "/test", method: "GET" };
        const next = vi.fn();

        printMsg(req, {}, next);

        expect(req.myDate).toBeInstanceOf(Date);
        expect(req.username).toBe("admin");
        expect(logSpy).toHaveBeenCalledWith("hello to /test GET");
        expect(next).toHaveBeenCalledOnce();

        logSpy.mockRestore();
    });
});
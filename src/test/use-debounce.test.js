import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";
import { useDebounce } from "../hooks/use-debounce";
describe("useDebounce", () => {
    it("updates only after the delay", () => {
        jest.useFakeTimers();
        const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: "a" } });
        rerender({ v: "ab" });
        expect(result.current).toBe("a");
        act(() => { jest.advanceTimersByTime(300); });
        expect(result.current).toBe("ab");
        jest.useRealTimers();
    });
});

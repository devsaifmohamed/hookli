import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useLocalStorage } from "./use-local-storage";

describe("useLocalStorage", () => {
  beforeEach(() => localStorage.clear());

  it("uses the initial value, then persists updates", () => {
    const { result } = renderHook(() => useLocalStorage("k", 1));
    expect(result.current.value).toBe(1);
    act(() => result.current.setStoredValue(2));
    expect(result.current.value).toBe(2);
    expect(JSON.parse(localStorage.getItem("k") as string)).toBe(2);
  });

  it("does not re-render endlessly when the initial value is an inline object", () => {
    localStorage.setItem("k", JSON.stringify({ a: 1 }));
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useLocalStorage("k", { a: 0 });
    });
    expect(result.current.value).toEqual({ a: 1 });
    expect(renders).toBeLessThanOrEqual(3);
  });

  it("does not re-render endlessly with an inline array and nothing stored", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useLocalStorage<string[]>("k", []);
    });
    expect(result.current.value).toEqual([]);
    expect(renders).toBeLessThanOrEqual(3);
    act(() => result.current.setStoredValue((prev) => [...prev, "x"]));
    expect(result.current.value).toEqual(["x"]);
  });

  it("reads the new key, or its initial value, when the key changes", () => {
    localStorage.setItem("a", JSON.stringify("stored a"));
    const { result, rerender } = renderHook(
      ({ key, initial }) => useLocalStorage(key, initial),
      { initialProps: { key: "a", initial: "initial a" } },
    );
    expect(result.current.value).toBe("stored a");
    rerender({ key: "b", initial: "initial b" });
    expect(result.current.value).toBe("initial b");
  });
});

import { describe, expect, it } from "vitest";
import { chunk } from "./array/chunk.js";
import { unique } from "./array/unique.js";
import { sleep } from "./async/sleep.js";
import { withTimeout } from "./async/withTimeout.js";
import { clamp } from "./number/clamp.js";
import { toNumber } from "./number/toNumber.js";
import { omit } from "./object/omit.js";
import { pick } from "./object/pick.js";
import { isPlainObject } from "./object/isPlainObject.js";
import { capitalize } from "./string/capitalize.js";
import { slugify } from "./string/slugify.js";
import { truncate } from "./string/truncate.js";

describe("core utilities", () => {
  it("picks and omits object keys without changing the input", () => {
    const input = { id: 1, name: "Amin", active: true };

    expect(pick(input, ["id", "name"])).toEqual({ id: 1, name: "Amin" });
    expect(omit(input, ["active"])).toEqual({ id: 1, name: "Amin" });
    expect(input).toEqual({ id: 1, name: "Amin", active: true });
  });

  it("recognizes plain objects", () => {
    expect(isPlainObject({})).toBe(true);
    expect(isPlainObject(Object.create(null))).toBe(true);
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject(new Date())).toBe(false);
  });

  it("clamps numbers and converts finite numeric strings", () => {
    expect(clamp(12, 0, 10)).toBe(10);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(toNumber("42")).toBe(42);
    expect(toNumber("not-a-number", 7)).toBe(7);
  });

  it("deduplicates and chunks arrays", () => {
    expect(unique([1, 2, 1, 3])).toEqual([1, 2, 3]);
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it("formats and truncates strings", () => {
    expect(capitalize("guardkit")).toBe("Guardkit");
    expect(slugify("  Crème Brûlée  ")).toBe("creme-brulee");
    expect(truncate("GuardKit toolkit", 10)).toBe("GuardKi...");
  });

  it("waits and resolves a promise before its timeout", async () => {
    await expect(sleep(0)).resolves.toBeUndefined();
    await expect(withTimeout(Promise.resolve("done"), 100)).resolves.toBe(
      "done",
    );
  });

  it("rejects when the timeout expires first", async () => {
    await expect(withTimeout(new Promise<string>(() => {}), 1)).rejects.toThrow(
      "Operation timed out after 1 ms.",
    );
  });
});

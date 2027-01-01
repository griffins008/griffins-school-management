import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("verifies the original password", async () => {
    const hash = await hashPassword("demo-password");
    await expect(verifyPassword("demo-password", hash)).resolves.toBe(true);
  });

  it("rejects a different password", async () => {
    const hash = await hashPassword("demo-password");
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });

  it("rejects malformed hashes", async () => {
    await expect(verifyPassword("demo-password", "plain-text")).resolves.toBe(false);
  });

  it("allows the event loop to continue while hashing", async () => {
    let finished = false;
    const hashPromise = hashPassword("demo-password").then((hash) => {
      finished = true;
      return hash;
    });

    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(finished).toBe(false);
    await hashPromise;
  });
});

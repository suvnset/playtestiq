import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNextPath } from "../src/lib/auth-paths";
import { extentOf } from "../src/lib/extent";
import { emailSchema, hashPassword, verifyPassword } from "../src/lib/password";
import { clearAttempts, takeAttempt } from "../src/lib/throttle";

test("passwords are salted, and only the right one matches", async () => {
  const [first, second] = await Promise.all([hashPassword("correct horse"), hashPassword("correct horse")]);
  assert.notEqual(first, second);
  assert.equal(await verifyPassword("correct horse", first), true);
  assert.equal(await verifyPassword("wrong horse", first), false);
});

test("emails are trimmed and saved in lower case", () => {
  assert.equal(emailSchema.parse("  Dev@Example.COM "), "dev@example.com");
  assert.equal(emailSchema.safeParse("not an email").success, false);
});

test("sign-in only redirects to dashboard pages", () => {
  assert.equal(safeNextPath("/dashboard/levels?range=30d"), "/dashboard/levels?range=30d");
  for (const path of ["https://evil.example", "//evil.example", "/dashboard.evil.example", "/", null]) {
    assert.equal(safeNextPath(path), "/dashboard");
  }
});

test("the eleventh sign-in attempt is refused until the count is cleared", () => {
  const email = "throttle@example.com";
  for (let i = 0; i < 10; i++) assert.equal(takeAttempt(email), true);
  assert.equal(takeAttempt(email), false);
  clearAttempts(email);
  assert.equal(takeAttempt(email), true);
});

test("map bounds hold every position, including negative ones", () => {
  const points = [{ x: -40, y: 12 }, { x: 310, y: -8 }, { x: 95, y: 77 }];
  const { minX, minY, width, height } = extentOf(points);
  for (const { x, y } of points) {
    assert.ok(x >= minX && x <= minX + width && y >= minY && y <= minY + height);
  }
});

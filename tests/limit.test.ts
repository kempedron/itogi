import { expect, it } from "vitest";
import { createLimiter } from "../src/rateLimit";
it("освобождает место через минуту после каждого вызова", () => {
  const wait = createLimiter(2);
  expect(
    [0, 1000, 2000, 59999, 60000, 60001, 61000].map((t) => wait(t)),
  ).toEqual([0, 0, 58, 1, 0, 1, 0]);
});

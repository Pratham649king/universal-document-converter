import { describe, expect, it } from "vitest";
import { RLS_LIVE_TEST_COUNT, rlsLiveCaseNames } from "./rls-live-runner";

describe("rls-live-runner", () => {
  it("defines 18 live RLS cases", () => {
    expect(RLS_LIVE_TEST_COUNT).toBe(18);
    expect(rlsLiveCaseNames()).toHaveLength(18);
  });
});

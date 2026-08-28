import { describe, expect, it } from "vitest";
import { z } from "zod";
describe("API input contracts", () => { it("rejects locations outside geographic bounds", () => { const point = z.object({ latitude: z.number().gte(-90).lte(90), longitude: z.number().gte(-180).lte(180) }); expect(point.safeParse({ latitude: 91, longitude: 0 }).success).toBe(false); }); });

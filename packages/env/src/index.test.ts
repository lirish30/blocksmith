import { describe, expect, it } from "vitest";
import { parseEnv } from "./index";

const validEnv = {
  DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/blocksmith",
  REDIS_URL: "redis://localhost:6379",
  S3_ENDPOINT: "http://localhost:9000",
  S3_ACCESS_KEY_ID: "minioadmin",
  S3_SECRET_ACCESS_KEY: "minioadmin",
  S3_BUCKET: "blocksmith-dev",
  CLERK_SECRET_KEY: "sk_test_placeholder",
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_placeholder",
  NEXT_PUBLIC_APP_URL: "http://localhost:3000"
};

describe("parseEnv", () => {
  it("returns typed env values when all required services are configured", () => {
    expect(parseEnv(validEnv).S3_BUCKET).toBe("blocksmith-dev");
  });

  it("fails fast when a required service URL is invalid", () => {
    expect(() => parseEnv({ ...validEnv, REDIS_URL: "localhost" })).toThrow();
  });
});

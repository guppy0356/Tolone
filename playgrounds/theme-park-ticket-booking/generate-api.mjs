import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "yaml";

// Keep the supplied contract intact. The generator shadows the native Error
// class and drops sibling properties of oneOf (including ticketId and date).
const spec = parse(
  readFileSync("src/openapi.yaml", "utf8")
    .replace("    Error:", "    ApiError:")
    .replaceAll("#/components/schemas/Error'", "#/components/schemas/ApiError'"),
);
// Party combinations are validated by both the booking form and the mock.
delete spec.components.schemas.ReservationInput.oneOf;
const dir = mkdtempSync(join(tmpdir(), "tickets-"));
try {
  const input = join(dir, "api.json");
  writeFileSync(input, JSON.stringify(spec));
  execFileSync(
    "typed-openapi",
    [
      input,
      "--runtime",
      "zod",
      "--openapi-additional-properties-default",
      "--output",
      "src/lib/api.gen.ts",
    ],
    { stdio: "inherit" },
  );
} finally {
  rmSync(dir, { recursive: true });
}

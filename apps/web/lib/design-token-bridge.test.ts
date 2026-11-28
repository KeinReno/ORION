import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ORION_COLOR_ALIASES, themeVariables } from "../../../packages/ui/src/design-tokens";

describe("Host theme stylesheet", () => {
  it("keeps the legacy CSS bridge equal to the public token contract", () => {
    const css = readFileSync(new URL("../../../packages/ui/src/theme.css", import.meta.url), "utf8");
    const aliases = ORION_COLOR_ALIASES as Record<string, string>;
    for (const [key, value] of Object.entries(themeVariables("legacy"))) {
      if (key in aliases) {
        expect(value).toBe(themeVariables("legacy")[`--kaiden-${aliases[key]}`]);
        expect(css).toContain(`${key}: var(--kaiden-${aliases[key]});`);
        continue;
      }
      expect(css).toContain(`${key}: ${value};`);
    }
  });
});

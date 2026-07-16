import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const styles = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");

describe("accessible color token assignments", () => {
  it("uses ink for small text on light surfaces while retaining orange on the dossier", () => {
    expect(styles).toMatch(/\.step-rail \.active span\s*{\s*color:\s*var\(--ink\);\s*}/);
    expect(styles).toMatch(/\.eyebrow\s*{[^}]*color:\s*var\(--ink\);[^}]*}/s);
    expect(styles).toMatch(/\.dossier h3\s*{[^}]*color:\s*var\(--accent\);[^}]*}/s);
  });

  it("combines ink and white tokens for focus visibility on light and dark surfaces", () => {
    expect(styles).toMatch(
      /:focus-visible\s*{\s*outline:\s*3px solid var\(--ink\);\s*box-shadow:\s*0 0 0 8px var\(--white\);\s*}/,
    );
  });
});

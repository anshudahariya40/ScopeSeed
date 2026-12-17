import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const css = fs.readFileSync(
  new URL("../src/shared/styles/tokens.css", import.meta.url),
  "utf8",
);
const blocks = [...css.matchAll(/\{([^}]+)\}/g)]
  .map((match) =>
    Object.fromEntries(
      [...match[1].matchAll(/--([\w-]+):([^;]+)[;}]/g)].map(
        ([, key, value]) => [key, value.trim()],
      ),
    ),
  )
  .filter((tokens) =>
    ["text", "body", "muted", "primary", "bg"].every((key) =>
      /^#[0-9a-f]{6}$/i.test(tokens[key] ?? ""),
    ),
  );
function luminance(hex) {
  const full =
    hex.length === 4 ? "#" + [...hex.slice(1)].map((c) => c + c).join("") : hex;
  const rgb = full
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
function ratio(a, b) {
  const l = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (l[0] + 0.05) / (l[1] + 0.05);
}
for (const [i, tokens] of blocks.entries()) {
  test(`${i ? "dark" : "light"} theme text and semantic colors meet 4.5:1`, () => {
    for (const foreground of ["text", "body", "muted", "primary"])
      for (const surface of ["bg", "secondary", "surface", "alternative"])
        assert.ok(
          ratio(tokens[foreground], tokens[surface]) >= 4.5,
          `${foreground} on ${surface}: ${ratio(tokens[foreground], tokens[surface]).toFixed(2)}`,
        );
    for (const status of ["confirmed", "unclear", "missing"])
      assert.ok(
        ratio(tokens[`${status}-fg`], tokens[`${status}-bg`]) >= 4.5,
        status,
      );
    assert.ok(
      ratio(tokens["on-primary"], tokens.primary) >= 4.5,
      "primary button",
    );
  });
}

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { Colors } from "../../../../../constants/palette";

// The colors belong to the mobile app; tokens.css is a copy of them.
const css = readFileSync(
  resolve(import.meta.dirname, "../tokens.css"),
  "utf8",
);
const [lightCss, darkCss] = css.split("@media (prefers-color-scheme: dark)");

// Ignores what formatters change: spaces, case and trailing zeros.
const normalize = (value = "") =>
  value
    .replace(/\s/g, "")
    .replace(/(\.\d*?)0+(?=\D|$)/g, "$1")
    .toLowerCase();

const readTokens = (source: string) =>
  Object.fromEntries(
    [...source.matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map(
      ([, name, value]) => [
        name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()),
        normalize(value),
      ],
    ),
  );

describe.each([
  ["light", lightCss, Colors.light],
  ["dark", darkCss, Colors.dark],
])("%s tokens", (_, source, palette) => {
  it("match the palette of the mobile app", () => {
    const tokens = readTokens(source);
    expect(Object.keys(tokens).length).toBeGreaterThan(0);
    for (const [name, value] of Object.entries(tokens)) {
      expect([name, value]).toEqual([
        name,
        normalize(palette[name as keyof typeof palette]),
      ]);
    }
  });
});

it("defines the same tokens in both schemes", () => {
  expect(Object.keys(readTokens(darkCss))).toEqual(
    Object.keys(readTokens(lightCss)),
  );
});

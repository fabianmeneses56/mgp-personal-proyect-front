import { describe, expect, it } from "vitest";

import { inbodyValues } from "@/test/inbody-values";
import { parseInbodyDraft, toInbodyDraft } from "../inbody-draft";

describe("parseInbodyDraft", () => {
  it("gives back the values that filled the form", () => {
    expect(parseInbodyDraft(toInbodyDraft(inbodyValues))).toEqual({
      values: inbodyValues,
      invalid: [],
    });
  });

  it("accepts a decimal comma and leaves the empty fields as null", () => {
    const { values, invalid } = parseInbodyDraft({
      weight: " 78,5 ",
      "fat.trunk.level": "high",
    });
    expect(invalid).toEqual([]);
    expect(values).toMatchObject({ weight: 78.5, muscleMass: null });
    expect(values?.fat.trunk).toEqual({
      kg: null,
      percent: null,
      level: "high",
    });
  });

  it("has no values when every field is empty", () => {
    expect(parseInbodyDraft({}).values).toBeNull();
    expect(parseInbodyDraft({ weight: " " }).values).toBeNull();
    expect(toInbodyDraft(null)).toEqual({});
  });

  it.each(["abc", "-1", "1.234", "78.5kg", "1001"])("rejects %s", (text) => {
    expect(parseInbodyDraft({ "lean.trunk.kg": text }).invalid).toEqual([
      "lean.trunk.kg",
    ]);
  });
});

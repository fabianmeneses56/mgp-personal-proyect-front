import { describe, expect, it } from "vitest";

import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import { pickComparison } from "../pick-comparison";

const file = { url: "https://files.test/x.pdf" };
const record = (
  id: string,
  { photos = false, ...files }: Record<string, boolean>,
): TrackingRecord => ({
  id,
  date: "2026-12-01",
  comments: "",
  files: {
    diet: files.diet ? file : null,
    inbody: files.inbody ? file : null,
    routine: files.routine ? file : null,
  },
  photos: photos ? [{ id: "p", url: "https://files.test/p.jpg" }] : [],
  inbodyValues: null,
});

// Most recent first, as the backend sends them.
const records = [
  record("dec", { inbody: true, photos: true }),
  record("nov", { diet: true }),
  record("oct", { inbody: true, photos: true }),
  record("sep", { inbody: true }),
];

const pick = (
  params: Parameters<typeof pickComparison>[1],
  list: TrackingRecord[] = records,
) => {
  const { kind, candidates, first, second } = pickComparison(list, params);
  return {
    kind,
    candidates: candidates.map(({ id }) => id),
    sides: [first?.id, second?.id],
  };
};

describe("pickComparison", () => {
  it("starts with the two most recent records of the first comparable kind", () => {
    expect(pick({})).toEqual({
      kind: "inbody",
      candidates: ["dec", "oct", "sep"],
      sides: ["oct", "dec"],
    });
  });

  it("offers only the records that have the kind", () => {
    expect(pick({ kind: "photos" }).candidates).toEqual(["dec", "oct"]);
  });

  it("compares a single given record with the one before it", () => {
    expect(pick({ kind: "inbody", b: "oct" }).sides).toEqual(["sep", "oct"]);
  });

  it("compares the oldest record with the most recent one", () => {
    expect(pick({ kind: "inbody", b: "sep" }).sides).toEqual(["dec", "sep"]);
  });

  it("respects any order chosen by the user", () => {
    expect(pick({ kind: "inbody", a: "dec", b: "sep" }).sides).toEqual([
      "dec",
      "sep",
    ]);
  });

  it("never puts the same record on both sides", () => {
    expect(pick({ kind: "inbody", a: "dec" }).sides).toEqual(["dec", "oct"]);
    expect(pick({ kind: "inbody", a: "oct", b: "oct" }).sides).toEqual([
      "sep",
      "oct",
    ]);
  });

  it("ignores an unknown kind, an unknown id and one without the kind", () => {
    expect(pick({ kind: "nope", a: "nope", b: "nov" })).toEqual(pick({}));
  });

  it("leaves a side empty when there are not two records", () => {
    expect(pick({ kind: "diet" }).sides).toEqual([undefined, "nov"]);
    expect(pick({}, [])).toEqual({
      kind: "diet",
      candidates: [],
      sides: [undefined, undefined],
    });
  });
});

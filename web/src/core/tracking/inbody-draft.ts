import {
  INBODY_ANALYSES,
  INBODY_LEVELS,
  INBODY_METRICS,
  INBODY_ZONES,
  InbodyAnalysis,
  InbodyLevel,
  InbodyMetric,
  InbodySegment,
  InbodySegments,
  InbodyValues,
  InbodyZone,
} from "@/core/tracking/interfaces/inbody.interface";

export type InbodyField =
  | InbodyMetric
  | `${InbodyAnalysis}.${InbodyZone}.${keyof InbodySegment}`;

/** The form's values as typed. A missing field is empty. */
export type InbodyDraft = Partial<Record<InbodyField, string>>;

// The backend's limits.
const NUMBER = /^\d{1,4}([.,]\d{1,2})?$/;
const MAX_NUMBER = 1000;

/** `null` when the text is not a valid measurement. Accepts "78,5". */
const parseNumber = (text: string) => {
  if (!NUMBER.test(text)) return null;
  const number = Number(text.replace(",", "."));
  return number <= MAX_NUMBER ? number : null;
};

export const parseLevel = (text?: string): InbodyLevel | null =>
  INBODY_LEVELS.find((level) => level === text) ?? null;

export const toInbodyDraft = (values: InbodyValues | null): InbodyDraft => {
  const draft: InbodyDraft = {};
  if (!values) return draft;

  for (const metric of INBODY_METRICS) {
    draft[metric] = String(values[metric] ?? "");
  }
  for (const analysis of INBODY_ANALYSES) {
    for (const zone of INBODY_ZONES) {
      const { kg, percent, level } = values[analysis][zone];
      draft[`${analysis}.${zone}.kg`] = String(kg ?? "");
      draft[`${analysis}.${zone}.percent`] = String(percent ?? "");
      draft[`${analysis}.${zone}.level`] = level ?? "";
    }
  }
  return draft;
};

/** `values` is `null` when every field is empty. */
export const parseInbodyDraft = (draft: InbodyDraft) => {
  const invalid: InbodyField[] = [];
  const read = (field: InbodyField) => draft[field]?.trim() ?? "";

  const readNumber = (field: InbodyField) => {
    const text = read(field);
    if (!text) return null;
    const number = parseNumber(text);
    if (number === null) invalid.push(field);
    return number;
  };

  const readSegments = (analysis: InbodyAnalysis) =>
    Object.fromEntries(
      INBODY_ZONES.map((zone): [InbodyZone, InbodySegment] => [
        zone,
        {
          kg: readNumber(`${analysis}.${zone}.kg`),
          percent: readNumber(`${analysis}.${zone}.percent`),
          level: parseLevel(read(`${analysis}.${zone}.level`)),
        },
      ]),
    ) as InbodySegments;

  const values: InbodyValues = {
    weight: readNumber("weight"),
    muscleMass: readNumber("muscleMass"),
    bodyFatPercentage: readNumber("bodyFatPercentage"),
    lean: readSegments("lean"),
    fat: readSegments("fat"),
  };
  const isEmpty = Object.values(draft).every((text) => !text.trim());

  return { values: isEmpty ? null : values, invalid };
};

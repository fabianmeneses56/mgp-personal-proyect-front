/** The two body analyses of an InBody sheet. */
export const INBODY_ANALYSES = ["lean", "fat"] as const;
export type InbodyAnalysis = (typeof INBODY_ANALYSES)[number];

export const INBODY_ANALYSIS_LABELS: Record<InbodyAnalysis, string> = {
  lean: "Músculo",
  fat: "Grasa",
};

/**
 * The body parts that an InBody measures, in the order they are typed. "Left"
 * is the left of the sheet.
 */
export const INBODY_ZONES = [
  "leftArm",
  "rightArm",
  "leftLeg",
  "rightLeg",
  "trunk",
] as const;
export type InbodyZone = (typeof INBODY_ZONES)[number];

export const INBODY_ZONE_LABELS: Record<InbodyZone, string> = {
  leftArm: "Brazo izquierdo",
  rightArm: "Brazo derecho",
  trunk: "Tronco",
  leftLeg: "Pierna izquierda",
  rightLeg: "Pierna derecha",
};

/** From least to most. */
export const INBODY_LEVELS = ["low", "normal", "high"] as const;
export type InbodyLevel = (typeof INBODY_LEVELS)[number];

export const INBODY_LEVEL_LABELS: Record<InbodyLevel, string> = {
  low: "Bajo",
  normal: "Normal",
  high: "Alto",
};

export const INBODY_METRICS = [
  "weight",
  "muscleMass",
  "bodyFatPercentage",
] as const;
export type InbodyMetric = (typeof INBODY_METRICS)[number];

export const INBODY_METRIC_LABELS: Record<InbodyMetric, string> = {
  weight: "Peso",
  muscleMass: "Masa musculoesquelética",
  bodyFatPercentage: "Porcentaje de grasa corporal",
};

export const INBODY_METRIC_UNITS: Record<InbodyMetric, string> = {
  weight: "kg",
  muscleMass: "kg",
  bodyFatPercentage: "%",
};

/** `null` is a value that the user left empty, here and in `InbodyValues`. */
export interface InbodySegment {
  kg: number | null;
  percent: number | null;
  level: InbodyLevel | null;
}

export type InbodySegments = Record<InbodyZone, InbodySegment>;

/** What the user copied from the sheet. */
export type InbodyValues = Record<InbodyMetric, number | null> &
  Record<InbodyAnalysis, InbodySegments>;

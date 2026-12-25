import { InbodyValues } from "@/core/tracking/interfaces/inbody.interface";

/** A real sheet, with one leg left empty. */
export const inbodyValues: InbodyValues = {
  weight: 78.5,
  muscleMass: 32.7,
  bodyFatPercentage: 26,
  lean: {
    leftArm: { kg: 3.48, percent: 108.4, level: "normal" },
    rightArm: { kg: 3.62, percent: 112.5, level: "normal" },
    trunk: { kg: 27.3, percent: 106.7, level: "normal" },
    leftLeg: { kg: 8.29, percent: 92.8, level: "normal" },
    rightLeg: { kg: null, percent: null, level: null },
  },
  fat: {
    leftArm: { kg: 1.2, percent: 211.2, level: "high" },
    rightArm: { kg: 1.2, percent: 201.9, level: "high" },
    trunk: { kg: 11.5, percent: 286.8, level: "high" },
    leftLeg: { kg: 2.6, percent: 158.9, level: "normal" },
    rightLeg: { kg: 2.6, percent: 158.8, level: "normal" },
  },
};

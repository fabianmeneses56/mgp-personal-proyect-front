import {
  INBODY_ANALYSES,
  INBODY_LEVEL_LABELS,
  INBODY_ZONE_LABELS,
  INBODY_ZONES,
  InbodyAnalysis,
  InbodyLevel,
  InbodySegment,
  InbodySegments,
  InbodyValues,
  InbodyZone,
} from "@/core/tracking/interfaces/inbody.interface";
import { levelColor } from "./BodyFigure";
import BodyMap from "./BodyMap";
import styles from "./InbodyBodies.module.css";

const toLevels = (segments: InbodySegments) =>
  Object.fromEntries(
    INBODY_ZONES.map((zone) => [zone, segments[zone].level]),
  ) as Record<InbodyZone, InbodyLevel | null>;

interface ZoneProps {
  analysis: InbodyAnalysis;
  zone: InbodyZone;
  segment: InbodySegment;
}

const Zone = ({
  analysis,
  zone,
  segment: { kg, percent, level },
}: ZoneProps) => {
  const isEmpty = kg === null && percent === null && level === null;

  return (
    <div className={styles.zone}>
      <p className={styles.name}>{INBODY_ZONE_LABELS[zone]}</p>
      {kg !== null && <p className={styles.kg}>{kg} kg</p>}
      {percent !== null && <p className={styles.percent}>{percent}%</p>}
      {level && (
        <p className={styles.level}>
          <span
            className={styles.dot}
            style={{ background: levelColor(analysis, level) }}
          />
          {INBODY_LEVEL_LABELS[level]}
        </p>
      )}
      {isEmpty && <p className={styles.percent}>Sin datos</p>}
    </div>
  );
};

/** The muscle and fat of each body part, as on the InBody sheet. */
const InbodyBodies = ({ values }: { values: InbodyValues }) => (
  <div className={styles.bodies}>
    {INBODY_ANALYSES.map((analysis) => (
      <BodyMap
        key={analysis}
        analysis={analysis}
        levels={toLevels(values[analysis])}
        renderZone={(zone) => (
          <Zone
            analysis={analysis}
            zone={zone}
            segment={values[analysis][zone]}
          />
        )}
      />
    ))}
  </div>
);

export default InbodyBodies;

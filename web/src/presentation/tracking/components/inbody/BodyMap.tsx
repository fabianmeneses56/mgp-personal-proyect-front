import { ReactNode } from "react";

import {
  INBODY_ANALYSIS_LABELS,
  INBODY_LEVEL_LABELS,
  INBODY_LEVELS,
  INBODY_ZONES,
  InbodyAnalysis,
  InbodyLevel,
  InbodyZone,
} from "@/core/tracking/interfaces/inbody.interface";
import BodyFigure, { levelColor } from "./BodyFigure";
import styles from "./BodyMap.module.css";

interface Props {
  analysis: InbodyAnalysis;
  levels: Record<InbodyZone, InbodyLevel | null>;
  /** On a phone there is no room for the figure between the form's inputs. */
  hideFigureOnPhone?: boolean;
  renderZone: (zone: InbodyZone) => ReactNode;
}

/** A body with the content of each zone next to it, laid out as on the sheet. */
const BodyMap = ({
  analysis,
  levels,
  hideFigureOnPhone,
  renderZone,
}: Props) => (
  <section
    className={styles.map}
    aria-label={INBODY_ANALYSIS_LABELS[analysis]}
  >
    <div className={styles.header}>
      <h3 className={styles.title}>{INBODY_ANALYSIS_LABELS[analysis]}</h3>
      <ul className={styles.legend} aria-hidden="true">
        {INBODY_LEVELS.map((level) => (
          <li key={level}>
            <span
              className={styles.swatch}
              style={{ background: levelColor(analysis, level) }}
            />
            {INBODY_LEVEL_LABELS[level]}
          </li>
        ))}
      </ul>
    </div>
    <div
      className={`${styles.grid} ${hideFigureOnPhone ? styles.noFigure : ""}`}
    >
      <div className={styles.figure}>
        <BodyFigure analysis={analysis} levels={levels} />
      </div>
      {INBODY_ZONES.map((zone) => (
        <div key={zone} className={styles[zone]}>
          {renderZone(zone)}
        </div>
      ))}
    </div>
  </section>
);

export default BodyMap;

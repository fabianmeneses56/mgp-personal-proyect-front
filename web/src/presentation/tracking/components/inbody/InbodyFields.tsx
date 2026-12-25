import { IoChevronDown } from "react-icons/io5";

import { InbodyField, parseLevel } from "@/core/tracking/inbody-draft";
import {
  INBODY_ANALYSES,
  INBODY_ANALYSIS_LABELS,
  INBODY_LEVEL_LABELS,
  INBODY_LEVELS,
  INBODY_METRIC_LABELS,
  INBODY_METRIC_UNITS,
  INBODY_METRICS,
  INBODY_ZONE_LABELS,
  INBODY_ZONES,
  InbodyAnalysis,
  InbodyLevel,
  InbodyZone,
} from "@/core/tracking/interfaces/inbody.interface";
import InlineError from "@/presentation/common/components/InlineError";
import { InbodyForm } from "@/presentation/tracking/hooks/useInbodyForm";
import BodyMap from "./BodyMap";
import styles from "./InbodyFields.module.css";

interface Props {
  form: InbodyForm;
  disabled: boolean;
}

/** One input per value of the InBody sheet, next to the body part it is about. */
const InbodyFields = ({ form, disabled }: Props) => {
  const { draft, invalid } = form;

  const renderNumber = (field: InbodyField, label: string, unit: string) => (
    <span className={styles.number}>
      <input
        id={field}
        className={styles.input}
        inputMode="decimal"
        autoComplete="off"
        aria-label={`${label} (${unit})`}
        aria-invalid={invalid.includes(field)}
        disabled={disabled}
        value={draft[field] ?? ""}
        onChange={(event) => form.set(field, event.target.value)}
      />
      <span className={styles.unit}>{unit}</span>
    </span>
  );

  const renderZone = (analysis: InbodyAnalysis, zone: InbodyZone) => {
    const name = INBODY_ZONE_LABELS[zone];
    const label = `${INBODY_ANALYSIS_LABELS[analysis]}, ${name.toLowerCase()}`;
    const levelField: InbodyField = `${analysis}.${zone}.level`;

    return (
      <div className={styles.zone}>
        <p className={styles.name}>{name}</p>
        {renderNumber(`${analysis}.${zone}.kg`, label, "kg")}
        {renderNumber(`${analysis}.${zone}.percent`, label, "%")}
        <span className={styles.number}>
          <select
            className={styles.input}
            aria-label={`${label} (evaluación)`}
            disabled={disabled}
            value={draft[levelField] ?? ""}
            onChange={(event) => form.set(levelField, event.target.value)}
          >
            <option value="">Evaluación</option>
            {INBODY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {INBODY_LEVEL_LABELS[level]}
              </option>
            ))}
          </select>
          <IoChevronDown className={styles.chevron} size={16} aria-hidden />
        </span>
      </div>
    );
  };

  return (
    <div className={styles.fields}>
      <p className={styles.help}>
        Copia los números de tu hoja. Puedes dejar vacío lo que no tengas.
      </p>
      <div className={styles.metrics}>
        {INBODY_METRICS.map((metric) => (
          <div key={metric} className={styles.metric}>
            <p className={styles.name}>{INBODY_METRIC_LABELS[metric]}</p>
            {renderNumber(
              metric,
              INBODY_METRIC_LABELS[metric],
              INBODY_METRIC_UNITS[metric],
            )}
          </div>
        ))}
      </div>
      {INBODY_ANALYSES.map((analysis) => (
        <BodyMap
          key={analysis}
          analysis={analysis}
          hideFigureOnPhone
          levels={
            Object.fromEntries(
              INBODY_ZONES.map((zone) => [
                zone,
                parseLevel(draft[`${analysis}.${zone}.level`]),
              ]),
            ) as Record<InbodyZone, InbodyLevel | null>
          }
          renderZone={(zone) => renderZone(analysis, zone)}
        />
      ))}
      <InlineError
        message={
          invalid.length
            ? "Revisa los valores marcados del InBody: deben ser números de 0 a 1000, con dos decimales como máximo."
            : null
        }
      />
    </div>
  );
};

export default InbodyFields;

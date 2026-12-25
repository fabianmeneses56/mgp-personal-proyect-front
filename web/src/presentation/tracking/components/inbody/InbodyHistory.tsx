import { useEffect, useRef } from "react";

import {
  INBODY_METRIC_LABELS,
  INBODY_METRIC_UNITS,
  INBODY_METRICS,
  InbodyMetric,
  InbodyValues,
} from "@/core/tracking/interfaces/inbody.interface";
import { formatDate } from "@/helpers/dates";
import styles from "./InbodyHistory.module.css";

export interface InbodyTest {
  id: string;
  date: string;
  values: InbodyValues;
}

// Like the sheet, the first tests leave room for the next ones.
const MIN_COLUMNS = 6;
// A smaller change must not look like a cliff.
const MIN_RANGE = 2;
// Where the lowest and highest dots go: above them has to fit their value.
const BOTTOM = 84;
const TOP = 42;

const COLORS: Record<InbodyMetric, string> = {
  weight: "var(--color-text-muted)",
  muscleMass: "var(--inbody-lean-normal)",
  bodyFatPercentage: "var(--inbody-fat-normal)",
};

const format = (value: number) => value.toFixed(1);

// Going from 26% to 24% is losing 2 points, not 2%.
const CHANGE_UNITS: Record<InbodyMetric, string> = {
  weight: "kg",
  muscleMass: "kg",
  bodyFatPercentage: "puntos",
};

const formatChange = (change: number, unit: string) => {
  const amount = format(Math.abs(change));
  if (amount === "0.0") return "Igual que el anterior";
  return `${change > 0 ? "+" : "−"}${amount} ${unit} desde el anterior`;
};

interface RowProps {
  metric: InbodyMetric;
  tests: InbodyTest[];
  columns: number;
}

const MetricRow = ({ metric, tests, columns }: RowProps) => {
  const measured = tests.flatMap(({ id, values }, index) => {
    const value = values[metric];
    return value === null ? [] : [{ id, index, value }];
  });

  const numbers = measured.map(({ value }) => value);
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const range = Math.max(max - min, MIN_RANGE);
  // Centered when the values span less than the minimum range.
  const start = (min + max - range) / 2;

  const points = measured.map(({ id, index, value }) => ({
    id,
    value,
    x: ((index + 0.5) / columns) * 100,
    y: BOTTOM - ((value - start) / range) * (BOTTOM - TOP),
  }));
  const [previous, last] = numbers.slice(-2);

  return (
    <div className={styles.row}>
      <div className={styles.label}>
        <p className={styles.metric}>{INBODY_METRIC_LABELS[metric]}</p>
        <p className={styles.change}>
          {last === undefined
            ? INBODY_METRIC_UNITS[metric]
            : formatChange(last - previous, CHANGE_UNITS[metric])}
        </p>
      </div>
      <div className={styles.plot} aria-hidden="true">
        {Array.from({ length: columns }, (_, index) => (
          <span key={index} className={styles.column} />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
            stroke={COLORS[metric]}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {points.map(({ id, value, x, y }) => (
          <span
            key={id}
            className={styles.point}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <span className={styles.value}>{format(value)}</span>
            <span
              className={styles.dot}
              style={{ background: COLORS[metric] }}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

/** The "Historial de Composición Corporal" of the sheet. Oldest test first. */
const InbodyHistory = ({ tests }: { tests: InbodyTest[] }) => {
  const scroller = useRef<HTMLDivElement>(null);
  const columns = Math.max(tests.length, MIN_COLUMNS);

  useEffect(() => {
    // When they don't all fit, the latest tests are the ones to see first.
    const element = scroller.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, [tests.length]);

  return (
    <section className={styles.history}>
      <h3 className={styles.title}>Historial de composición corporal</h3>

      <div
        ref={scroller}
        className={styles.scroller}
        role="region"
        aria-label="Gráfica del historial"
        tabIndex={0}
      >
        <div
          className={styles.content}
          style={{ "--columns": columns } as React.CSSProperties}
        >
          {INBODY_METRICS.map((metric) => (
            <MetricRow
              key={metric}
              metric={metric}
              tests={tests}
              columns={columns}
            />
          ))}
          <div className={styles.dates} aria-hidden="true">
            {tests.map(({ id, date }) => {
              const [day, month, year] = formatDate(date).split(" ");
              return (
                <span key={id}>
                  {day} {month}
                  <br />
                  {year}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* On the wrapper: a table ignores the width that hides it. */}
      <div className="sr-only">
        <table>
          <caption>Historial de composición corporal</caption>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              {INBODY_METRICS.map((metric) => (
                <th key={metric} scope="col">
                  {INBODY_METRIC_LABELS[metric]} ({INBODY_METRIC_UNITS[metric]})
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tests.map(({ id, date, values }) => (
              <tr key={id}>
                <th scope="row">{formatDate(date)}</th>
                {INBODY_METRICS.map((metric) => {
                  const value = values[metric];
                  return (
                    <td key={metric}>
                      {value === null ? "Sin datos" : format(value)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default InbodyHistory;

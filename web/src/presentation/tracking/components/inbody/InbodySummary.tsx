import { IoCreateOutline } from "react-icons/io5";

import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import { formatDate } from "@/helpers/dates";
import { ButtonLink } from "@/presentation/common/components/Button";
import InbodyBodies from "./InbodyBodies";
import InbodyHistory, { InbodyTest } from "./InbodyHistory";
import styles from "./InbodySummary.module.css";

const editPath = (id: string) => `/registros/${id}/editar#inbody`;

/** The latest InBody and its history. `records` go from newest to oldest. */
const InbodySummary = ({ records }: { records: TrackingRecord[] }) => {
  const latestIndex = records.findIndex(({ inbodyValues }) => inbodyValues);
  const latest = records[latestIndex];
  const newer = latest ? records.slice(0, latestIndex) : records;
  // Uploaded after the latest values, so the body below is out of date.
  const pending = newer.find(({ files }) => files.inbody);

  const tests = records
    .flatMap(({ id, date, inbodyValues }): InbodyTest[] =>
      inbodyValues ? [{ id, date, values: inbodyValues }] : [],
    )
    .reverse();

  return (
    <section className={styles.card} aria-labelledby="inbody-title">
      <div className={styles.header}>
        <div>
          <h2 id="inbody-title">Último InBody</h2>
          <p className={styles.subtitle}>
            {latest
              ? formatDate(latest.date)
              : "Escribe los valores de tu hoja para verlos aquí, zona por zona."}
          </p>
        </div>
        {latest && (
          <ButtonLink to={editPath(latest.id)} variant="secondary">
            <IoCreateOutline size={18} /> Editar valores
          </ButtonLink>
        )}
        {!latest && !pending && (
          <ButtonLink to="/registros/nuevo#inbody" variant="secondary">
            Agregar InBody
          </ButtonLink>
        )}
      </div>

      {pending && (
        <div className={styles.pending}>
          <p>
            El InBody del {formatDate(pending.date)} todavía no tiene valores.
          </p>
          <ButtonLink to={editPath(pending.id)}>Agregar valores</ButtonLink>
        </div>
      )}

      {latest?.inbodyValues && (
        <>
          <InbodyBodies values={latest.inbodyValues} />
          <InbodyHistory tests={tests} />
        </>
      )}
    </section>
  );
};

export default InbodySummary;

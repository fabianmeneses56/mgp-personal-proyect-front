import { IoChevronDown } from "react-icons/io5";
import { useSearchParams } from "react-router";

import BackLink from "@/app/BackLink";
import {
  COMPARISON_KINDS,
  COMPARISON_LABELS,
  ComparisonKind,
  TrackingRecord,
} from "@/core/tracking/interfaces/tracking-record.interface";
import { formatDate } from "@/helpers/dates";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/presentation/common/components/States";
import { NewTabLink } from "@/presentation/common/components/TextLink";
import KindTabs from "@/presentation/tracking/components/KindTabs";
import PdfFrame from "@/presentation/tracking/components/PdfFrame";
import PhotoPicker from "@/presentation/tracking/components/PhotoPicker";
import { useTrackingRecords } from "@/presentation/tracking/hooks/useTrackingRecords";
import { pickComparison } from "@/presentation/tracking/utils/pick-comparison";
import styles from "./CompareScreen.module.css";

interface SideProps {
  label: string;
  kind: ComparisonKind;
  record: TrackingRecord;
  /** The record on the other side, which can't be chosen here too. */
  other: TrackingRecord;
  candidates: TrackingRecord[];
  onChange: (id: string) => void;
}

const Side = ({
  label,
  kind,
  record,
  other,
  candidates,
  onChange,
}: SideProps) => {
  const file = kind === "photos" ? null : record.files[kind];

  return (
    <section aria-label={label}>
      <div className={styles.controls}>
        <div className={styles.selectBox}>
          <select
            aria-label={label}
            className={styles.select}
            value={record.id}
            onChange={(event) => onChange(event.target.value)}
          >
            {candidates.map(({ id, date }) => (
              <option key={id} value={id} disabled={id === other.id}>
                {formatDate(date)}
              </option>
            ))}
          </select>
          <IoChevronDown size={16} className={styles.selectIcon} />
        </div>
        {file && <NewTabLink url={file.url} />}
      </div>

      {file ? (
        <PdfFrame
          fitWidth
          file={file}
          title={`PDF de ${COMPARISON_LABELS[kind]}, ${formatDate(record.date)}`}
        />
      ) : (
        <PhotoPicker key={record.id} date={record.date} photos={record.photos} />
      )}
    </section>
  );
};

const Comparison = ({ records }: { records: TrackingRecord[] }) => {
  // In the URL, so that reloading or coming back keeps the comparison.
  const [params, setParams] = useSearchParams();
  const { kind, candidates, first, second } = pickComparison(records, {
    kind: params.get("tipo"),
    a: params.get("a"),
    b: params.get("b"),
  });

  const selectKind = (tipo: ComparisonKind) =>
    setParams(
      (current) => {
        current.set("tipo", tipo);
        return current;
      },
      { replace: true },
    );
  const selectRecords = (a: string, b: string) =>
    setParams({ tipo: kind, a, b }, { replace: true });

  return (
    <>
      <KindTabs
        kinds={COMPARISON_KINDS}
        selected={kind}
        onSelect={selectKind}
      />
      {first && second ? (
        <div
          className={`${styles.sides} ${kind === "photos" ? "" : styles.stacked}`}
        >
          <Side
            label="Primera fecha"
            kind={kind}
            record={first}
            other={second}
            candidates={candidates}
            onChange={(id) => selectRecords(id, second.id)}
          />
          <Side
            label="Segunda fecha"
            kind={kind}
            record={second}
            other={first}
            candidates={candidates}
            onChange={(id) => selectRecords(first.id, id)}
          />
        </div>
      ) : (
        <div className={styles.empty}>
          <EmptyState
            title={`Necesitas al menos dos registros con ${COMPARISON_LABELS[kind]} para comparar`}
          />
        </div>
      )}
    </>
  );
};

const CompareScreen = () => {
  const { data: records, isError, refetch } = useTrackingRecords();

  const renderContent = () => {
    if (records) return <Comparison records={records} />;
    if (isError) {
      return (
        <ErrorState
          message="No pudimos cargar tu seguimiento."
          onRetry={refetch}
        />
      );
    }
    return <LoadingState title="Cargando tu seguimiento" />;
  };

  return (
    <div className={styles.wide}>
      <title>Comparar · MGP Tracker</title>
      <BackLink />
      <h1 className={styles.title}>Comparar</h1>
      {renderContent()}
    </div>
  );
};

export default CompareScreen;

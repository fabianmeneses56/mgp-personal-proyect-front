import {
  COMPARISON_LABELS,
  ComparisonKind,
} from "@/core/tracking/interfaces/tracking-record.interface";
import styles from "./KindTabs.module.css";

interface Props<Kind extends ComparisonKind> {
  kinds: readonly Kind[];
  selected: Kind;
  onSelect: (kind: Kind) => void;
}

const KindTabs = <Kind extends ComparisonKind>({
  kinds,
  selected,
  onSelect,
}: Props<Kind>) => (
  <div className={styles.tabs}>
    {kinds.map((kind) => (
      <button
        key={kind}
        type="button"
        className={styles.tab}
        aria-pressed={kind === selected}
        onClick={() => onSelect(kind)}
      >
        {COMPARISON_LABELS[kind]}
      </button>
    ))}
  </div>
);

export default KindTabs;

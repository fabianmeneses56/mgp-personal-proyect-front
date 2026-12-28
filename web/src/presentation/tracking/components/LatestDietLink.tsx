import { IoOpenOutline, IoRestaurantOutline } from "react-icons/io5";

import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import { formatDate } from "@/helpers/dates";
import styles from "./LatestDietLink.module.css";

/** Opens the most recent diet in one tap. `records` go from newest to oldest. */
const LatestDietLink = ({ records }: { records: TrackingRecord[] }) => {
  const latest = records.find(({ files }) => files.diet);
  if (!latest?.files.diet) return null;

  return (
    <a
      className={styles.card}
      href={latest.files.diet.url}
      target="_blank"
      rel="noreferrer"
    >
      <span className={styles.icon}>
        <IoRestaurantOutline size={22} />
      </span>
      <span className={styles.info}>
        <span className={styles.title}>Ver mi dieta</span>
        <span className={styles.date}>{formatDate(latest.date)}</span>
      </span>
      <IoOpenOutline size={20} className={styles.open} />
    </a>
  );
};

export default LatestDietLink;

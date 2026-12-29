import { IoRestaurantOutline } from "react-icons/io5";

import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import { formatDate } from "@/helpers/dates";
import PdfShortcut from "./PdfShortcut";

/** Opens the most recent diet in one tap. `records` go from newest to oldest. */
const LatestDietLink = ({ records }: { records: TrackingRecord[] }) => {
  const latest = records.find(({ files }) => files.diet);
  if (!latest?.files.diet) return null;

  return (
    <PdfShortcut
      title="Ver mi dieta"
      detail={formatDate(latest.date)}
      url={latest.files.diet.url}
      icon={IoRestaurantOutline}
    />
  );
};

export default LatestDietLink;

import {
  TRACKING_FILE_KINDS,
  TrackingRecord,
  TrackingRecordInput,
} from "@/core/tracking/interfaces/tracking-record.interface";

/** A record as the backend sends it. */
export type TrackingRecordResponse = Omit<TrackingRecord, "comments"> & {
  comments: string | null;
};

export const toTrackingRecord = (
  record: TrackingRecordResponse,
): TrackingRecord => ({ ...record, comments: record.comments ?? "" });

/** The fields that creating and updating a record have in common. */
export const toFormData = ({
  date,
  files,
  newPhotos,
  inbodyValues,
}: TrackingRecordInput): FormData => {
  const form = new FormData();
  form.append("date", date);

  for (const kind of TRACKING_FILE_KINDS) {
    const file = files[kind];
    if (file) form.append(kind, file);
  }
  for (const photo of newPhotos) form.append("photos", photo);
  // An empty text is what removes them.
  if (inbodyValues !== undefined) {
    form.append(
      "inbodyValues",
      inbodyValues ? JSON.stringify(inbodyValues) : "",
    );
  }
  return form;
};

import { throwApiError } from "@/core/api/api-error";
import { mgpApi } from "@/core/api/mgpApi";
import {
  TRACKING_FILE_KINDS,
  TrackingRecord,
  TrackingRecordInput,
} from "@/core/tracking/interfaces/tracking-record.interface";
import {
  toFormData,
  toTrackingRecord,
  TrackingRecordResponse,
} from "@/core/tracking/tracking-record.mapper";

export const updateTrackingRecord = async (
  id: string,
  input: TrackingRecordInput,
): Promise<TrackingRecord> => {
  const form = toFormData(input);
  // Always sent: an empty text is what clears the comments.
  form.append("comments", input.comments);

  const removed = TRACKING_FILE_KINDS.filter(
    (kind) => input.files[kind] === null,
  );
  if (removed.length) form.append("removeFiles", removed.join(","));
  if (input.removedPhotoIds.length) {
    form.append("removePhotos", input.removedPhotoIds.join(","));
  }

  try {
    const { data } = await mgpApi.patch<TrackingRecordResponse>(
      `/tracking-records/${id}`,
      form,
    );
    return toTrackingRecord(data);
  } catch (error) {
    throwApiError(error, "No pudimos guardar el registro");
  }
};

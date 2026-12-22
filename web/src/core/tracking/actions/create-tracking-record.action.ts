import { throwApiError } from "@/core/api/api-error";
import { mgpApi } from "@/core/api/mgpApi";
import {
  TrackingRecord,
  TrackingRecordInput,
} from "@/core/tracking/interfaces/tracking-record.interface";
import {
  toFormData,
  toTrackingRecord,
  TrackingRecordResponse,
} from "@/core/tracking/tracking-record.mapper";

export const createTrackingRecord = async (
  input: TrackingRecordInput,
): Promise<TrackingRecord> => {
  const form = toFormData(input);
  if (input.comments) form.append("comments", input.comments);

  try {
    const { data } = await mgpApi.post<TrackingRecordResponse>(
      "/tracking-records",
      form,
    );
    return toTrackingRecord(data);
  } catch (error) {
    throwApiError(error, "No pudimos guardar el registro");
  }
};

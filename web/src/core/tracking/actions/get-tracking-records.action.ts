import { throwApiError } from "@/core/api/api-error";
import { mgpApi } from "@/core/api/mgpApi";
import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import {
  toTrackingRecord,
  TrackingRecordResponse,
} from "@/core/tracking/tracking-record.mapper";

/** The signed-in user's records, most recent date first. */
export const getTrackingRecords = async (): Promise<TrackingRecord[]> => {
  try {
    const { data } =
      await mgpApi.get<TrackingRecordResponse[]>("/tracking-records");
    return data.map(toTrackingRecord);
  } catch (error) {
    throwApiError(error, "No pudimos cargar tu seguimiento");
  }
};

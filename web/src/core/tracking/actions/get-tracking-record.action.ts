import { isAxiosError } from "axios";

import { throwApiError } from "@/core/api/api-error";
import { mgpApi } from "@/core/api/mgpApi";
import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import {
  toTrackingRecord,
  TrackingRecordResponse,
} from "@/core/tracking/tracking-record.mapper";

// 400: the id is not a UUID, so no record can have it.
const isNotFound = (error: unknown) =>
  isAxiosError(error) && [400, 404].includes(error.response?.status ?? 0);

/** Resolves to `null` when the record does not exist. */
export const getTrackingRecord = async (
  id: string,
): Promise<TrackingRecord | null> => {
  try {
    const { data } = await mgpApi.get<TrackingRecordResponse>(
      `/tracking-records/${id}`,
    );
    return toTrackingRecord(data);
  } catch (error) {
    if (isNotFound(error)) return null;
    throwApiError(error, "No pudimos cargar el registro");
  }
};

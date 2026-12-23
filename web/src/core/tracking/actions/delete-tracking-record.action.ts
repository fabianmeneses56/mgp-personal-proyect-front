import { isAxiosError } from "axios";

import { throwApiError } from "@/core/api/api-error";
import { mgpApi } from "@/core/api/mgpApi";

export const deleteTrackingRecord = async (id: string): Promise<void> => {
  try {
    await mgpApi.delete(`/tracking-records/${id}`);
  } catch (error) {
    // Already deleted, e.g. from another tab.
    if (isAxiosError(error) && error.response?.status === 404) return;
    throwApiError(error, "No pudimos eliminar el registro");
  }
};

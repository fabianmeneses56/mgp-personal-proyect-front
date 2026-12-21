import { isAxiosError } from "axios";

import { mgpApi } from "@/core/api/mgpApi";
import { throwApiError } from "@/core/api/api-error";

export const deleteMobilityFile = async (id: string): Promise<void> => {
  try {
    await mgpApi.delete(`/mobility-exercises/files/${id}`);
  } catch (error) {
    // 404: the file no longer exists (or is not ours) — same end result as a
    // successful delete, so the caller can drop it from the list.
    if (isAxiosError(error) && error.response?.status === 404) return;
    throwApiError(error, "Error al eliminar el archivo");
  }
};

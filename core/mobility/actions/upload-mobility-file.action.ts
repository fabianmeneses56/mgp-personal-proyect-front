import { isAxiosError } from "axios";

import { mgpApi } from "@/core/api/mgpApi";
import { throwApiError } from "@/core/api/api-error";
import {
  MobilityFile,
  PickedMobilityFile,
} from "@/core/mobility/interfaces/mobility-file.interface";

// The backend answers these in English; the user-facing copy is set here.
const STATUS_MESSAGES: Record<number, string> = {
  400: "Formato no soportado. Usa PDF, JPG, PNG o WebP.",
  413: "El archivo supera 5 MB.",
};

export const uploadMobilityFile = async (
  file: PickedMobilityFile,
): Promise<MobilityFile> => {
  try {
    // The endpoint rejects any field other than `file`.
    const formData = new FormData();
    formData.append("file", {
      uri: file.uri,
      name: file.fileName,
      type: file.mimeType,
    } as unknown as Blob);

    const { data } = await mgpApi.post<MobilityFile>(
      "/mobility-exercises/files",
      formData,
    );
    return data;
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status && STATUS_MESSAGES[status]) {
      throw new Error(STATUS_MESSAGES[status]);
    }
    throwApiError(error, "Error al subir el archivo");
  }
};

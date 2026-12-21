import { mgpApi } from "@/core/api/mgpApi";
import { throwApiError } from "@/core/api/api-error";
import { MobilityFile } from "@/core/mobility/interfaces/mobility-file.interface";

export const getMobilityFiles = async (): Promise<MobilityFile[]> => {
  try {
    const { data } = await mgpApi.get<MobilityFile[]>(
      "/mobility-exercises/files",
    );
    return data;
  } catch (error) {
    throwApiError(error, "Error al obtener los archivos de movilidad");
  }
};

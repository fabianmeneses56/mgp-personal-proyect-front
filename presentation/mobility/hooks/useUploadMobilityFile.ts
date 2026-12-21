import { useMutation, useQueryClient } from "@tanstack/react-query";

import { uploadMobilityFile } from "@/core/mobility/actions/upload-mobility-file.action";
import { MobilityFile } from "@/core/mobility/interfaces/mobility-file.interface";
import { showAlert } from "@/helpers/alerts/alert.service";
import { MOBILITY_FILES_QUERY_KEY } from "./useMobilityFiles";

// Lets other components (e.g. the screen's "Subiendo…" banner) observe an
// upload started from the header button via `useIsMutating`.
export const UPLOAD_MOBILITY_FILE_MUTATION_KEY = ["upload-mobility-file"];

export const useUploadMobilityFile = () => {
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationKey: UPLOAD_MOBILITY_FILE_MUTATION_KEY,
    mutationFn: uploadMobilityFile,
    onSuccess(uploaded) {
      // Show the new file right away, even before the list GET reflects it.
      queryClient.setQueryData<MobilityFile[]>(
        MOBILITY_FILES_QUERY_KEY,
        (current = []) => [
          uploaded,
          ...current.filter((file) => file.id !== uploaded.id),
        ],
      );
      queryClient.invalidateQueries({ queryKey: MOBILITY_FILES_QUERY_KEY });
    },
    onError(error) {
      showAlert("Error", error.message);
    },
  });

  return {
    upload: uploadMutation.mutate,
    isUploading: uploadMutation.isPending,
  };
};

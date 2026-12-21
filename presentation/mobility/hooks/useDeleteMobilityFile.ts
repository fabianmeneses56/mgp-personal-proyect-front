import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteMobilityFile } from "@/core/mobility/actions/delete-mobility-file.action";
import { MobilityFile } from "@/core/mobility/interfaces/mobility-file.interface";
import { showAlert } from "@/helpers/alerts/alert.service";
import { MOBILITY_FILES_QUERY_KEY } from "./useMobilityFiles";

export const useDeleteMobilityFile = () => {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: deleteMobilityFile,
    onSuccess(_, id) {
      queryClient.setQueryData<MobilityFile[]>(
        MOBILITY_FILES_QUERY_KEY,
        (current) => current?.filter((file) => file.id !== id),
      );
      queryClient.invalidateQueries({ queryKey: MOBILITY_FILES_QUERY_KEY });
    },
    onError(error) {
      showAlert("Error", error.message);
    },
  });

  return {
    remove: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
  };
};

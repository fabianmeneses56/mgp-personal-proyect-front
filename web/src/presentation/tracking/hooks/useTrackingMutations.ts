import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createTrackingRecord } from "@/core/tracking/actions/create-tracking-record.action";
import { deleteTrackingRecord } from "@/core/tracking/actions/delete-tracking-record.action";
import { updateTrackingRecord } from "@/core/tracking/actions/update-tracking-record.action";
import { TrackingRecordInput } from "@/core/tracking/interfaces/tracking-record.interface";
import { TRACKING_LIST_KEY, trackingRecordKey } from "./useTrackingRecords";

/** Creates the record, or updates it when `id` is given. */
export const useSaveTrackingRecord = (id?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TrackingRecordInput) =>
      id ? updateTrackingRecord(id, input) : createTrackingRecord(input),
    onSuccess(record) {
      queryClient.setQueryData(trackingRecordKey(record.id), record);
      queryClient.invalidateQueries({ queryKey: TRACKING_LIST_KEY });
    },
  });
};

export const useDeleteTrackingRecord = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteTrackingRecord(id),
    onSuccess() {
      // `null` = does not exist. Going back to its URL must not show a copy.
      queryClient.setQueryData(trackingRecordKey(id), null);
      queryClient.invalidateQueries({ queryKey: TRACKING_LIST_KEY });
    },
  });
};

import { useQuery } from "@tanstack/react-query";

import { getTrackingRecord } from "@/core/tracking/actions/get-tracking-record.action";
import { getTrackingRecords } from "@/core/tracking/actions/get-tracking-records.action";

export const TRACKING_LIST_KEY = ["tracking", "list"];
export const trackingRecordKey = (id: string) => ["tracking", "record", id];

export const useTrackingRecords = () =>
  useQuery({ queryKey: TRACKING_LIST_KEY, queryFn: getTrackingRecords });

/** `data` is `null` when the record does not exist. */
export const useTrackingRecord = (id: string) =>
  useQuery({
    queryKey: trackingRecordKey(id),
    queryFn: () => getTrackingRecord(id),
  });

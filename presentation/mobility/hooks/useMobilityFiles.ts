import { useQuery } from "@tanstack/react-query";

import { getMobilityFiles } from "@/core/mobility/actions/get-mobility-files.action";

export const MOBILITY_FILES_QUERY_KEY = ["mobility-files"];

export const useMobilityFiles = () => {
  const mobilityFilesQuery = useQuery({
    queryKey: MOBILITY_FILES_QUERY_KEY,
    queryFn: getMobilityFiles,
  });

  return { mobilityFilesQuery };
};

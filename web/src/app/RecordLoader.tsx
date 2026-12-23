import { ReactNode } from "react";

import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import { ButtonLink } from "@/presentation/common/components/Button";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/presentation/common/components/States";
import { useTrackingRecord } from "@/presentation/tracking/hooks/useTrackingRecords";

interface Props {
  id: string;
  children: (record: TrackingRecord) => ReactNode;
}

/** Loads the record of the URL and covers its loading, error and 404 states. */
const RecordLoader = ({ id, children }: Props) => {
  const { data: record, isError, refetch } = useTrackingRecord(id);

  if (record) return children(record);
  if (record === null) {
    return (
      <EmptyState title="Este registro no existe">
        <ButtonLink to="/" variant="secondary">
          Volver al seguimiento
        </ButtonLink>
      </EmptyState>
    );
  }
  if (isError) {
    return (
      <ErrorState message="No pudimos cargar el registro." onRetry={refetch} />
    );
  }
  return <LoadingState title="Cargando registro" />;
};

export default RecordLoader;

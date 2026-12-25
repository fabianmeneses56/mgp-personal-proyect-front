import {
  COMPARISON_KINDS,
  ComparisonKind,
  TrackingRecord,
} from "@/core/tracking/interfaces/tracking-record.interface";

interface ComparisonParams {
  kind?: string | null;
  /** Id of the record on the left. */
  a?: string | null;
  /** Id of the record on the right. */
  b?: string | null;
}

interface Comparison {
  kind: ComparisonKind;
  /** The records that have something of that kind. */
  candidates: TrackingRecord[];
  first?: TrackingRecord;
  second?: TrackingRecord;
}

/**
 * Decides what to compare from the URL, which can be incomplete or wrong.
 * `records` come most recent first, and by default the most recent goes second.
 */
export function pickComparison(
  records: TrackingRecord[],
  params: ComparisonParams,
): Comparison {
  const withKind = (kind: ComparisonKind) =>
    records.filter((record) =>
      kind === "photos" ? record.photos.length > 0 : record.files[kind],
    );

  const kind =
    COMPARISON_KINDS.find((option) => option === params.kind) ??
    COMPARISON_KINDS.find((option) => withKind(option).length >= 2) ??
    COMPARISON_KINDS[0];
  const candidates = withKind(kind);

  const a = candidates.find(({ id }) => id === params.a);
  const second =
    candidates.find(({ id }) => id === params.b) ??
    candidates.find((record) => record !== a);
  const first =
    a && a !== second
      ? a
      : (candidates[candidates.indexOf(second!) + 1] ??
        candidates.find((record) => record !== second));

  return { kind, candidates, first, second };
}

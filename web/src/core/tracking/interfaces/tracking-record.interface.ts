import { InbodyValues } from "@/core/tracking/interfaces/inbody.interface";

export const TRACKING_FILE_KINDS = ["diet", "inbody", "routine"] as const;
export type TrackingFileKind = (typeof TRACKING_FILE_KINDS)[number];

export const TRACKING_FILE_LABELS: Record<TrackingFileKind, string> = {
  diet: "Dieta",
  inbody: "InBody",
  routine: "Rutina",
};

/** What can be compared between two records. */
export const COMPARISON_KINDS = [...TRACKING_FILE_KINDS, "photos"] as const;
export type ComparisonKind = (typeof COMPARISON_KINDS)[number];

export const COMPARISON_LABELS: Record<ComparisonKind, string> = {
  ...TRACKING_FILE_LABELS,
  photos: "Fotos",
};

export interface TrackingFile {
  url: string;
  fileName?: string;
}

export interface TrackingPhoto {
  id: string;
  url: string;
}

export interface TrackingRecord {
  id: string;
  /** "YYYY-MM-DD", with no time so it never shifts a day between timezones. */
  date: string;
  comments: string;
  files: Record<TrackingFileKind, TrackingFile | null>;
  /** In the order they were saved. */
  photos: TrackingPhoto[];
  /** Typed by the user from the InBody sheet, never read from the PDF. */
  inbodyValues: InbodyValues | null;
}

export interface TrackingRecordInput {
  date: string;
  comments: string;
  /** Missing key: leave as is. `null`: remove. `File`: upload or replace. */
  files: Partial<Record<TrackingFileKind, File | null>>;
  /** Added after the ones the record already has. */
  newPhotos: File[];
  /** Only when updating: a new record has no saved photos. */
  removedPhotoIds: string[];
  /** Missing: leave as is. `null`: remove. */
  inbodyValues?: InbodyValues | null;
}

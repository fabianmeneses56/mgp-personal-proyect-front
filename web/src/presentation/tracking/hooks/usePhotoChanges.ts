import { useState } from "react";

import { TrackingPhoto } from "@/core/tracking/interfaces/tracking-record.interface";
import { shrinkPhoto } from "@/helpers/shrink-photo";

// The backend's limit for one request, not for the whole record.
const MAX_NEW_PHOTOS = 10;

/** The photos added to and removed from a record while its form is open. */
export const usePhotoChanges = (saved: TrackingPhoto[] = []) => {
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);

  const hasTooMany = newPhotos.length > MAX_NEW_PHOTOS;

  const add = async (files: File[]) => {
    setReadError(null);
    setIsReading(true);
    // One at a time: decoding several full-size photos can exhaust a phone.
    for (const file of files) {
      try {
        const photo = await shrinkPhoto(file);
        setNewPhotos((current) => [...current, photo]);
      } catch {
        setReadError("No pudimos leer una de las fotos.");
      }
    }
    setIsReading(false);
  };

  return {
    savedPhotos: saved.filter(({ id }) => !removedPhotoIds.includes(id)),
    newPhotos,
    removedPhotoIds,
    isReading,
    canSave: !isReading && !hasTooMany,
    error: hasTooMany
      ? `Puedes subir hasta ${MAX_NEW_PHOTOS} fotos a la vez y elegiste ${newPhotos.length}. Quita algunas para guardar.`
      : readError,
    add,
    removeSaved: (id: string) =>
      setRemovedPhotoIds((current) => [...current, id]),
    removeNew: (photo: File) =>
      setNewPhotos((current) => current.filter((other) => other !== photo)),
  };
};

export type PhotoChanges = ReturnType<typeof usePhotoChanges>;

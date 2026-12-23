import { useEffect, useRef } from "react";
import { IoClose, IoImagesOutline } from "react-icons/io5";

import { PhotoChanges } from "@/presentation/tracking/hooks/usePhotoChanges";
import fieldStyles from "./PdfField.module.css";
import styles from "./Photos.module.css";

const NewPhoto = ({ photo, alt }: { photo: File; alt: string }) => {
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(photo);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  return <img ref={image} alt={alt} className={styles.photo} />;
};

interface Props {
  photos: PhotoChanges;
  disabled: boolean;
}

const PhotosField = ({ photos, disabled }: Props) => {
  const { savedPhotos, newPhotos, isReading, error } = photos;

  const renderRemove = (number: number, onRemove: () => void) => (
    <button
      type="button"
      className={styles.remove}
      aria-label={`Quitar foto ${number}`}
      disabled={disabled}
      onClick={onRemove}
    >
      <IoClose size={18} />
    </button>
  );

  return (
    <>
      <div className={fieldStyles.field}>
        <div className={fieldStyles.badge}>
          <IoImagesOutline size={22} />
        </div>
        <div className={fieldStyles.info}>
          <p className={fieldStyles.label}>Agregar fotos</p>
          <p className={fieldStyles.hint} role="status">
            {isReading
              ? "Preparando las fotos…"
              : "Elige una o varias, o arrástralas aquí"}
          </p>
          {error && (
            <p role="alert" className={fieldStyles.error}>
              {error}
            </p>
          )}
        </div>
        {/* The browser itself handles files dropped on the input. */}
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          aria-label="Agregar fotos"
          className={fieldStyles.input}
          disabled={disabled || isReading}
          onChange={(event) => {
            const picked = Array.from(event.target.files ?? []);
            // Allows picking the same photo again after removing it.
            event.target.value = "";
            if (picked.length) photos.add(picked);
          }}
        />
      </div>

      {savedPhotos.length + newPhotos.length > 0 && (
        <ul className={styles.grid}>
          {savedPhotos.map(({ id, url }, index) => (
            <li key={id} className={styles.item}>
              <img
                src={url}
                alt={`Foto ${index + 1}`}
                loading="lazy"
                className={styles.photo}
              />
              {renderRemove(index + 1, () => photos.removeSaved(id))}
            </li>
          ))}
          {newPhotos.map((photo, index) => {
            const number = savedPhotos.length + index + 1;
            return (
              <li key={`new-${index}`} className={styles.item}>
                <NewPhoto photo={photo} alt={`Foto ${number}`} />
                {renderRemove(number, () => photos.removeNew(photo))}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
};

export default PhotosField;

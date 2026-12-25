import { useState } from "react";

import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import { formatDate } from "@/helpers/dates";
import styles from "./PhotoPicker.module.css";
import PhotoViewer from "./PhotoViewer";

/** One large photo of a record, and its other photos to swap it for. */
const PhotoPicker = ({ date, photos }: Pick<TrackingRecord, "date" | "photos">) => {
  const [selected, setSelected] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const index = Math.min(selected, photos.length - 1);

  return (
    <>
      <button
        type="button"
        className={styles.open}
        aria-label={`Ver foto ${index + 1}`}
        onClick={() => setIsOpen(true)}
      >
        <img
          src={photos[index].url}
          alt={`Foto ${index + 1}, ${formatDate(date)}`}
          className={styles.photo}
        />
      </button>

      {photos.length > 1 && (
        <div className={styles.thumbnails}>
          {photos.map(({ id, url }, option) => (
            <button
              key={id}
              type="button"
              className={styles.thumbnail}
              aria-label={`Elegir foto ${option + 1}`}
              aria-pressed={option === index}
              onClick={() => setSelected(option)}
            >
              <img src={url} alt="" />
            </button>
          ))}
        </div>
      )}

      {isOpen && (
        <PhotoViewer
          photos={photos}
          initialIndex={index}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default PhotoPicker;

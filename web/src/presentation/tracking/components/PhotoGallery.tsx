import { useState } from "react";
import { IoGitCompareOutline } from "react-icons/io5";

import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import { TextLink } from "@/presentation/common/components/TextLink";
import styles from "./Photos.module.css";
import PhotoViewer from "./PhotoViewer";

interface Props extends Pick<TrackingRecord, "photos"> {
  recordId: string;
}

const PhotoGallery = ({ recordId, photos }: Props) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!photos.length) return null;

  return (
    <section className={styles.gallery} aria-labelledby="photos-title">
      <div className={styles.header}>
        <h2 id="photos-title">Fotos</h2>
        <TextLink to={`/comparar?tipo=photos&b=${recordId}`}>
          Comparar fotos <IoGitCompareOutline size={16} />
        </TextLink>
      </div>
      <ul className={styles.grid}>
        {photos.map(({ id, url }, index) => (
          <li key={id} className={styles.item}>
            <button
              type="button"
              className={styles.open}
              aria-label={`Ver foto ${index + 1}`}
              onClick={() => setOpenIndex(index)}
            >
              <img src={url} alt="" loading="lazy" className={styles.photo} />
            </button>
          </li>
        ))}
      </ul>

      {openIndex !== null && (
        <PhotoViewer
          photos={photos}
          initialIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </section>
  );
};

export default PhotoGallery;

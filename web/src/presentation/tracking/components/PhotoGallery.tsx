import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import styles from "./Photos.module.css";

const PhotoGallery = ({ photos }: Pick<TrackingRecord, "photos">) =>
  photos.length > 0 && (
    <section className={styles.gallery} aria-labelledby="photos-title">
      <h2 id="photos-title">Fotos</h2>
      <ul className={styles.grid}>
        {photos.map(({ id, url }, index) => (
          <li key={id} className={styles.item}>
            <a href={url} target="_blank" rel="noreferrer">
              <img
                src={url}
                alt={`Foto ${index + 1}`}
                loading="lazy"
                className={styles.photo}
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );

export default PhotoGallery;

import {
  MouseEvent,
  TouchEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { IoChevronBack, IoChevronForward, IoClose } from "react-icons/io5";

import { TrackingPhoto } from "@/core/tracking/interfaces/tracking-record.interface";
import styles from "./PhotoViewer.module.css";

const ZOOM = 2.5;
const MIN_SWIPE_PX = 50;

interface Zoom {
  /** Width of the enlarged photo, in pixels. */
  width: number;
  /** The clicked point, as a fraction of the photo. */
  x: number;
  y: number;
}

interface Props {
  photos: TrackingPhoto[];
  initialIndex: number;
  onClose: () => void;
}

/** Full-screen photos. Mount it to open it and unmount it to close it. */
const PhotoViewer = ({ photos, initialIndex, onClose }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [selected, setSelected] = useState(initialIndex);
  const [zoom, setZoom] = useState<Zoom | null>(null);

  const last = photos.length - 1;
  // A refetch can bring fewer photos while the viewer is open.
  const index = Math.min(selected, last);

  const goTo = (target: number) => {
    if (target < 0 || target > last) return;
    setSelected(target);
    setZoom(null);
  };

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Otherwise the photo gets the focus, and Safari draws a ring around it.
    element?.focus();
    return () => element?.close();
  }, []);

  // On the window: at either end the focused button disappears, and from then
  // on the dialog itself gets no key events.
  useEffect(() => {
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "ArrowLeft") goTo(index - 1);
      if (key === "ArrowRight") goTo(index + 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  // Keeps the clicked point in view once the photo has grown.
  useLayoutEffect(() => {
    const element = stage.current;
    if (!zoom || !element) return;
    element.scrollLeft = zoom.x * element.scrollWidth - element.clientWidth / 2;
    element.scrollTop = zoom.y * element.scrollHeight - element.clientHeight / 2;
  }, [zoom]);

  const toggleZoom = (event: MouseEvent<HTMLButtonElement>) => {
    if (zoom) return setZoom(null);
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect();
    // `detail` is 0 when the click came from the keyboard: zoom to the center.
    const isPointer = event.detail > 0;
    setZoom({
      width: width * ZOOM,
      x: isPointer ? (event.clientX - left) / width : 0.5,
      y: isPointer ? (event.clientY - top) / height : 0.5,
    });
  };

  const onTouchStart = ({ touches }: TouchEvent) => {
    // Two fingers are the browser's own pinch, and after it one finger pans.
    const isPinched = (window.visualViewport?.scale ?? 1) > 1;
    touchStart.current =
      touches.length === 1 && !zoom && !isPinched
        ? { x: touches[0].clientX, y: touches[0].clientY }
        : null;
  };

  const onTouchEnd = ({ changedTouches }: TouchEvent) => {
    if (!touchStart.current) return;
    const deltaX = changedTouches[0].clientX - touchStart.current.x;
    const deltaY = changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(deltaX) < MIN_SWIPE_PX || Math.abs(deltaX) < Math.abs(deltaY))
      return;
    goTo(deltaX < 0 ? index + 1 : index - 1);
  };

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={styles.viewer}
      aria-label="Visor de fotos"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div
        ref={stage}
        className={styles.stage}
        data-testid="photo-stage"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => (touchStart.current = null)}
      >
        <button
          type="button"
          className={styles.zoom}
          aria-label={zoom ? "Ajustar foto" : "Ampliar foto"}
          onClick={toggleZoom}
        >
          <img
            key={photos[index].id}
            src={photos[index].url}
            alt={`Foto ${index + 1}`}
            draggable={false}
            className={zoom ? styles.enlarged : styles.fitted}
            style={zoom ? { width: zoom.width } : undefined}
          />
        </button>
      </div>

      <p className={styles.counter} aria-live="polite">
        {index + 1} de {photos.length}
      </p>
      {index > 0 && (
        <button
          type="button"
          className={`${styles.control} ${styles.previous}`}
          aria-label="Foto anterior"
          onClick={() => goTo(index - 1)}
        >
          <IoChevronBack size={24} />
        </button>
      )}
      {index < last && (
        <button
          type="button"
          className={`${styles.control} ${styles.next}`}
          aria-label="Foto siguiente"
          onClick={() => goTo(index + 1)}
        >
          <IoChevronForward size={24} />
        </button>
      )}
      <button
        type="button"
        className={`${styles.control} ${styles.close}`}
        aria-label="Cerrar"
        onClick={onClose}
      >
        <IoClose size={24} />
      </button>
    </dialog>
  );
};

export default PhotoViewer;

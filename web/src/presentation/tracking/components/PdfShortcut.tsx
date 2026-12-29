import { IconType } from "react-icons";
import { IoOpenOutline } from "react-icons/io5";

import styles from "./PdfShortcut.module.css";

interface Props {
  title: string;
  detail: string;
  url: string;
  icon: IconType;
}

/** Card on the home that opens a PDF in one tap. */
const PdfShortcut = ({ title, detail, url, icon: Icon }: Props) => (
  <a className={styles.card} href={url} target="_blank" rel="noreferrer">
    <span className={styles.icon}>
      <Icon size={22} />
    </span>
    <span className={styles.info}>
      <span className={styles.title}>{title}</span>
      <span className={styles.detail}>{detail}</span>
    </span>
    <IoOpenOutline size={20} className={styles.open} />
  </a>
);

export default PdfShortcut;

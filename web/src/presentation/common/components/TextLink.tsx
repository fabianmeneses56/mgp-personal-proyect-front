import { ReactNode } from "react";
import { IoOpenOutline } from "react-icons/io5";
import { Link } from "react-router";

import styles from "./TextLink.module.css";

interface Props {
  to: string;
  children: ReactNode;
}

export const TextLink = ({ to, children }: Props) => (
  <Link to={to} className={styles.link}>
    {children}
  </Link>
);

/** Opens a stored file in a new browser tab. */
export const NewTabLink = ({ url }: { url: string }) => (
  <a className={styles.link} href={url} target="_blank" rel="noreferrer">
    Abrir en otra pestaña <IoOpenOutline size={16} />
  </a>
);

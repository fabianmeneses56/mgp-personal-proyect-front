import { ReactNode } from "react";

import styles from "./States.module.css";

export const LoadingState = ({ title }: { title: string }) => (
  <div className={styles.card} role="status">
    <div className={styles.spinner} />
    <h2>{title}</h2>
  </div>
);

interface EmptyStateProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

export const EmptyState = ({
  title,
  description,
  children,
}: EmptyStateProps) => (
  <div className={styles.card}>
    <h2>{title}</h2>
    {description && <p className={styles.description}>{description}</p>}
    {children}
  </div>
);

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export const ErrorState = ({ message, onRetry }: ErrorStateProps) => (
  <div className={styles.card} role="alert">
    <h2>{message}</h2>
    <button type="button" className={styles.retry} onClick={onRetry}>
      Reintentar
    </button>
  </div>
);

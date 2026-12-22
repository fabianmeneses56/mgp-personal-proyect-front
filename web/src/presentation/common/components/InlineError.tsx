import styles from "./InlineError.module.css";

const InlineError = ({ message }: { message?: string | null }) =>
  message ? (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  ) : null;

export default InlineError;

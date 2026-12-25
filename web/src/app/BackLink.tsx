import { IoChevronBack } from "react-icons/io5";

import { TextLink } from "@/presentation/common/components/TextLink";
import styles from "./BackLink.module.css";

/** Back to the list of records. */
const BackLink = () => (
  <div className={styles.back}>
    <TextLink to="/">
      <IoChevronBack size={16} /> Tu seguimiento
    </TextLink>
  </div>
);

export default BackLink;

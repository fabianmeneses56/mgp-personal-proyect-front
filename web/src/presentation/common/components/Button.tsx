import { ComponentProps } from "react";
import { Link, LinkProps } from "react-router";

import styles from "./Button.module.css";

interface Appearance {
  variant?: "primary" | "secondary" | "danger";
  large?: boolean;
}

const classNames = ({ variant = "primary", large }: Appearance) =>
  [styles.button, styles[variant], large && styles.large]
    .filter(Boolean)
    .join(" ");

export const Button = ({
  variant,
  large,
  type = "button",
  ...rest
}: Appearance & ComponentProps<"button">) => (
  <button type={type} className={classNames({ variant, large })} {...rest} />
);

export const ButtonLink = ({
  variant,
  large,
  ...rest
}: Appearance & LinkProps) => (
  <Link className={classNames({ variant, large })} {...rest} />
);

import { FormEvent, useState } from "react";
import {
  IoArrowForwardOutline,
  IoBarbellOutline,
  IoEyeOffOutline,
  IoEyeOutline,
  IoLockClosedOutline,
  IoMailOutline,
} from "react-icons/io5";
import { Navigate, useLocation } from "react-router";

import { LoginFailureReason } from "@/core/auth/interfaces/login-result";
import { useAuthStore } from "@/presentation/auth/store/useAuthStore";
import { Button } from "@/presentation/common/components/Button";
import InlineError from "@/presentation/common/components/InlineError";
import styles from "./LoginScreen.module.css";

const ERROR_MESSAGES: Record<LoginFailureReason, string> = {
  "invalid-credentials": "Usuario o contraseña no son correctos",
  network: "No pudimos conectar con el servidor. Revisa tu conexión.",
  unknown: "Ocurrió un error inesperado. Inténtalo de nuevo.",
};

const LoginScreen = () => {
  const status = useAuthStore((state) => state.status);
  const login = useAuthStore((state) => state.login);
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === "authenticated") {
    return <Navigate to={location.state?.from ?? "/"} replace />;
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsPosting(true);
    const result = await login(email, password);
    setIsPosting(false);
    if (!result.ok) setError(ERROR_MESSAGES[result.reason]);
  };

  return (
    <main className={styles.page}>
      <title>Ingresar · MGP Tracker</title>
      <div className={styles.content}>
        <div className={styles.logo}>
          <IoBarbellOutline size={28} />
        </div>
        <h1>Ingresar</h1>
        <p className={styles.subtitle}>Usa la misma cuenta de la app</p>

        <form className={styles.form} onSubmit={onSubmit}>
          <div className={styles.field}>
            <IoMailOutline size={20} />
            <input
              type="email"
              required
              autoComplete="username"
              aria-label="Correo electrónico"
              placeholder="Correo electrónico"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className={styles.field}>
            <IoLockClosedOutline size={20} />
            <input
              type={isPasswordVisible ? "text" : "password"}
              required
              autoComplete="current-password"
              aria-label="Contraseña"
              placeholder="Contraseña"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className={styles.toggle}
              aria-label={
                isPasswordVisible ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              onClick={() => setIsPasswordVisible((visible) => !visible)}
            >
              {isPasswordVisible ? (
                <IoEyeOffOutline size={20} />
              ) : (
                <IoEyeOutline size={20} />
              )}
            </button>
          </div>

          <InlineError message={error} />

          <Button type="submit" large disabled={isPosting}>
            Ingresar <IoArrowForwardOutline size={19} />
          </Button>
        </form>
      </div>
    </main>
  );
};

export default LoginScreen;

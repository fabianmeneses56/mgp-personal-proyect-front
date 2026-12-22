import { IoBarbellOutline, IoLogOutOutline } from "react-icons/io5";
import { Link, Navigate, Outlet, useLocation } from "react-router";

import { useAuthStore } from "@/presentation/auth/store/useAuthStore";
import {
  ErrorState,
  LoadingState,
} from "@/presentation/common/components/States";
import styles from "./AppLayout.module.css";

/** Gates every signed-in route and gives them the shared header. */
const AppLayout = () => {
  const { status, user, checkStatus, logout } = useAuthStore();
  const location = useLocation();

  if (status === "checking" || status === "error") {
    return (
      <div className={styles.centered}>
        {status === "checking" ? (
          <LoadingState title="Cargando tu sesión" />
        ) : (
          <ErrorState
            message="No pudimos conectar con el servidor."
            onRetry={checkStatus}
          />
        )}
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link to="/" className={styles.brand}>
            <span className={styles.logo}>
              <IoBarbellOutline size={20} />
            </span>
            MGP Tracker
          </Link>
          <div className={styles.account}>
            <span className={styles.name}>{user?.fullName}</span>
            <button type="button" className={styles.logout} onClick={logout}>
              <IoLogOutOutline size={18} /> Salir
            </button>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
};

export default AppLayout;

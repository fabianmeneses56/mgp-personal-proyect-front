import { Navigate, RouteObject } from "react-router";

import AppLayout from "./AppLayout";
import CompareScreen from "./screens/CompareScreen";
import LoginScreen from "./screens/LoginScreen";
import TrackingDetailScreen from "./screens/TrackingDetailScreen";
import {
  EditTrackingScreen,
  NewTrackingScreen,
} from "./screens/TrackingFormScreen";
import TrackingListScreen from "./screens/TrackingListScreen";

export const routes: RouteObject[] = [
  { path: "/login", element: <LoginScreen /> },
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <TrackingListScreen /> },
      { path: "/comparar", element: <CompareScreen /> },
      { path: "/registros/nuevo", element: <NewTrackingScreen /> },
      { path: "/registros/:id", element: <TrackingDetailScreen /> },
      { path: "/registros/:id/editar", element: <EditTrackingScreen /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
];

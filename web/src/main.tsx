import "@fontsource-variable/hanken-grotesk";
import "@/presentation/theme/tokens.css";
import "@/presentation/theme/inbody.css";
import "@/presentation/theme/global.css";

import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";

import { routes } from "@/app/router";
import { useAuthStore } from "@/presentation/auth/store/useAuthStore";
import { queryClient } from "@/presentation/common/query-client";

void useAuthStore.getState().checkStatus();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={createBrowserRouter(routes)} />
    </QueryClientProvider>
  </StrictMode>,
);

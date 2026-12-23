import axios, { isAxiosError } from "axios";

import { tokenStorage } from "@/helpers/token-storage";

export const mgpApi = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// Registered by the auth store. Importing the store here would be circular.
let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

const isLogin = (url?: string) => !!url?.includes("/auth/login");

mgpApi.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token && !isLogin(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

mgpApi.interceptors.response.use(undefined, (error) => {
  if (
    isAxiosError(error) &&
    error.response?.status === 401 &&
    !isLogin(error.config?.url)
  ) {
    onUnauthorized();
  }
  return Promise.reject(error);
});

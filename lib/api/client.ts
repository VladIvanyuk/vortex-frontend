import axios from "axios";

import { validateBaseURL } from "@/lib/api/interceptors/request.interceptor";
import { handleResponseError } from "@/lib/api/interceptors/response.interceptor";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL?.trim(),
});

apiClient.interceptors.request.use(validateBaseURL);
apiClient.interceptors.response.use(undefined, handleResponseError);

import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
    baseURL: "https://healthcare234-60080595804.development.catalystserverless.in",
    headers: {
        "Content-Type": "application/json"
    },
    timeout: 15000
});

// Request Interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("healthcare_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor with 1-time retry mechanism & global error toasts
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error.config;
        
        // Retry logic: Retry once if network error or 5xx server error
        if (config && !config._retry && (!error.response || error.response.status >= 500)) {
            config._retry = true;
            try {
                return await api(config);
            } catch (retryErr) {
                return Promise.reject(retryErr);
            }
        }
        
        const message = error.response?.data?.message || error.message || "An unexpected error occurred";
        console.error("API Error:", error);
        
        return Promise.reject(error);
    }
);

export default api;

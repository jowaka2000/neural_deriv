import axios from "axios";

const axiosClient = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL,
});

// Automatically add trailing slash to avoid 307 redirects
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("ACCESS_TOKEN");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Ensure URL ends with a slash
  if (config.url && !config.url.endsWith("/")) {
    config.url += "/";
  }
  
  return config;
});

axiosClient.interceptors.response.use(
  (res) => res,
  (err) => {
    const { response } = err;
    if (response && (response.status === 401 || response.status === 419)) {
      localStorage.removeItem("ACCESS_TOKEN");
      window.dispatchEvent(new CustomEvent('forceLogout'));
    }
    throw err;
  }
);

export default axiosClient;
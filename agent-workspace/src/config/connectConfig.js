export const CONNECT_CONFIG = {
  CCP_URL:
    import.meta.env.VITE_CONNECT_CCP_URL ||
    "https://digiclarity-training-v1.my.connect.aws/ccp-v2/",
  ENABLE_LOCAL_SIMULATOR: true, // Lets you test incoming Chat/Voice cards locally even before AWS Connect is wired
  API_BASE_URL: "http://localhost:3000/api",
  USE_MOCK_BACKEND: false,
};

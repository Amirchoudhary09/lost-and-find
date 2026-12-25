const configuredApi = process.env.REACT_APP_API_URL?.trim().replace(/\/+$/, "");
export const api = configuredApi || (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "/api");

// Google OAuth 2.0 Web Client ID
export const googleClientId = "592443870312-deu2h3hgl7rag8mlqhfnrjv04ahquaku.apps.googleusercontent.com";

const API_BASE_URL = import.meta.env.PROD ? "" : "http://localhost:5001";
const PYTHON_API_BASE_URL = import.meta.env.PROD ? "" : "http://localhost:5002"; // Adjust if Python service is deployed differently

export { API_BASE_URL, PYTHON_API_BASE_URL };

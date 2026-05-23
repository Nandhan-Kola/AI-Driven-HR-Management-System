const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

function getHeaders(isFormData = false) {
  const token = localStorage.getItem("token");
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (!isFormData) headers["Content-Type"] = "application/json";
  return headers;
}

async function request(method, endpoint, data = null, isFormData = false) {
  const options = {
    method,
    headers: getHeaders(isFormData),
  };

  if (data) {
    options.body = isFormData ? data : JSON.stringify(data);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, options);

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    return;
  }

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(json.message || json.error || "Request failed");
  }

  return json;
}

const api = {
  get: (endpoint) => request("GET", endpoint),
  post: (endpoint, data, isFormData = false) => request("POST", endpoint, data, isFormData),
  put: (endpoint, data) => request("PUT", endpoint, data),
  delete: (endpoint) => request("DELETE", endpoint),
};

export default api;

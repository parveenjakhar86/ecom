const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitButton = document.getElementById("submitButton");
const message = document.getElementById("message");
const API_BASE_URL = "http://localhost:5002";

if (localStorage.getItem("adminToken")) {
  window.location.href = "./dashboard.html";
}

const setMessage = (text, type) => {
  message.textContent = text;
  message.className = `message ${type}`;
};

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  submitButton.disabled = true;
  submitButton.textContent = "Logging in...";
  setMessage("", "");

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      if (isJson) {
        throw new Error(data.msg || data.message || "Login failed");
      }

      throw new Error(
        `Login failed (${response.status}). Backend returned non-JSON response. ` +
        `Check that API is running at ${API_BASE_URL}.`
      );
    }

    if (!isJson) {
      throw new Error(
        `Unexpected response format from API. Expected JSON but got: ${contentType || "unknown"}`
      );
    }

    if (data.token) {
      localStorage.setItem("adminToken", data.token);
    }

    if (data.admin) {
      localStorage.setItem("adminUser", JSON.stringify(data.admin));
    }

    setMessage("Login successful.", "success");
    setTimeout(() => {
      window.location.href = "./dashboard.html";
    }, 350);
  } catch (error) {
    setMessage(error.message || "Unable to login.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Login";
  }
});
const API_BASE_URL = "http://localhost:5002";

const form = document.getElementById("userLoginForm");
const emailInput = document.getElementById("userEmail");
const passwordInput = document.getElementById("userPassword");
const submitButton = document.getElementById("userSubmitButton");
const message = document.getElementById("userMessage");
const tokenBox = document.getElementById("userTokenBox");

const setMessage = (text, type = "") => {
  message.textContent = text;
  message.className = `message ${type}`;
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  submitButton.disabled = true;
  submitButton.textContent = "Logging in...";
  setMessage("", "");

  try {
    const response = await fetch(`${API_BASE_URL}/api/user/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: emailInput.value.trim(),
        password: passwordInput.value
      })
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const errorText = typeof data === "string" ? data : (data.msg || "Login failed");
      setMessage(errorText, "error");
      tokenBox.textContent = typeof data === "string" ? data : JSON.stringify(data, null, 2);
      tokenBox.classList.remove("hidden-box");
      return;
    }

    setMessage("User login successful.", "success");
    localStorage.setItem("shopUserToken", data.token || "");
    localStorage.setItem("shopUser", JSON.stringify(data.user || null));
    tokenBox.textContent = JSON.stringify(data, null, 2);
    tokenBox.classList.remove("hidden-box");

    setTimeout(() => {
      window.location.href = "./products.html";
    }, 450);
  } catch (error) {
    setMessage(`Request failed: ${error.message}`, "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Login as User";
  }
});
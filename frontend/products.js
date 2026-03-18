const API_BASE_URL = "http://localhost:5002";

const refreshProductsButton = document.getElementById("refreshProductsButton");
const userLogoutButton = document.getElementById("userLogoutButton");
const productsMessage = document.getElementById("productsMessage");
const productsGrid = document.getElementById("productsGrid");
const welcomeUser = document.getElementById("welcomeUser");

const token = localStorage.getItem("shopUserToken");
const user = JSON.parse(localStorage.getItem("shopUser") || "null");

if (!token) {
  window.location.href = "./user-login.html";
}

if (user && user.name) {
  welcomeUser.textContent = `Welcome, ${user.name}`;
}

const setMessage = (text, type = "") => {
  productsMessage.textContent = text;
  productsMessage.className = `products-message ${type}`;
};

const safeLogout = () => {
  localStorage.removeItem("shopUserToken");
  localStorage.removeItem("shopUser");
  window.location.href = "./user-login.html";
};

const renderProducts = (products) => {
  if (!products.length) {
    productsGrid.innerHTML = '<p class="empty-products">No products found.</p>';
    return;
  }

  productsGrid.innerHTML = products.map((product) => `
    <article class="product-card">
      <img class="product-image" src="${product.imageUrl || "https://via.placeholder.com/640x420?text=Product"}" alt="${product.name}">
      <div class="product-body">
        <p class="label">${product.category || "General"}</p>
        <h2>${product.name}</h2>
        <p class="product-description">${product.description || "No description available."}</p>
        <div class="product-meta">
          <p class="product-price">Rs. ${Number(product.price || 0).toLocaleString("en-IN")}</p>
          <p class="product-stock">Stock: ${product.stock ?? 0}</p>
        </div>
      </div>
    </article>
  `).join("");
};

const loadProducts = async () => {
  setMessage("Loading products...");

  try {
    const response = await fetch(`${API_BASE_URL}/api/user/products`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      if (response.status === 401 || response.status === 400 || response.status === 403) {
        setMessage(typeof data === "string" ? data : (data.msg || "Session expired"), "error");
        setTimeout(() => {
          safeLogout();
        }, 800);
        return;
      }

      setMessage(typeof data === "string" ? data : (data.msg || "Failed to load products"), "error");
      return;
    }

    renderProducts(data.products || []);
    setMessage(`Loaded ${data.count || 0} product(s).`, "success");
  } catch (error) {
    setMessage(`Request failed: ${error.message}`, "error");
  }
};

refreshProductsButton.addEventListener("click", loadProducts);
userLogoutButton.addEventListener("click", safeLogout);

loadProducts();
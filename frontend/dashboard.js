const API_BASE_URL = "http://localhost:5002";

const logoutButton = document.getElementById("logoutButton");
const adminName = document.getElementById("adminName");
const adminEmail = document.getElementById("adminEmail");
const apiStatus = document.getElementById("apiStatus");
const dashboardResponse = document.getElementById("dashboardResponse");
const refreshUsersButton = document.getElementById("refreshUsersButton");
const usersMessage = document.getElementById("usersMessage");
const usersList = document.getElementById("usersList");
const refreshOrdersButton = document.getElementById("refreshOrdersButton");
const ordersMessage = document.getElementById("ordersMessage");
const ordersList = document.getElementById("ordersList");

const token = localStorage.getItem("adminToken");
const admin = JSON.parse(localStorage.getItem("adminUser") || "null");

if (!token) {
  window.location.href = "./index.html";
}

if (admin) {
  adminName.textContent = admin.name || "-";
  adminEmail.textContent = admin.email || "-";
}

logoutButton.addEventListener("click", () => {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminUser");
  window.location.href = "./index.html";
});

const setUsersMessage = (text, type = "") => {
  usersMessage.textContent = text;
  usersMessage.className = `users-message ${type}`;
};

const setOrdersMessage = (text, type = "") => {
  ordersMessage.textContent = text;
  ordersMessage.className = `orders-message ${type}`;
};

const safeHandleAuthFailure = (status) => {
  if (status === 401 || status === 400) {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    setTimeout(() => {
      window.location.href = "./index.html";
    }, 700);
  }
};

const apiRequest = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json() : await response.text();

  return { response, data };
};

const loadDashboard = async () => {
  try {
    const { response, data } = await apiRequest(`${API_BASE_URL}/api/admin/dashboard`, {
      method: "GET"
    });

    if (!response.ok) {
      apiStatus.textContent = "Unauthorized";
      safeHandleAuthFailure(response.status);

      dashboardResponse.textContent = typeof data === "string"
        ? data
        : JSON.stringify(data, null, 2);
      return;
    }

    apiStatus.textContent = "Connected";
    dashboardResponse.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    apiStatus.textContent = "Offline";
    dashboardResponse.textContent = `Failed to load dashboard: ${error.message}`;
  }
};

const renderUsers = (users) => {
  if (!users.length) {
    usersList.innerHTML = '<p class="empty-users">No users found.</p>';
    return;
  }

  usersList.innerHTML = users.map((user) => {
    const statusText = user.isBlocked ? "Blocked" : "Active";
    const statusClass = user.isBlocked ? "status-chip blocked" : "status-chip active";
    const actionButton = user.isBlocked
      ? `<button class="mini-button" data-action="unblock" data-id="${user._id}">Unblock</button>`
      : `<button class="mini-button" data-action="block" data-id="${user._id}">Block</button>`;

    return `
      <article class="user-row">
        <div>
          <p class="user-name">${user.name || "-"}</p>
          <p class="user-email">${user.email || "-"}</p>
        </div>
        <p class="${statusClass}">${statusText}</p>
        <div class="user-actions">
          ${actionButton}
          <button class="mini-button danger" data-action="delete" data-id="${user._id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");
};

const loadUsers = async () => {
  setUsersMessage("Loading users...");

  try {
    const { response, data } = await apiRequest(`${API_BASE_URL}/api/admin/users`, {
      method: "GET"
    });

    if (!response.ok) {
      safeHandleAuthFailure(response.status);
      setUsersMessage(
        typeof data === "string" ? data : (data.msg || "Failed to load users"),
        "error"
      );
      usersList.innerHTML = "";
      return;
    }

    renderUsers(data.users || []);
    setUsersMessage(`Loaded ${data.count || 0} user(s).`, "success");
  } catch (error) {
    setUsersMessage(`Failed to load users: ${error.message}`, "error");
    usersList.innerHTML = "";
  }
};

const mutateUser = async (id, action) => {
  const endpointMap = {
    block: `${API_BASE_URL}/api/admin/users/${id}/block`,
    unblock: `${API_BASE_URL}/api/admin/users/${id}/unblock`,
    delete: `${API_BASE_URL}/api/admin/users/${id}`
  };

  const methodMap = {
    block: "PATCH",
    unblock: "PATCH",
    delete: "DELETE"
  };

  try {
    const { response, data } = await apiRequest(endpointMap[action], {
      method: methodMap[action]
    });

    if (!response.ok) {
      safeHandleAuthFailure(response.status);
      setUsersMessage(
        typeof data === "string" ? data : (data.msg || "Action failed"),
        "error"
      );
      return;
    }

    setUsersMessage(
      typeof data === "string" ? data : (data.msg || "Action completed"),
      "success"
    );
    loadUsers();
  } catch (error) {
    setUsersMessage(`Action failed: ${error.message}`, "error");
  }
};

refreshUsersButton.addEventListener("click", () => {
  loadUsers();
});

usersList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const { action, id } = button.dataset;
  if (!action || !id) {
    return;
  }

  mutateUser(id, action);
});

const renderOrders = (orders) => {
  if (!orders.length) {
    ordersList.innerHTML = '<p class="empty-orders">No orders found.</p>';
    return;
  }

  ordersList.innerHTML = orders.map((order) => {
    const statusOptions = ["pending", "processing", "shipped", "delivered", "cancelled"];
    const statusButtons = statusOptions.map(s => {
      const isActive = order.status === s ? "active" : "";
      return `<button class="status-button ${isActive}" data-order-id="${order._id}" data-status="${s}">${s}</button>`;
    }).join("");

    return `
      <article class="order-row">
        <div class="order-info">
          <p class="order-id">${order.orderId || "-"}</p>
          <p class="order-customer">${order.customerName || "-"} (${order.customerEmail || "-"})</p>
          <p class="order-amount">₹${order.totalAmount || "0"}</p>
        </div>
        <div class="order-status-buttons">
          ${statusButtons}
        </div>
      </article>
    `;
  }).join("");
};

const loadOrders = async () => {
  setOrdersMessage("Loading orders...");

  try {
    const { response, data } = await apiRequest(`${API_BASE_URL}/api/admin/orders`, {
      method: "GET"
    });

    if (!response.ok) {
      safeHandleAuthFailure(response.status);
      setOrdersMessage(
        typeof data === "string" ? data : (data.msg || "Failed to load orders"),
        "error"
      );
      ordersList.innerHTML = "";
      return;
    }

    renderOrders(data.orders || []);
    setOrdersMessage(`Loaded ${data.count || 0} order(s).`, "success");
  } catch (error) {
    setOrdersMessage(`Failed to load orders: ${error.message}`, "error");
    ordersList.innerHTML = "";
  }
};

const updateOrderStatus = async (orderId, status) => {
  try {
    const { response, data } = await apiRequest(
      `${API_BASE_URL}/api/admin/orders/${orderId}/status`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      }
    );

    if (!response.ok) {
      safeHandleAuthFailure(response.status);
      setOrdersMessage(
        typeof data === "string" ? data : (data.msg || "Failed to update order"),
        "error"
      );
      return;
    }

    setOrdersMessage(
      typeof data === "string" ? data : (data.msg || "Order updated"),
      "success"
    );
    loadOrders();
  } catch (error) {
    setOrdersMessage(`Failed to update order: ${error.message}`, "error");
  }
};

refreshOrdersButton.addEventListener("click", () => {
  loadOrders();
});

ordersList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-order-id]");
  if (!button) {
    return;
  }

  const { orderId, status } = button.dataset;
  if (!orderId || !status) {
    return;
  }

  updateOrderStatus(orderId, status);
});

loadDashboard();
loadUsers();
loadOrders();
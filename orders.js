const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

const searchToggle = document.getElementById("searchToggle");
const mobileSearch = document.getElementById("mobileSearch");

const searchInput = document.getElementById("searchInput");
const mobileSearchInput = document.getElementById("mobileSearchInput");
const searchClose = document.getElementById("searchClose");

const cartCount = document.getElementById("cartCount");

const ordersList = document.getElementById("ordersList");
const emptyOrders = document.getElementById("emptyOrders");
const noOrderResults = document.getElementById("noOrderResults");
const ordersCount = document.getElementById("ordersCount");

let orders = JSON.parse(localStorage.getItem("nexoraOrders")) || [];

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];

  let count = 0;

  cart.forEach((item) => {
    count += Number(item.quantity) || 0;
  });

  cartCount.textContent = count;
}

updateCartCount();

menuToggle.addEventListener("click", () => {
  mobileMenu.classList.toggle("active");
  menuToggle.classList.toggle("active");

  const isOpen = mobileMenu.classList.contains("active");

  menuToggle.setAttribute("aria-expanded", isOpen);
});

const mobileLinks = mobileMenu.querySelectorAll("a");

mobileLinks.forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.classList.remove("active");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

searchToggle.addEventListener("click", () => {
  mobileSearch.classList.toggle("active");
  searchToggle.classList.toggle("active");

  const isOpen = mobileSearch.classList.contains("active");

  searchToggle.setAttribute("aria-expanded", isOpen);

  if (isOpen) {
    mobileSearchInput.focus();
  }
});

function searchOrders(value) {
  const searchValue = value.toLowerCase().trim();

  if (!searchValue) {
    renderOrders(orders);
    return;
  }

  const filteredOrders = [];

  orders.forEach((order) => {
    const customerName =
      `${order.firstName || ""} ${order.lastName || ""}`.toLowerCase();

    const orderId = String(order.id || "").toLowerCase();

    const matchedItems = (order.items || []).filter((item) => {
      return (item.name || "").toLowerCase().includes(searchValue);
    });

    const customerMatched =
      customerName.includes(searchValue) || orderId.includes(searchValue);

    if (matchedItems.length > 0) {
      filteredOrders.push({
        ...order,
        items: matchedItems,
      });
    } else if (customerMatched) {
      filteredOrders.push(order);
    }
  });

  renderOrders(filteredOrders);
}

searchInput.addEventListener("input", () => {
  mobileSearchInput.value = searchInput.value;
  searchOrders(searchInput.value);

  searchClose.classList.toggle("visible", searchInput.value.length > 0);
});

mobileSearchInput.addEventListener("input", () => {
  searchInput.value = mobileSearchInput.value;
  searchOrders(mobileSearchInput.value);

  searchClose.classList.toggle("visible", mobileSearchInput.value.length > 0);
});

searchClose.addEventListener("click", () => {
  searchInput.value = "";
  mobileSearchInput.value = "";

  searchClose.classList.remove("visible");

  renderOrders(orders);
});

function formatPrice(price) {
  return `$${(Number(price) || 0).toFixed(2)}`;
}

function formatDate(date) {
  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function renderOrders(orderList) {
  ordersList.innerHTML = "";

  ordersCount.textContent = `${orderList.length} ${orderList.length === 1 ? "order" : "orders"} found`;

  if (orders.length === 0) {
    emptyOrders.style.display = "block";
    ordersList.style.display = "none";
    noOrderResults.style.display = "none";
    return;
  }

  emptyOrders.style.display = "none";

  if (orderList.length === 0) {
    ordersList.style.display = "none";
    noOrderResults.style.display = "block";
    return;
  }

  ordersList.style.display = "flex";
  noOrderResults.style.display = "none";

  orderList.forEach((order) => {
    const items = order.items || [];

    const subtotal = Number(
      order.subtotal ??
        items.reduce((sum, item) => {
          return sum + Number(item.price) * Number(item.quantity);
        }, 0),
    );

    const discount = Number(order.discount) || 0;

    const total =
      order.total !== undefined ? Number(order.total) : subtotal - discount;

    const status = order.status || "Pending";

    const statusClass =
      status.toLowerCase() === "completed"
        ? "completed"
        : status.toLowerCase() === "cancelled"
          ? "cancelled"
          : "";

    const orderCard = document.createElement("article");

    orderCard.className = "order-card";

    orderCard.innerHTML = `
  <div class="order-card-header">
    <div>
      <p class="order-id">
        Order #${order.id || "N/A"}
      </p>

      <p class="order-date">
        <i class="fa-regular fa-calendar"></i>
        ${formatDate(order.date)}
      </p>
    </div>

    <span class="order-status ${statusClass}">
      ${status}
    </span>
  </div>

  <div class="order-customer">
    <p>
      <i class="fa-regular fa-user"></i>
      ${order.firstName} ${order.lastName}
    </p>

    <p>
      <i class="fa-regular fa-envelope"></i>
      ${order.email}
    </p>

    <p>
      <i class="fa-solid fa-phone"></i>
      ${order.phone}
    </p>

    <p>
      <i class="fa-solid fa-location-dot"></i>
      ${order.address}
    </p>
  </div>

  <div class="order-products">
    ${items
      .map(
        (item) => `
        <div class="order-product">

          <div class="order-product-image">
            <img
              src="${item.image}"
              alt="${item.name}"
              onerror="this.style.display='none'"
            />
          </div>

          <div class="order-product-info">
            <span class="product-category">
              ${item.category || "Electronics"}
            </span>

            <h3>${item.name}</h3>

            <p>Quantity: ${Number(item.quantity) || 0}</p>
          </div>

          <p class="order-product-price">
            ${formatPrice(Number(item.price) * Number(item.quantity))}
          </p>

        </div>
      `,
      )
      .join("")}
  </div>

  <div class="order-summary">

    <h3 class="summary-heading">Order Summary</h3>

    <div class="order-summary-row">
      <span>Subtotal</span>
      <strong>${formatPrice(subtotal)}</strong>
    </div>

    <div class="order-summary-row">
      <span>Discount</span>
      <strong class="order-discount">
        -${formatPrice(discount)}
      </strong>
    </div>

    <div class="order-summary-row">
      <span>Shipping</span>
      <strong class="order-discount">Free</strong>
    </div>

    <div class="order-total">
      <span>Total</span>
      <strong>${formatPrice(total)}</strong>
    </div>

  </div>
`;

    ordersList.appendChild(orderCard);
  });
}

orders.reverse();

renderOrders(orders);

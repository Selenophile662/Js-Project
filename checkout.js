const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

const searchToggle = document.getElementById("searchToggle");
const mobileSearch = document.getElementById("mobileSearch");

const searchClose = document.getElementById("searchClose");

const desktopSearch = document.getElementById("searchInput");
const mobileSearchInput = document.getElementById("mobileSearchInput");

function closeMenu() {
  if (!menuToggle || !mobileMenu) return;

  menuToggle.classList.remove("active");
  mobileMenu.classList.remove("active");
  menuToggle.setAttribute("aria-expanded", "false");
}

function openMenu() {
  if (!menuToggle || !mobileMenu) return;

  menuToggle.classList.add("active");
  mobileMenu.classList.add("active");
  menuToggle.setAttribute("aria-expanded", "true");
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.contains("active");

    if (isOpen) {
      closeMenu();
    } else {
      openMenu();

      if (mobileSearch) mobileSearch.classList.remove("active");
      if (searchToggle) {
        searchToggle.classList.remove("active");
        searchToggle.setAttribute("aria-expanded", "false");
      }
    }
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

if (searchToggle && mobileSearch) {
  searchToggle.addEventListener("click", () => {
    const isOpen = mobileSearch.classList.contains("active");

    mobileSearch.classList.toggle("active");
    searchToggle.classList.toggle("active");

    searchToggle.setAttribute("aria-expanded", String(!isOpen));

    closeMenu();

    if (!isOpen && mobileSearchInput) {
      setTimeout(() => {
        mobileSearchInput.focus();
      }, 200);
    }
  });
}

if (desktopSearch && mobileSearchInput) {
  desktopSearch.addEventListener("input", () => {
    mobileSearchInput.value = desktopSearch.value;

    if (searchClose) {
      searchClose.classList.toggle(
        "visible",
        desktopSearch.value.trim() !== "",
      );
    }
  });

  mobileSearchInput.addEventListener("input", () => {
    desktopSearch.value = mobileSearchInput.value;

    if (searchClose) {
      searchClose.classList.toggle(
        "visible",
        mobileSearchInput.value.trim() !== "",
      );
    }
  });
}

if (searchClose) {
  searchClose.addEventListener("click", () => {
    if (desktopSearch) desktopSearch.value = "";
    if (mobileSearchInput) mobileSearchInput.value = "";

    searchClose.classList.remove("visible");

    if (desktopSearch) desktopSearch.focus();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();

    if (mobileSearch) mobileSearch.classList.remove("active");

    if (searchToggle) {
      searchToggle.classList.remove("active");
      searchToggle.setAttribute("aria-expanded", "false");
    }
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    closeMenu();

    if (mobileSearch) mobileSearch.classList.remove("active");

    if (searchToggle) {
      searchToggle.classList.remove("active");
      searchToggle.setAttribute("aria-expanded", "false");
    }
  }
});

let cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];

let stockData = JSON.parse(localStorage.getItem("nexoraStock")) || {};

let orders = JSON.parse(localStorage.getItem("nexoraOrders")) || [];

const checkoutForm = document.getElementById("checkoutForm");

const checkoutItems = document.getElementById("checkoutItems");

const summaryItemCount = document.getElementById("summaryItemCount");

const emptyCheckout = document.getElementById("emptyCheckout");

const checkoutSubtotal = document.getElementById("checkoutSubtotal");

const checkoutDiscount = document.getElementById("checkoutDiscount");

const checkoutTotal = document.getElementById("checkoutTotal");

const checkoutLayout = document.querySelector(".checkout-layout");

const orderSuccess = document.getElementById("orderSuccess");

const successOrderId = document.getElementById("successOrderId");

const successCustomer = document.getElementById("successCustomer");

const successTotal = document.getElementById("successTotal");

const cartCounter = document.getElementById("cartCount");

const firstName = document.getElementById("firstName");
const lastName = document.getElementById("lastName");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
const address = document.getElementById("address");

async function loadStock() {
  try {
    const response = await fetch("./api/data.json");

    if (!response.ok) {
      throw new Error("Products could not be loaded");
    }

    const data = await response.json();

    data.items.forEach((product) => {
      if (stockData[product.id] === undefined) {
        stockData[product.id] = Number(product.stock);
      }
    });

    localStorage.setItem("nexoraStock", JSON.stringify(stockData));

    renderCheckout();
  } catch (error) {
    console.log(error);
    alert("Products could not be loaded. Please try again.");
  }
}

function updateCartCount() {
  const totalItems = cart.reduce((total, item) => {
    return total + Number(item.quantity);
  }, 0);

  if (cartCounter) {
    cartCounter.textContent = totalItems;
  }
}

function getDiscount(subtotal) {
  const coupon = localStorage.getItem("nexoraCouponApplied");

  if (coupon === "true") {
    return subtotal * 0.1;
  }

  return 0;
}

function renderCheckout() {
  cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];

  updateCartCount();

  if (!checkoutItems) return;

  checkoutItems.innerHTML = "";

  if (cart.length === 0) {
    if (emptyCheckout) emptyCheckout.style.display = "block";
    if (checkoutForm) checkoutForm.style.display = "none";

    if (summaryItemCount) summaryItemCount.textContent = "0";
    if (checkoutSubtotal) checkoutSubtotal.textContent = "$0.00";
    if (checkoutDiscount) checkoutDiscount.textContent = "$0.00";
    if (checkoutTotal) checkoutTotal.textContent = "$0.00";

    return;
  }

  if (emptyCheckout) emptyCheckout.style.display = "none";
  if (checkoutForm) checkoutForm.style.display = "block";

  let subtotal = 0;
  let totalItems = 0;

  cart.forEach((item) => {
    const quantity = Number(item.quantity);
    const price = Number(item.price);

    subtotal += price * quantity;
    totalItems += quantity;

    const itemElement = document.createElement("div");

    itemElement.className = "checkout-item";

    itemElement.innerHTML = `
      <div class="checkout-item-image">
        <img src="${item.image}" alt="${item.name}">
      </div>

      <div class="checkout-item-info">
        <h4>${item.name}</h4>
        <p>Quantity: ${quantity}</p>
        <span>$${(price * quantity).toFixed(2)}</span>
      </div>
    `;

    checkoutItems.appendChild(itemElement);
  });

  const discount = getDiscount(subtotal);
  const total = subtotal - discount;

  if (summaryItemCount) {
    summaryItemCount.textContent = totalItems;
  }

  if (checkoutSubtotal) {
    checkoutSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  }

  if (checkoutDiscount) {
    checkoutDiscount.textContent = `-$${discount.toFixed(2)}`;
  }

  if (checkoutTotal) {
    checkoutTotal.textContent = `$${total.toFixed(2)}`;
  }
}

function showError(input, message, errorId) {
  const errorElement = document.getElementById(errorId);

  if (errorElement) {
    errorElement.textContent = message;
  }

  if (input) {
    input.classList.add("invalid");
  }
}

function clearError(input, errorId) {
  const errorElement = document.getElementById(errorId);

  if (errorElement) {
    errorElement.textContent = "";
  }

  if (input) {
    input.classList.remove("invalid");
  }
}

function validateForm() {
  let isValid = true;

  const nameRegex = /^[A-Za-zƏəÖöÜüĞğÇçŞşİı\s'-]{2,}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?[0-9\s()-]{7,20}$/;

  if (!nameRegex.test(firstName.value.trim())) {
    showError(firstName, "Enter a valid first name.", "firstNameError");
    isValid = false;
  } else {
    clearError(firstName, "firstNameError");
  }

  if (!nameRegex.test(lastName.value.trim())) {
    showError(lastName, "Enter a valid last name.", "lastNameError");
    isValid = false;
  } else {
    clearError(lastName, "lastNameError");
  }

  if (!emailRegex.test(email.value.trim())) {
    showError(email, "Enter a valid email address.", "emailError");
    isValid = false;
  } else {
    clearError(email, "emailError");
  }

  if (!phoneRegex.test(phone.value.trim())) {
    showError(phone, "Enter a valid phone number.", "phoneError");
    isValid = false;
  } else {
    clearError(phone, "phoneError");
  }

  if (address.value.trim().length < 5) {
    showError(
      address,
      "Address must be at least 5 characters.",
      "addressError",
    );
    isValid = false;
  } else {
    clearError(address, "addressError");
  }

  return isValid;
}

function checkStock() {
  for (const item of cart) {
    const availableStock = Number(stockData[item.id]);
    const requestedQuantity = Number(item.quantity);

    if (
      stockData[item.id] === undefined ||
      requestedQuantity > availableStock ||
      availableStock <= 0
    ) {
      alert(
        `${item.name} does not have enough stock. Available quantity: ${
          stockData[item.id] ?? 0
        }`,
      );

      return false;
    }
  }

  return true;
}

function completeOrder(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  if (!validateForm()) {
    return;
  }

  if (!checkStock()) {
    return;
  }

  let subtotal = 0;

  cart.forEach((item) => {
    subtotal += Number(item.price) * Number(item.quantity);
  });

  const discount = getDiscount(subtotal);
  const total = subtotal - discount;

  const order = {
    id: "NX-" + Date.now(),

    firstName: firstName.value.trim(),
    lastName: lastName.value.trim(),

    email: email.value.trim(),
    phone: phone.value.trim(),
    address: address.value.trim(),

    items: cart.map((item) => ({
      ...item,
      quantity: Number(item.quantity),
      price: Number(item.price),
    })),

    subtotal: subtotal,
    discount: discount,
    total: total,

    date: new Date().toISOString(),

    status: "Pending",
  };

  cart.forEach((item) => {
    stockData[item.id] = Number(stockData[item.id]) - Number(item.quantity);
  });

  localStorage.setItem("nexoraStock", JSON.stringify(stockData));

  orders.push(order);

  localStorage.setItem("nexoraOrders", JSON.stringify(orders));

  localStorage.removeItem("nexoraCart");
  localStorage.removeItem("nexoraCouponApplied");

  cart = [];

  updateCartCount();

  if (checkoutLayout) {
    checkoutLayout.style.display = "none";
  }

  if (orderSuccess) {
    orderSuccess.style.display = "block";
  }

  if (successOrderId) {
    successOrderId.textContent = order.id;
  }

  if (successCustomer) {
    successCustomer.textContent = `${order.firstName} ${order.lastName}`;
  }

  if (successTotal) {
    successTotal.textContent = `$${total.toFixed(2)}`;
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

if (checkoutForm) {
  checkoutForm.addEventListener("submit", completeOrder);
}

if (firstName) {
  firstName.addEventListener("input", () => {
    clearError(firstName, "firstNameError");
  });
}

if (lastName) {
  lastName.addEventListener("input", () => {
    clearError(lastName, "lastNameError");
  });
}

if (email) {
  email.addEventListener("input", () => {
    clearError(email, "emailError");
  });
}

if (phone) {
  phone.addEventListener("input", () => {
    clearError(phone, "phoneError");
  });
}

if (address) {
  address.addEventListener("input", () => {
    clearError(address, "addressError");
  });
}

updateCartCount();

loadStock();

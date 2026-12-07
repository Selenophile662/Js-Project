const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

const searchToggle = document.getElementById("searchToggle");
const mobileSearch = document.getElementById("mobileSearch");

const desktopSearch = document.getElementById("searchInput");
const mobileSearchInput = document.getElementById("mobileSearchInput");
const searchClose = document.getElementById("searchClose");

const cartCounter = document.getElementById("cartCount");

function closeMenu() {
  menuToggle.classList.remove("active");
  mobileMenu.classList.remove("active");

  menuToggle.setAttribute("aria-expanded", "false");
}

function openMenu() {
  menuToggle.classList.add("active");
  mobileMenu.classList.add("active");

  menuToggle.setAttribute("aria-expanded", "true");
}

menuToggle.addEventListener("click", () => {
  if (mobileMenu.classList.contains("active")) {
    closeMenu();
  } else {
    openMenu();

    mobileSearch.classList.remove("active");
    searchToggle.classList.remove("active");

    searchToggle.setAttribute("aria-expanded", "false");
  }
});

mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

searchToggle.addEventListener("click", () => {
  const isOpen = mobileSearch.classList.contains("active");

  mobileSearch.classList.toggle("active");
  searchToggle.classList.toggle("active");

  searchToggle.setAttribute("aria-expanded", String(!isOpen));

  closeMenu();

  if (!isOpen) {
    setTimeout(() => {
      mobileSearchInput.focus();
    }, 200);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();

    mobileSearch.classList.remove("active");
    searchToggle.classList.remove("active");

    searchToggle.setAttribute("aria-expanded", "false");
  }
});

const cartItems = document.getElementById("cartItems");
const cartContent = document.getElementById("cartContent");
const cartEmpty = document.getElementById("cartEmpty");

const cartItemsCount = document.getElementById("cartItemsCount");

const cartSubtotal = document.getElementById("cartSubtotal");
const cartDiscount = document.getElementById("cartDiscount");
const cartShipping = document.getElementById("cartShipping");
const cartTotal = document.getElementById("cartTotal");

const clearCartButton = document.getElementById("clearCart");

const couponInput = document.getElementById("couponInput");
const applyCouponButton = document.getElementById("applyCoupon");
const couponMessage = document.getElementById("couponMessage");

const checkoutButton = document.getElementById("checkoutButton");

class Cart {
  constructor(items = []) {
    this.items = items;
  }

  getTotalItems() {
    return this.items.reduce((total, item) => {
      return total + Number(item.quantity);
    }, 0);
  }

  getSubtotal() {
    return this.items.reduce((total, item) => {
      return total + Number(item.price) * Number(item.quantity);
    }, 0);
  }

  removeItem(id) {
    this.items = this.items.filter((item) => {
      return String(item.id) !== String(id);
    });
  }

  save() {
    localStorage.setItem("nexoraCart", JSON.stringify(this.items));
  }
}

let cart;

try {
  const savedCart = JSON.parse(localStorage.getItem("nexoraCart"));

  cart = new Cart(Array.isArray(savedCart) ? savedCart : []);
} catch (error) {
  console.error("Cart loading error:", error);
  cart = new Cart();
}

let couponApplied =
  JSON.parse(localStorage.getItem("nexoraCouponApplied")) || false;

function saveCart() {
  cart.save();
}

function updateCartCount() {
  cartCounter.textContent = cart.getTotalItems();
}

function renderCart(searchValue = "") {
  cartItems.innerHTML = "";

  const totalItems = cart.getTotalItems();

  cartItemsCount.textContent = `${totalItems} ${totalItems === 1 ? "Item" : "Items"}`;

  updateCartCount();

  if (cart.items.length === 0) {
    cartContent.style.display = "none";
    cartEmpty.style.display = "block";

    couponApplied = false;

    localStorage.removeItem("nexoraCouponApplied");

    couponInput.value = "";
    couponMessage.textContent = "";

    updateSummary();

    return;
  }

  cartContent.style.display = "grid";
  cartEmpty.style.display = "none";

  const filteredCart = cart.items.filter((item) => {
    return item.name.toLowerCase().includes(searchValue.toLowerCase());
  });

  if (filteredCart.length === 0) {
    cartItems.innerHTML = `
      <p class="no-products">No products found.</p>
    `;
  }

  filteredCart.forEach((item) => {
    const cartItem = document.createElement("div");

    cartItem.className = "cart-item";

    const stockText =
      item.stock !== undefined ? `Stock: ${item.stock}` : "Premium Electronics";

    const stockLimit = item.stock !== undefined ? Number(item.stock) : Infinity;

    cartItem.innerHTML = `
      <img src="${item.image}" alt="${item.name}">

      <div class="cart-item-info">
        <h3>${item.name}</h3>

        <p>${stockText}</p>

        <span class="cart-item-price">
          $${Number(item.price).toFixed(2)}
        </span>
      </div>

      <div class="cart-item-actions">

        <div class="quantity-control">

          <button
            class="decrease-quantity"
            data-id="${item.id}"
            type="button"
            aria-label="Decrease quantity"
          >
            −
          </button>

          <span>${item.quantity}</span>

          <button
            class="increase-quantity"
            data-id="${item.id}"
            type="button"
            aria-label="Increase quantity"
            ${Number(item.quantity) >= stockLimit ? "disabled" : ""}
          >
            +
          </button>

        </div>

        <button
          class="remove-cart-item"
          data-id="${item.id}"
          type="button"
          aria-label="Remove product"
        >
          <i class="fa-solid fa-trash"></i>
        </button>

      </div>
    `;

    cartItems.appendChild(cartItem);
  });

  updateSummary();
}

function updateSummary() {
  const subtotal = cart.getSubtotal();

  const discount = couponApplied ? subtotal * 0.1 : 0;

  const total = subtotal - discount;

  cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;

  cartDiscount.textContent = `-$${discount.toFixed(2)}`;

  cartShipping.textContent = "Free";

  cartTotal.textContent = `$${total.toFixed(2)}`;
}

function increaseQuantity(id) {
  const item = cart.items.find((product) => {
    return String(product.id) === String(id);
  });

  if (!item) return;

  if (item.stock !== undefined && Number(item.quantity) >= Number(item.stock)) {
    alert("Sorry! Available stock limit reached.");
    return;
  }

  item.quantity++;

  saveCart();
  renderCart(desktopSearch.value);
}

function decreaseQuantity(id) {
  const item = cart.items.find((product) => {
    return String(product.id) === String(id);
  });

  if (!item) return;

  if (item.quantity > 1) {
    item.quantity--;
  } else {
    cart.removeItem(id);
  }

  saveCart();
  renderCart(desktopSearch.value);
}

function removeCartItem(id) {
  cart.removeItem(id);

  saveCart();
  renderCart(desktopSearch.value);
}

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  const id = button.dataset.id;

  if (button.classList.contains("increase-quantity")) {
    increaseQuantity(id);
  }

  if (button.classList.contains("decrease-quantity")) {
    decreaseQuantity(id);
  }

  if (button.classList.contains("remove-cart-item")) {
    removeCartItem(id);
  }
});

clearCartButton.addEventListener("click", () => {
  if (cart.items.length === 0) return;

  const confirmed = confirm("Are you sure you want to clear your cart?");

  if (!confirmed) return;

  cart.items = [];
  couponApplied = false;

  localStorage.removeItem("nexoraCouponApplied");

  saveCart();
  renderCart();
});

applyCouponButton.addEventListener("click", () => {
  const code = couponInput.value.trim().toUpperCase();

  if (cart.items.length === 0) return;

  if (code === "JS10") {
    couponApplied = true;

    localStorage.setItem("nexoraCouponApplied", JSON.stringify(true));

    couponMessage.textContent = "10% discount applied successfully!";
    couponMessage.style.color = "#7bd88f";
  } else {
    couponApplied = false;

    localStorage.setItem("nexoraCouponApplied", JSON.stringify(false));

    couponMessage.textContent = "Invalid coupon code.";
    couponMessage.style.color = "#ff6b81";
  }

  updateSummary();
});

function searchCart(value) {
  desktopSearch.value = value;
  mobileSearchInput.value = value;

  searchClose.classList.toggle("visible", value.trim() !== "");

  renderCart(value.trim());
}

desktopSearch.addEventListener("input", () => {
  searchCart(desktopSearch.value);
});

mobileSearchInput.addEventListener("input", () => {
  searchCart(mobileSearchInput.value);
});

searchClose.addEventListener("click", () => {
  searchCart("");
  desktopSearch.focus();
});

checkoutButton.addEventListener("click", () => {
  if (cart.items.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  window.location.href = "checkout.html";
});

renderCart();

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

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    closeMenu();

    mobileSearch.classList.remove("active");
    searchToggle.classList.remove("active");

    searchToggle.setAttribute("aria-expanded", "false");
  }
});

const wishlistGrid = document.getElementById("wishlistGrid");
const wishlistEmpty = document.getElementById("wishlistEmpty");
const wishlistCount = document.getElementById("wishlistCount");
const wishlistTemplate = document.getElementById("wishlistTemplate");

const categoryFilter = document.getElementById("categoryFilter");

let favorites = JSON.parse(localStorage.getItem("nexoraFavorites")) || [];

let products = [];

let selectedCategory = "All";

let cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];

function saveCart() {
  localStorage.setItem("nexoraCart", JSON.stringify(cart));
}

function updateCartCount() {
  const totalItems = cart.reduce((total, item) => {
    return total + item.quantity;
  }, 0);

  cartCounter.textContent = totalItems;
}

async function loadWishlist() {
  try {
    const response = await fetch("./api/data.json");

    if (!response.ok) {
      throw new Error("Products could not be loaded");
    }

    const data = await response.json();

    products = data.items;

    renderWishlist();
  } catch (error) {
    console.log(error);

    wishlistGrid.innerHTML = `
      <p>Products could not be loaded.</p>
    `;
  }
}

function renderCategories(favoriteProducts) {
  const categories = [
    "All",
    ...new Set(favoriteProducts.map((product) => product.category)),
  ];

  if (!categories.includes(selectedCategory)) {
    selectedCategory = "All";
  }

  categoryFilter.innerHTML = "";

  categories.forEach((category) => {
    const button = document.createElement("button");

    button.className = "category-btn";

    button.textContent = category === "All" ? "All Products" : category;

    if (category === selectedCategory) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      selectedCategory = category;

      renderWishlist(desktopSearch.value.trim());
    });

    categoryFilter.appendChild(button);
  });
}

function renderWishlist(searchValue = "") {
  wishlistGrid.innerHTML = "";

  const favoriteProducts = products.filter((product) =>
    favorites.some((id) => String(id) === String(product.id)),
  );

  wishlistCount.textContent = `${favoriteProducts.length} Items`;

  if (favoriteProducts.length === 0) {
    categoryFilter.innerHTML = "";

    wishlistEmpty.classList.add("active");

    return;
  }

  wishlistEmpty.classList.remove("active");

  renderCategories(favoriteProducts);

  const filteredProducts = favoriteProducts.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      product.category.toLowerCase().includes(searchValue.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (filteredProducts.length === 0) {
    wishlistGrid.innerHTML = `
      <div class="wishlist-no-results">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h3>No products found</h3>
        <p>Try another category or search.</p>
      </div>
    `;

    return;
  }

  filteredProducts.forEach((product) => {
    const clone = wishlistTemplate.content.cloneNode(true);

    const card = clone.querySelector(".wishlist-card");
    const image = clone.querySelector(".product-image img");
    const category = clone.querySelector(".product-category");
    const name = clone.querySelector(".product-name");
    const description = clone.querySelector(".product-description");
    const stock = clone.querySelector(".product-stock");
    const price = clone.querySelector(".product-price");

    const heartButton = clone.querySelector(".wishlist-button");
    const addButton = clone.querySelector(".add-button");

    card.dataset.id = product.id;
    image.src = product.image;
    image.alt = product.name;

    category.textContent = product.category;
    name.textContent = product.name;

    image.dataset.id = product.id;
    name.dataset.id = product.id;

    description.textContent = product.description || "";

    stock.textContent = `Stock: ${product.stock}`;

    price.textContent = `$${product.price}`;

    heartButton.dataset.id = product.id;
    addButton.dataset.id = product.id;

    if (product.stock <= 0) {
      addButton.disabled = true;

      addButton.innerHTML = `
        <i class="fa-solid fa-ban"></i>
        Out of Stock
      `;
    }

    wishlistGrid.appendChild(clone);
  });
}

function searchWishlist(value) {
  desktopSearch.value = value;
  mobileSearchInput.value = value;

  searchClose.classList.toggle("visible", value.trim() !== "");

  renderWishlist(value.trim());
}

desktopSearch.addEventListener("input", () => {
  searchWishlist(desktopSearch.value);
});

mobileSearchInput.addEventListener("input", () => {
  searchWishlist(mobileSearchInput.value);
});

searchClose.addEventListener("click", () => {
  searchWishlist("");

  desktopSearch.focus();
});

function removeFavorite(id) {
  favorites = favorites.filter(
    (favoriteId) => String(favoriteId) !== String(id),
  );

  localStorage.setItem("nexoraFavorites", JSON.stringify(favorites));

  renderWishlist(desktopSearch.value);
}

function addToCart(id) {
  const product = products.find((item) => String(item.id) === String(id));

  if (!product || product.stock <= 0) {
    return;
  }

  const cartItem = cart.find((item) => String(item.id) === String(id));

  if (cartItem) {
    cartItem.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
      quantity: 1,
    });
  }

  product.stock--;

  saveCart();

  updateCartCount();

  renderWishlist(desktopSearch.value);

  console.log("Cart:", cart);
}

const productModal = document.getElementById("productModal");

const modalClose = document.getElementById("modalClose");

const modalImage = document.getElementById("modalImage");

const modalCategory = document.getElementById("modalCategory");

const modalName = document.getElementById("modalName");

const modalPrice = document.getElementById("modalPrice");

const modalStock = document.getElementById("modalStock");

const modalDescription = document.getElementById("modalDescription");

const modalAddToCart = document.getElementById("modalAddToCart");

const modalWishlist = document.getElementById("modalWishlist");

let selectedProductId = null;

function openProductModal(id) {
  const product = products.find((item) => String(item.id) === String(id));

  if (!product) return;

  selectedProductId = product.id;

  modalImage.src = product.image;
  modalImage.alt = product.name;

  modalCategory.textContent = product.category;
  modalName.textContent = product.name;
  modalPrice.textContent = `$${product.price}`;
  modalStock.textContent = `Stock: ${product.stock}`;
  modalDescription.textContent = product.description || "";

  modalAddToCart.disabled = product.stock <= 0;

  modalAddToCart.innerHTML =
    product.stock <= 0
      ? "Out of Stock"
      : '<i class="fa-solid fa-bag-shopping"></i> Add to Cart';

  updateModalWishlist();

  productModal.classList.add("active");

  document.body.style.overflow = "hidden";
}

function closeProductModal() {
  productModal.classList.remove("active");

  document.body.style.overflow = "";

  selectedProductId = null;
}

function updateModalWishlist() {
  const isFavorite = favorites.some(
    (favoriteId) => String(favoriteId) === String(selectedProductId),
  );

  const icon = modalWishlist.querySelector("i");

  if (isFavorite) {
    modalWishlist.classList.add("active");
    icon.className = "fa-solid fa-heart";
  } else {
    modalWishlist.classList.remove("active");
    icon.className = "fa-regular fa-heart";
  }
}

modalClose.addEventListener("click", closeProductModal);

productModal.addEventListener("click", (event) => {
  if (event.target === productModal) {
    closeProductModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && productModal.classList.contains("active")) {
    closeProductModal();
  }
});

modalAddToCart.addEventListener("click", () => {
  if (selectedProductId === null) return;

  addToCart(selectedProductId);

  const product = products.find(
    (item) => String(item.id) === String(selectedProductId),
  );

  if (!product) return;

  modalStock.textContent = `Stock: ${product.stock}`;

  modalAddToCart.disabled = product.stock <= 0;

  modalAddToCart.innerHTML =
    product.stock <= 0
      ? "Out of Stock"
      : '<i class="fa-solid fa-bag-shopping"></i> Add to Cart';
});

modalWishlist.addEventListener("click", () => {
  if (selectedProductId === null) return;

  removeFavorite(selectedProductId);

  updateModalWishlist();
});

wishlistGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (button && button.classList.contains("wishlist-button")) {
    removeFavorite(button.dataset.id);
    return;
  }

  if (button && button.classList.contains("add-button")) {
    addToCart(button.dataset.id);
    return;
  }

  const productElement = event.target.closest(
    ".product-image img, .product-name",
  );

  if (productElement) {
    openProductModal(productElement.dataset.id);
  }
});

updateCartCount();

loadWishlist();

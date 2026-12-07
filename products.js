const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

const searchToggle = document.getElementById("searchToggle");
const mobileSearch = document.getElementById("mobileSearch");

const searchClose = document.getElementById("searchClose");

const desktopSearch = document.getElementById("searchInput");
const mobileSearchInput = document.getElementById("mobileSearchInput");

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
  const isOpen = mobileMenu.classList.contains("active");

  if (isOpen) {
    closeMenu();
  } else {
    openMenu();

    mobileSearch.classList.remove("active");
    searchToggle.classList.remove("active");

    searchToggle.setAttribute("aria-expanded", "false");
  }
});

mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    closeMenu();
  });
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

desktopSearch.addEventListener("input", () => {
  mobileSearchInput.value = desktopSearch.value;

  searchClose.classList.toggle("visible", desktopSearch.value.trim() !== "");

  filterProducts(desktopSearch.value);
});

searchClose.addEventListener("click", () => {
  desktopSearch.value = "";
  mobileSearchInput.value = "";

  searchClose.classList.remove("visible");

  desktopSearch.focus();

  filterProducts("");
});

mobileSearchInput.addEventListener("input", () => {
  desktopSearch.value = mobileSearchInput.value;

  searchClose.classList.toggle("visible", desktopSearch.value.trim() !== "");

  filterProducts(mobileSearchInput.value);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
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

let products = [];

let selectedCategory = "All";

const categoryFilter = document.getElementById("categoryFilter");

let cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];

let stockData = JSON.parse(localStorage.getItem("nexoraStock")) || {};

let favorites = JSON.parse(localStorage.getItem("nexoraFavorites")) || [];

const productGrid = document.getElementById("productGrid");

const cartCounter = document.getElementById("cartCount");

const productTemplate = document.getElementById("productTemplate");

let selectedSort = "default";

const sortButton = document.getElementById("sortButton");
const sortMenu = document.getElementById("sortMenu");
const sortLabel = document.getElementById("sortLabel");
const sortOptions = document.querySelectorAll(".sort-option");

sortButton.addEventListener("click", () => {
  const isOpen = sortMenu.classList.toggle("show");

  sortButton.setAttribute("aria-expanded", isOpen);
});

sortOptions.forEach((option) => {
  option.addEventListener("click", () => {
    selectedSort = option.dataset.sort;

    sortLabel.textContent = option.querySelector("span").textContent;

    const selectedIcon = option.querySelector("i:first-child").className;

    sortButton.querySelector(".sort-icon i").className = selectedIcon;

    sortOptions.forEach((item) => {
      item.classList.remove("active");
    });

    option.classList.add("active");

    sortMenu.classList.remove("show");

    sortButton.setAttribute("aria-expanded", "false");

    filterProducts(desktopSearch.value);
  });
});

document.addEventListener("click", (event) => {
  if (!document.getElementById("sortWrapper").contains(event.target)) {
    sortMenu.classList.remove("show");

    sortButton.setAttribute("aria-expanded", "false");
  }
});

async function loadProducts() {
  try {
    const response = await fetch("./api/data.json");

    if (!response.ok) {
      throw new Error("Products could not be loaded");
    }

    const data = await response.json();

    products = data.items;

    products.forEach((product) => {
      if (stockData[product.id] === undefined) {
        stockData[product.id] = product.stock;
      }

      product.stock = stockData[product.id];
    });

    localStorage.setItem("nexoraStock", JSON.stringify(stockData));

    renderCategories();

    filterProducts(desktopSearch.value);
  } catch (error) {
    console.log(error);

    productGrid.innerHTML = `
      <p>Products could not be loaded. Please try again.</p>
    `;
  }
}

function renderProducts(productList) {
  productGrid.innerHTML = "";

  if (productList.length === 0) {
    productGrid.innerHTML = `
      <p class="empty-message">No products found.</p>
    `;

    return;
  }

  productList.forEach((product) => {
    const clone = productTemplate.content.cloneNode(true);

    const wishlistButton = clone.querySelector(".wishlist-button");

    const wishlistIcon = wishlistButton.querySelector("i");

    const image = clone.querySelector(".product-image img");

    const category = clone.querySelector(".product-category");

    const name = clone.querySelector(".product-name");

    const description = clone.querySelector(".product-description");

    const stock = clone.querySelector(".product-stock");

    const price = clone.querySelector(".product-price");

    const addButton = clone.querySelector(".add-button");

    const isFavorite = favorites.some(
      (favoriteId) => String(favoriteId) === String(product.id),
    );

    wishlistButton.dataset.id = product.id;

    if (isFavorite) {
      wishlistButton.classList.add("active");

      wishlistIcon.className = "fa-solid fa-heart";
    }

    image.src = product.image;
    image.alt = product.name;

    category.textContent = product.category;

    name.textContent = product.name;

    image.dataset.id = product.id;
    name.dataset.id = product.id;

    description.textContent = product.description;

    stock.textContent = `Stock: ${product.stock}`;

    price.textContent = `$${product.price}`;

    addButton.dataset.id = product.id;

    if (product.stock === 0) {
      addButton.disabled = true;
      addButton.textContent = "Out of Stock";
    }

    productGrid.appendChild(clone);
  });
}

function renderCategories() {
  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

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

      renderCategories();

      filterProducts(desktopSearch.value);
    });

    categoryFilter.appendChild(button);
  });
}

function filterProducts(searchValue = "") {
  let filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      product.category.toLowerCase().includes(searchValue.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (selectedSort === "low-high") {
    filteredProducts.sort((a, b) => {
      return Number(a.price) - Number(b.price);
    });
  }

  if (selectedSort === "high-low") {
    filteredProducts.sort((a, b) => {
      return Number(b.price) - Number(a.price);
    });
  }

  renderProducts(filteredProducts);
}

function addToCart(id) {
  const product = products.find((item) => String(item.id) === String(id));

  if (!product || product.stock <= 0) {
    return;
  }

  const cartItem = cart.find((item) => String(item.id) === String(id));

  if (cartItem && cartItem.quantity >= product.stock) {
    alert("You cannot add more products than available stock!");
    return;
  }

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

  localStorage.setItem("nexoraCart", JSON.stringify(cart));

  updateCartCount();

  filterProducts(desktopSearch.value);
}

function updateCartCount() {
  const totalItems = cart.reduce((total, item) => {
    return total + item.quantity;
  }, 0);

  cartCounter.textContent = totalItems;
}

function toggleFavorite(id) {
  const isFavorite = favorites.some(
    (favoriteId) => String(favoriteId) === String(id),
  );

  if (isFavorite) {
    favorites = favorites.filter(
      (favoriteId) => String(favoriteId) !== String(id),
    );
  } else {
    favorites.push(id);
  }

  localStorage.setItem("nexoraFavorites", JSON.stringify(favorites));

  filterProducts(desktopSearch.value);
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
  modalDescription.textContent = product.description;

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

  if (!product || product.stock <= 0) {
    modalAddToCart.disabled = true;
    modalAddToCart.textContent = "Out of Stock";
  }
});

modalWishlist.addEventListener("click", () => {
  if (selectedProductId === null) return;

  toggleFavorite(selectedProductId);

  updateModalWishlist();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (button && button.classList.contains("add-button")) {
    addToCart(button.dataset.id);
    return;
  }

  if (button && button.classList.contains("wishlist-button")) {
    toggleFavorite(button.dataset.id);
    return;
  }

  const productElement = event.target.closest(
    ".product-image img, .product-name",
  );

  if (productElement) {
    openProductModal(productElement.dataset.id);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    sortMenu.classList.remove("show");

    sortButton.setAttribute("aria-expanded", "false");
  }
});

updateCartCount();

loadProducts();

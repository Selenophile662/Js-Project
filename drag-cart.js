const cartLink = document.querySelector(".cart-link");

let holdTimer = null;
let isDragging = false;
let dragGhost = null;
let dragProductId = null;
let justDragged = false;
let startX = 0;
let startY = 0;

function isOverCart(x, y) {
  const rect = cartLink.getBoundingClientRect();
  const pad = 25;

  return (
    x > rect.left - pad &&
    x < rect.right + pad &&
    y > rect.top - pad &&
    y < rect.bottom + pad
  );
}

function moveGhost(x, y) {
  dragGhost.style.left = x + "px";
  dragGhost.style.top = y + "px";

  cartLink.classList.toggle("drop-hover", isOverCart(x, y));
}

function startDrag(x, y) {
  const card = document
    .querySelector(`.add-button[data-id="${dragProductId}"]`)
    .closest(".product-card");

  const imageSrc = card.querySelector(".product-image img").src;

  dragGhost = document.createElement("div");
  dragGhost.className = "drag-ghost";
  dragGhost.innerHTML = `<img src="${imageSrc}" alt="" />`;
  document.body.appendChild(dragGhost);

  card.classList.add("card-dragging");
  cartLink.classList.add("drop-ready");
  document.body.classList.add("is-dragging");

  isDragging = true;
  moveGhost(x, y);
}

function stopDrag(x, y) {
  if (isOverCart(x, y)) {
    const before = cartCounter.textContent;

    addToCart(dragProductId);

    if (cartCounter.textContent !== before) {
      cartCounter.classList.remove("bump");
      void cartCounter.offsetWidth;
      cartCounter.classList.add("bump");
    }
  }

  dragGhost.remove();
  dragGhost = null;
  isDragging = false;

  document.querySelector(".card-dragging")?.classList.remove("card-dragging");
  cartLink.classList.remove("drop-ready", "drop-hover");
  document.body.classList.remove("is-dragging");

  justDragged = true;
  setTimeout(resetJustDragged, 100);
}

function resetJustDragged() {
  justDragged = false;
}

function holdFinished() {
  startDrag(startX, startY);
}

function onPointerDown(event) {
  if (event.target.closest("button")) return;

  const card = event.target.closest(".product-card");
  if (!card) return;

  const addButton = card.querySelector(".add-button");
  if (addButton.disabled) return;

  dragProductId = addButton.dataset.id;
  startX = event.clientX;
  startY = event.clientY;

  holdTimer = setTimeout(holdFinished, 250);
}

function onPointerMove(event) {
  if (isDragging) {
    moveGhost(event.clientX, event.clientY);
    return;
  }

  if (!holdTimer) return;

  const moved = Math.hypot(event.clientX - startX, event.clientY - startY);

  if (event.pointerType === "mouse") {
    if (moved > 6) {
      clearTimeout(holdTimer);
      holdTimer = null;
      startDrag(event.clientX, event.clientY);
    }
  } else if (moved > 10) {
    clearTimeout(holdTimer);
    holdTimer = null;
  }
}

function onPointerUp(event) {
  clearTimeout(holdTimer);
  holdTimer = null;

  if (isDragging) {
    stopDrag(event.clientX, event.clientY);
  }
}

function onTouchMove(event) {
  if (isDragging) event.preventDefault();
}

function onClickCapture(event) {
  if (justDragged) {
    event.stopPropagation();
    event.preventDefault();
  }
}

function onContextMenu(event) {
  if (holdTimer || isDragging) event.preventDefault();
}

const dragGrid = document.querySelector(".product-grid");

dragGrid.addEventListener("pointerdown", onPointerDown);
dragGrid.addEventListener("click", onClickCapture, true);
dragGrid.addEventListener("contextmenu", onContextMenu);

document.addEventListener("pointermove", onPointerMove);
document.addEventListener("pointerup", onPointerUp);
document.addEventListener("touchmove", onTouchMove, { passive: false });

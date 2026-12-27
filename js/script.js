 const searchForm = document.querySelector(".search-form");
 const cartItem = document.querySelector(".cart-items-container");
 const navbar = document.querySelector(".navbar");
 


//! buttons
 const searchBtn = document.querySelector("#search-btn");
 const cartBtn = document.querySelector("#cart-btn");
 const menuBtn = document.querySelector("#menu-btn");
 


 searchBtn.addEventListener("click", function(){
    searchForm.classList.toggle("active");
    document.addEventListener("click",function(e) {
        if(
            !e.composedPath().includes(searchBtn) &&
            !e.composedPath().includes(searchForm)
        ) {
            searchForm.classList.remove("active");
        }

    });
 });

 cartBtn.addEventListener("click", function(){
    cartItem.classList.toggle("active");
    if (cartItem.classList.contains("active")) {
  requestAnimationFrame(() => {
    if (typeof window.renderCart === "function") {
      window.renderCart();
    }
  });
}
    document.addEventListener("click",function(e) {
        if(
            !e.composedPath().includes(cartBtn) &&
            !e.composedPath().includes(cartItem)
        ) {
            cartItem.classList.remove("active");
        }

    });
 });

 menuBtn.addEventListener("click", function(){
    navbar.classList.toggle("active");
    document.addEventListener("click",function(e) {
        if(
            !e.composedPath().includes(menuBtn) &&
            !e.composedPath().includes(navbar)
        ) {
            navbar.classList.remove("active");
        }

    });
 });










document.addEventListener("DOMContentLoaded", () => {
const cartContainer = document.querySelector(".cart-items-container");
const cartList = document.getElementById("cart-list");
const cartTotalEl = document.getElementById("cart-total-price");

if (!cartContainer || !cartList || !cartTotalEl) return;

let cart = [];

function extractPrice(priceEl) {
if (!priceEl) return 0;
const clone = priceEl.cloneNode(true);
clone.querySelectorAll("span").forEach((s) => s.remove());
const match = clone.textContent.replace(",", ".").match(/\d+(.\d+)?/);
return match ? parseFloat(match[0]) : 0;

}




function renderCart() {
cartList.innerHTML = "";
let total = 0;

if (cart.length === 0) {
  const emptyP = document.createElement("p");
  emptyP.className = "cart-empty";
  emptyP.textContent = "Your Cart is Empty";
  cartList.appendChild(emptyP);
  cartTotalEl.textContent = "$0.00";
  return;

}

cart.forEach((item, index) => {
  const itemTotal = Number(item.price || 0) * Number(item.qty || 1);
  total += itemTotal;

  const row = document.createElement("div");
  row.className = "cart-item";

  const img = document.createElement("img");
  img.src = item.img || "";
  img.alt = item.name || "Ürün";

  const content = document.createElement("div");
  content.className = "content";

  const title = document.createElement("h3");
  title.textContent = item.qty > 1 ? item.name + " (x" + item.qty + ")" : item.name;

  const price = document.createElement("div");
  price.className = "price";
  price.textContent = "$" + itemTotal.toFixed(2);

  content.appendChild(title);
  content.appendChild(price);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "remove-item-btn";
  removeBtn.dataset.index = String(index);
  removeBtn.setAttribute("aria-label", "Remove");
  removeBtn.textContent = "×";

  row.appendChild(img);
  row.appendChild(content);
  row.appendChild(removeBtn);

  cartList.appendChild(row);
});

cartTotalEl.textContent = "$" + total.toFixed(2);

window.cart = cart;
window.renderCart = renderCart;
}




























function addToCart(name, price, img) {
const existing = cart.find((item) => item.name === name);
if (existing) {
existing.qty += 1;
} else {
cart.push({ name, price, img, qty: 1 });
}
renderCart();
}

document.addEventListener("click", (e) => {
const removeBtn = e.target.closest(".remove-item-btn");
if (removeBtn) {
e.preventDefault();
e.stopPropagation();
const idx = Number(removeBtn.dataset.index);
if (!Number.isNaN(idx)) {
cart.splice(idx, 1);
renderCart();
}
return;
}
const menuBtn = e.target.closest(".menu .box-bottom a, .menu .box-bottom button");
if (menuBtn) {
  e.preventDefault();
  const box = menuBtn.closest(".box");
  if (!box) return;

  const name = box.querySelector("h3")?.textContent.trim() || "Menü";
  const price = extractPrice(box.querySelector(".price"));
  const img = box.querySelector(".box-head img")?.getAttribute("src") || "";
  addToCart(name, price, img);
  return;
}

const productPlus = e.target.closest(
  ".products .product-btn a, .products .product-btn button, .products .fa-plus"
);
if (productPlus) {
  e.preventDefault();
  const box = productPlus.closest(".box");
  if (!box) return;

  const name = box.querySelector(".name")?.textContent.trim() || "Ürün";
  const price = extractPrice(box.querySelector(".price"));
  const img = box.querySelector(".image img")?.getAttribute("src") || "";
  addToCart(name, price, img);
}
});

renderCart();
});
















const contactForm = document.querySelector(".contact form");
const contactMsg = document.getElementById("contact-msg");

if (contactForm && contactMsg) {
  const inputs = contactForm.querySelectorAll("input");
  const nameInput = inputs[0];
  const emailInput = inputs[1];
  const phoneInput = inputs[2];

  // Ad: rakam ve sembolleri temizle (harf + boşluk kalsın)
  nameInput?.addEventListener("input", () => {
    nameInput.value = nameInput.value.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ\s]/g, "");
  });

  // Telefon: sadece rakam, en fazla 11 hane
  phoneInput?.addEventListener("input", () => {
    phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 11);
  });

  contactForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const nameVal = nameInput?.value.trim() || "";
    const emailVal = emailInput?.value.trim() || "";
    const phoneVal = phoneInput?.value.trim() || "";

    if (nameVal.length < 2) {
      contactMsg.textContent = "Please enter a valid name.";
      contactMsg.classList.add("is-visible");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      contactMsg.textContent = "Please enter a valid email address.";
      contactMsg.classList.add("is-visible");
      return;
    }

    if (!/^\d{11}$/.test(phoneVal)) {
      contactMsg.textContent = "Phone number must be 11 digits.";
      contactMsg.classList.add("is-visible");
      return;
    }

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nameVal,
        email: emailVal,
        phone: phoneVal
      })
    });

    contactMsg.textContent = res.ok
      ? "Thanks! We'll get back to you shortly."
      : "Error saving message.";
    contactMsg.classList.add("is-visible");
    if (res.ok) contactForm.reset();
  });
}

















document.addEventListener("DOMContentLoaded", () => {
const cartContainer = document.querySelector(".cart-items-container");
const checkoutModal = document.getElementById("checkout-modal");
const closeCheckoutBtn = document.getElementById("close-checkout");
const checkoutDoneBtn = document.getElementById("checkout-done-btn");
const checkoutForm = document.getElementById("checkout-form");
const checkoutTotal = document.getElementById("checkout-total");
const checkoutSuccessBox = document.getElementById("checkout-success-box");

const getCheckoutBtn = () => {
if (!cartContainer) return null;
return [...cartContainer.querySelectorAll("a, button, .btn")].find((el) =>
/checkout/i.test(el.textContent)
);
};

const getTotalElement = () => {
if (!cartContainer) return null;
return (
cartContainer.querySelector(".cart-total-row") ||
cartContainer.querySelector(".cart-total, .total-price, .total")
);
};

const parseAmount = (text) => {
if (!text) return 0;
const matches = [...String(text).matchAll(/$\s*([0-9]+(?:[.,][0-9]{1,2})?)/g)];
if (matches.length) {
return parseFloat(matches[matches.length - 1][1].replace(",", ".")) || 0;
}
const fallback = String(text).match(/([0-9]+(?:[.,][0-9]{1,2})?)/);
return fallback ? parseFloat(fallback[1].replace(",", ".")) || 0 : 0;
};

const computeCartTotal = () => {
if (!cartContainer) return 0;
const items = [...cartContainer.querySelectorAll(".cart-item")];
if (!items.length) return 0;

return items.reduce((sum, item) => {
  const clone = item.cloneNode(true);
  clone.querySelectorAll("del, s, .old-price").forEach((el) => el.remove());
  const priceEl = clone.querySelector(".price, .cart-price, .item-price");
  return sum + parseAmount(priceEl ? priceEl.textContent : clone.textContent);
}, 0);
};

const formatTotal = (value) => `Total: $${Number(value || 0).toFixed(2)}`;

const syncCartTotalText = (value) => {
const formatted = formatTotal(value);
const totalEl = getTotalElement();
if (totalEl) totalEl.textContent = formatted;
return formatted;
};

const closeModal = () => {
if (!checkoutModal) return;
checkoutModal.classList.remove("is-open");
checkoutModal.setAttribute("aria-hidden", "true");
checkoutModal.style.display = "none";
};

const openModal = (e) => {
e.preventDefault();
if (!checkoutModal || !checkoutForm) return;

const total = computeCartTotal();
const formatted = syncCartTotalText(total);
if (checkoutTotal) checkoutTotal.textContent = formatted;

cartContainer?.classList.remove("active");
checkoutSuccessBox?.classList.remove("is-visible");
checkoutForm.reset();
checkoutForm.style.display = "block";

checkoutModal.classList.add("is-open");
checkoutModal.setAttribute("aria-hidden", "false");
checkoutModal.style.display = "flex";
};

const clearCart = () => {
const targetCart = Array.isArray(window.cart)
? window.cart
: typeof cart !== "undefined" && Array.isArray(cart)
? cart
: null;

if (targetCart) targetCart.length = 0;

["cart", "stackBurgerCart", "shoppingCart"].forEach((key) => {
  try {
    localStorage.removeItem(key);
  } catch (_) {}
});

if (typeof window.renderCart === "function") {
  window.renderCart();
} else if (cartContainer) {
  cartContainer.querySelectorAll(".cart-item").forEach((item) => item.remove());
}

syncCartTotalText(0);
};

closeModal();
syncCartTotalText(computeCartTotal());

getCheckoutBtn()?.addEventListener("click", openModal);
closeCheckoutBtn?.addEventListener("click", closeModal);
checkoutDoneBtn?.addEventListener("click", closeModal);

checkoutModal?.addEventListener("click", (e) => {
if (e.target === checkoutModal) closeModal();
});

checkoutForm?.addEventListener("submit", async (e) => {
e.preventDefault();

await fetch("/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    customer: {
      name: document.getElementById("customer-name")?.value.trim() || "",
      address: document.getElementById("customer-address")?.value.trim() || "",
      phone: document.getElementById("customer-phone")?.value.trim() || ""
    },
    items: Array.isArray(window.cart) ? window.cart : []
  })
});

const paidTotal = computeCartTotal();
const paidText =
  paidTotal > 0
    ? formatTotal(paidTotal)
    : checkoutTotal?.textContent.trim() || formatTotal(0);

clearCart();

if (checkoutTotal) checkoutTotal.textContent = paidText;
checkoutForm.reset();
checkoutForm.style.display = "none";
checkoutSuccessBox?.classList.add("is-visible");
});
});



document.addEventListener("DOMContentLoaded", () => {
const boxes = Array.from(document.querySelectorAll("#review .box-container .box"));
const prevBtn = document.getElementById("prevReview");
const nextBtn = document.getElementById("nextReview");
const counter = document.getElementById("reviewCounter");

if (!boxes.length || !prevBtn || !nextBtn) return;

let index = 0;

function render() {
boxes.forEach((box, i) => box.classList.toggle("is-active", i === index));
if (counter) counter.textContent = `${index + 1} / ${boxes.length}`;
}

prevBtn.addEventListener("click", () => {
index = (index - 1 + boxes.length) % boxes.length;
render();
});

nextBtn.addEventListener("click", () => {
index = (index + 1) % boxes.length;
render();
});

render();
});
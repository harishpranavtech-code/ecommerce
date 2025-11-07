document.addEventListener("DOMContentLoaded", () => {
  const products = [
    { id: 1, name: "Product 1", price: 10 },
    { id: 2, name: "Product 2", price: 20 },
    { id: 3, name: "Product 3", price: 30 },
  ];

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const productsList = document.getElementById("products-list");
  const cartList = document.getElementById("cart-list");
  const emptyCart = document.getElementById("empty-cart");
  const cartTotal = document.getElementById("Cart-total");
  const totalPrice = document.getElementById("total-price");
  const checkoutBtn = document.getElementById("checkout-btn");
  const cartTitle = document.getElementById("cart-title");

  // Render all products
  products.forEach((product) => {
    const productCard = document.createElement("div");
    productCard.classList.add("product-list");
    productCard.innerHTML = `
      <h3>${product.name}</h3>
      <p>Price: $${product.price}</p>
      <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
    `;
    productsList.appendChild(productCard);
  });

  // Initialize UI
  renderCart();

  // Add to cart logic
  productsList.addEventListener("click", (e) => {
    if (e.target.classList.contains("add-to-cart-btn")) {
      const productId = parseInt(e.target.getAttribute("data-id"));
      const product = products.find((p) => p.id === productId);
      addToCart(product);
    }
  });

  // Handle cart actions (increase, decrease, remove)
  cartList.addEventListener("click", (e) => {
    const id = parseInt(e.target.getAttribute("data-id"));
    if (e.target.classList.contains("increase-btn")) {
      changeQuantity(id, 1);
    } else if (e.target.classList.contains("decrease-btn")) {
      changeQuantity(id, -1);
    } else if (e.target.classList.contains("remove-btn")) {
      removeFromCart(id);
    }
  });

  // Add to cart function
  function addToCart(product) {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity++;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    renderCart();
  }

  // Change quantity (increase/decrease)
  function changeQuantity(productId, amount) {
    const item = cart.find((p) => p.id === productId);
    if (!item) return;

    item.quantity += amount;
    if (item.quantity <= 0) {
      cart = cart.filter((p) => p.id !== productId);
    }
    saveCart();
    renderCart();
  }

  // Remove from cart
  function removeFromCart(productId) {
    cart = cart.filter((p) => p.id !== productId);
    saveCart();
    renderCart();
  }

  // Save to localStorage
  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  // Render the cart UI
  function renderCart() {
    // Clear old cart items
    const previousItems = cartList.querySelectorAll(".cart-item");
    previousItems.forEach((n) => n.remove());

    // If cart is empty
    if (cart.length === 0) {
      emptyCart.classList.remove("hidden");
      cartTotal.classList.add("hidden");
      totalPrice.textContent = "$0.00";
      cartTitle.textContent = "Shopping Cart";
    } else {
      // ✅ Properly hide empty message once items are present
      if (!emptyCart.classList.contains("hidden")) {
        emptyCart.classList.add("hidden");
      }

      // Render each product
      cart.forEach((item) => {
        const productCard = document.createElement("div");
        productCard.classList.add("cart-item");
        productCard.innerHTML = `
        <div>
          <h3>${item.name}</h3>
          <p>Price: $${item.price} × ${item.quantity}</p>
        </div>
        <div class="cart-controls">
          <button class="decrease-btn" data-id="${item.id}">−</button>
          <span>${item.quantity}</span>
          <button class="increase-btn" data-id="${item.id}">+</button>
          <button class="remove-btn" data-id="${item.id}">Remove</button>
        </div>
      `;
        cartList.appendChild(productCard);
      });

      // Show total & checkout
      cartTotal.classList.remove("hidden");
      const total = cart.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );
      totalPrice.textContent = `$${total.toFixed(2)}`;

      // 🛒 Update title
      const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
      cartTitle.textContent = `Shopping Cart has ${itemCount} product${
        itemCount !== 1 ? "s" : ""
      }`;
    }

    // Save to localStorage
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  // Checkout
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) return alert("Your cart is empty!");
    alert("Checkout successful!");
    cart = [];
    saveCart();
    renderCart();
  });
  // 💸 Apply promo code
  // 💸 Apply promo code logic
  document.getElementById("apply-promo-btn").addEventListener("click", () => {
    const promoInput = document
      .getElementById("promo-code")
      .value.trim()
      .toUpperCase();
    const discountText = document.getElementById("discount-text");

    if (cart.length === 0) {
      alert("🛒 Add some products before applying a promo code!");
      return;
    }

    // Count total number of items in cart
    const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

    if (itemCount < 2) {
      alert(
        "⚠️ You must have at least 2 products in your cart to use a promo code!"
      );
      discountText.classList.add("hidden");
      return;
    }

    let total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    let discount = 0;
    let message = "";

    // ✅ Apply promo logic
    if (promoInput === "B1G1") {
      // Buy 1 Get 1 Free → discount = cheapest product price
      const cheapestItem = cart.reduce((min, item) =>
        item.price < min.price ? item : min
      );
      discount = cheapestItem.price;
      message = `🎁 B1G1 Applied! You got one ${
        cheapestItem.name
      } free (saved $${discount.toFixed(2)}).`;
    } else if (promoInput === "10OFF") {
      // 10% off if total > $50
      if (total >= 50) {
        discount = total * 0.1;
        message = `🔥 10% Off Applied! You saved $${discount.toFixed(2)}.`;
      } else {
        alert("⚠️ Minimum $50 purchase required for 10OFF promo.");
        discountText.classList.add("hidden");
        return;
      }
    } else if (promoInput === "FREESHIP") {
      // Free shipping → $5 discount if total > $20
      if (total >= 20) {
        discount = 5;
        message = `🚚 Free Shipping Applied! $5 discount added.`;
      } else {
        alert("⚠️ Minimum $20 purchase required for FREESHIP promo.");
        discountText.classList.add("hidden");
        return;
      }
    } else {
      alert("❌ Invalid promo code!");
      discountText.classList.add("hidden");
      return;
    }

    // Apply discount
    total -= discount;
    document.getElementById("total-price").textContent = `$${total.toFixed(2)}`;
    discountText.textContent = message;
    discountText.classList.remove("hidden");

    // Save promo details in localStorage
    localStorage.setItem("promoCode", promoInput);
    localStorage.setItem("discountValue", discount);
  });
});

// main.js
// Helper: Wait until bt() is available

function waitForBt(callback) {
  const interval = setInterval(() => {
    if (typeof window.bt === "function") {
      clearInterval(interval);
      callback();
    }
  }, 50);
}

// Track event wrapper
function trackEvent(eventName, properties = {}, settings = {}) {
  waitForBt(() => {
    bt("track", eventName, properties, settings);
    console.log("Zeta Event:", eventName, properties);
  });
}

// Identify / Update user
function updateUser(userData = {}, settings = {}) {
  waitForBt(() => {
    bt("updateUser", userData, settings);
    console.log("Zeta Identify:", userData);
  });
}

// Track page view
function trackPageView(pageName) {
  trackEvent("viewed_page", {
    id: pageName,
    resourceType: "page",
    url: window.location.href,
    ts: Date.now()
  });
}

// MAIN EXECUTION
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page || document.title;
  trackPageView(page);

  // Home page button
  const exploreBtn = document.getElementById("btnExploreProducts");
  if (exploreBtn) {
    exploreBtn.addEventListener("click", () => {
      trackEvent("cta_click", {
        id: "explore_products",
        location: "home_hero"
      });
    });
  }

  // Product card views
  const productCards = document.querySelectorAll("[data-product-id]");
  productCards.forEach(card => {
    card.addEventListener("click", () => {
      trackEvent("viewed_product", {
        id: card.dataset.productId,
        name: card.dataset.productName,
        resourceType: "product",
        source_page: "products"
      });
    });
  });

  // Add to cart buttons
  const addBtns = document.querySelectorAll(".btn-add-to-cart");
  addBtns.forEach(btn => {
    btn.addEventListener("click", e => {
      e.preventDefault();
      trackEvent("updated_cart", {
        shoppingCartItems: [
          {
            id: btn.dataset.productId,
            resourceType: "product",
            name: btn.dataset.productName,
            price: btn.dataset.productPrice || null,
            quantity: 1
          }
        ]
      });
      alert("Added to cart (demo event fired)");
    });
  });

  // Product detail view
  const pd = document.getElementById("productDetail");
  if (pd) {
    trackEvent("viewed_page", {
      id: pd.dataset.productId,
      name: pd.dataset.productName,
      resourceType: "product",
      url: window.location.href
    });
  }

  // Contact form submit
  const form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const message = document.getElementById("message").value.trim();

      // Identify user
      updateUser({
        email,
        name: name || undefined
      });

      // Track form event
      trackEvent("contact_us", {
        email,
        message_length: message.length,
        message: message,
        name:name,
        ts: Date.now()
      });

      alert("Form submitted (Zeta events fired)");
      form.reset();
    });
  }
});

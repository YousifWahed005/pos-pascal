document.addEventListener("DOMContentLoaded", () => {
  const productModal = document.getElementById("productModal");
  const closeModal = document.getElementById("closeModal");
  const productForm = document.getElementById("productForm");
  const productsContainer = document.getElementById("productsContainer");
  const cartItems = document.getElementById("cartItems");
  const barcodeInput = document.getElementById("barcodeInput");

  // ✅ التحقق من تسجيل الدخول
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  document.getElementById("userInfo").innerHTML =
    `<i class="bi bi-person-circle"></i> ${user.username} (${user.role})`;

  // ✅ تسجيل الخروج
  document.getElementById("logoutBtn").addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("user");
    window.location.href = "login.html";
  });

  // ✅ زر إغلاق نافذة الإضافة
  closeModal.addEventListener("click", () => {
    productModal.style.display = "none";
  });

  // ✅ غلق المودال عند الضغط خارج النافذة
  window.addEventListener("click", (e) => {
    if (e.target === productModal) {
      productModal.style.display = "none";
    }
  });

  // ✅ تحميل المنتجات من الـ API
  let products = [];
  async function loadProducts() {
    try {
      const res = await fetch("http://localhost:5000/products");
      products = await res.json();

      // 🧹 مسح أي محتوى قديم
      productsContainer.innerHTML = "";

      // ✅ زر إضافة منتج (للأدمن فقط)
      if (user.role === "admin") {
        const addProductCard = document.createElement("div");
        addProductCard.className = "card add-product-card";
        addProductCard.innerHTML = `
          <div class="add-icon"><i class="bi bi-plus-circle"></i></div>
          <h3>إضافة منتج</h3>
        `;
        addProductCard.addEventListener("click", () => {
          productForm.reset();
          productForm.removeAttribute("data-edit-id");
          productModal.style.display = "flex";
          document.getElementById("productName").focus();
        });
        productsContainer.appendChild(addProductCard);
      }

      // ✅ عرض المنتجات
      products.forEach((p) => createProductCard(p));
    } catch (err) {
      console.error("Error loading products:", err);
      alert("⚠️ خطأ أثناء تحميل المنتجات");
    }
  }

  // ✅ إضافة / تعديل منتج (للأدمن فقط)
  if (user.role === "admin") {
    productForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const editId = productForm.getAttribute("data-edit-id");

      const productData = {
        name: document.getElementById("productName").value,
        code: document.getElementById("productCode").value,
        category: document.getElementById("productCategory").value,
        price: parseFloat(document.getElementById("productPrice").value),
        stock: parseInt(document.getElementById("productStock").value),
      };

      try {
        if (editId) {
          await fetch(`http://localhost:5000/products/${editId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(productData),
          });
          alert("✅ تم التعديل بنجاح");
        } else {
          await fetch("http://localhost:5000/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(productData),
          });
          alert("✅ تم إضافة المنتج بنجاح");
        }
        productModal.style.display = "none";
        await loadProducts();
      } catch (err) {
        console.error("Error saving product:", err);
        alert("⚠️ حصل خطأ أثناء الحفظ");
      }
    });
  }

  // ✅ دالة إنشاء كارت منتج
  function createProductCard(product) {
    const card = document.createElement("div");
    card.classList.add("card");
    card.setAttribute("data-category", product.category);

    card.innerHTML = `
      <div class="img"></div>
      <h3>${product.name}</h3>
      <p>السعر: ${product.price} ج.م</p>
      <p>الكود: ${product.code}</p>
      <div class="card-actions"></div>
    `;

    const actions = card.querySelector(".card-actions");

    // زر الإضافة للسلة (للجميع)
    const addBtn = document.createElement("button");
    addBtn.textContent = "إضافة للسلة";
    addBtn.className = "add-to-cart";
    addBtn.addEventListener("click", () => addToCart(product));
    actions.appendChild(addBtn);

    // أزرار التعديل والحذف للأدمن فقط
    if (user.role === "admin") {
      const editBtn = document.createElement("button");
      editBtn.textContent = "تعديل";
      editBtn.className = "edit-product";
      editBtn.addEventListener("click", () => {
        productModal.style.display = "flex";
        document.getElementById("productName").value = product.name;
        document.getElementById("productCode").value = product.code;
        document.getElementById("productCategory").value = product.category;
        document.getElementById("productPrice").value = product.price;
        document.getElementById("productStock").value = product.stock;
        productForm.setAttribute("data-edit-id", product.id);
      });
      actions.appendChild(editBtn);

      const delBtn = document.createElement("button");
      delBtn.textContent = "حذف";
      delBtn.className = "delete-product";
      delBtn.addEventListener("click", async () => {
        if (confirm(`هل أنت متأكد من حذف المنتج "${product.name}"؟`)) {
          await fetch(`http://localhost:5000/products/${product.id}`, { method: "DELETE" });
          alert("🗑️ تم حذف المنتج بنجاح");
          await loadProducts();
        }
      });
      actions.appendChild(delBtn);
    }

    productsContainer.appendChild(card);
  }

  // ✅ الكارت من LocalStorage
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  renderCart();

  function renderCart() {
    cartItems.innerHTML = "";
    if (cart.length === 0) {
      cartItems.innerHTML = "<p>السلة فارغة</p>";
      localStorage.setItem("cart", JSON.stringify(cart));
      return;
    }

    let total = 0;
    cart.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      const div = document.createElement("div");
      div.classList.add("cart-item");
      div.innerHTML = `
        <p>${item.name} × ${item.quantity} = ${itemTotal} ج.م</p>
        <button class="decrease" data-index="${index}">➖</button>
        <button class="increase" data-index="${index}">➕</button>
        <button class="remove" data-index="${index}">❌</button>
      `;
      cartItems.appendChild(div);
    });

    const totalDiv = document.createElement("div");
    totalDiv.innerHTML = `<hr><p><strong>الإجمالي: ${total} ج.م</strong></p>`;
    cartItems.appendChild(totalDiv);

    localStorage.setItem("cart", JSON.stringify(cart));

    document.querySelectorAll(".increase").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const i = e.target.dataset.index;
        cart[i].quantity++;
        renderCart();
      })
    );

    document.querySelectorAll(".decrease").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const i = e.target.dataset.index;
        if (cart[i].quantity > 1) cart[i].quantity--;
        else cart.splice(i, 1);
        renderCart();
      })
    );

    document.querySelectorAll(".remove").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        const i = e.target.dataset.index;
        cart.splice(i, 1);
        renderCart();
      })
    );
  }

  // ✅ إضافة منتج للسلة
  function addToCart(product) {
    const existing = cart.find((item) => item.code === product.code);
    if (existing) existing.quantity++;
    else cart.push({ ...product, quantity: 1 });
    renderCart();
  }

  // ✅ زرار إتمام الطلب
  document.querySelector(".checkout").addEventListener("click", async () => {
    if (cart.length === 0) return alert("❌ السلة فارغة!");
    try {
      const res = await fetch("http://localhost:5000/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cashier: user.username, cart }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`✅ الطلب تم بنجاح\nالإجمالي: ${data.total} ج.م`);
        cart = [];
        renderCart();
      }
    } catch {
      alert("⚠️ فشل في الاتصال بالسيرفر");
    }
  });

  // ✅ فلترة حسب الفئة
  document.querySelectorAll(".category").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".category").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const selected = btn.textContent.trim();
      document.querySelectorAll("#productsContainer .card").forEach((card) => {
        if (card.classList.contains("add-product-card")) {
          card.style.display = user.role === "admin" ? "flex" : "none";
          return;
        }
        const cat = card.getAttribute("data-category");
        card.style.display =
          selected === "الكل" || cat === selected ? "block" : "none";
      });
    });
  });

  // 🔍 بحث المنتجات
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      const cards = document.querySelectorAll("#productsContainer .card");
      cards.forEach((card) => {
        if (card.classList.contains("add-product-card")) return;
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(q) ? "" : "none";
      });
    });
  }

  // 🟢 إدخال الباركود (متكامل)
  if (barcodeInput) {
    barcodeInput.addEventListener("keypress", async (e) => {
      if (e.key === "Enter") {
        const code = barcodeInput.value.trim();
        if (!code) return;

        if (products.length === 0) await loadProducts();
        const product = products.find((p) => p.code === code);

        if (product) {
          // ✅ المنتج موجود → ضيفه للسلة
          addToCart(product);
          barcodeInput.value = "";
        } else {
          // ❌ المنتج غير موجود
          const confirmAdd = confirm("❌ المنتج غير مسجل.\nهل تريد تسجيله الآن؟");
          if (confirmAdd) {
            if (user.role === "admin") {
              productForm.reset();
              productModal.style.display = "flex";
              document.getElementById("productCode").value = code;
              document.getElementById("productName").focus();
            } else {
              alert("⚠️ لا يمكنك إضافة منتج جديد. يرجى التواصل مع الأدمن.");
            }
          }
          barcodeInput.value = "";
        }
      }
    });
  }

  // ✅ تحميل المنتجات عند فتح الصفحة
  loadProducts();
});

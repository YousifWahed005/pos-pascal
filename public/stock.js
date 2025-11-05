document.addEventListener("DOMContentLoaded", () => {
    const stockContainer = document.getElementById("stockContainer");
  
    // ✅ التحقق من تسجيل الدخول
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      window.location.href = "login.html";
      return;
    }
  
    // ✅ عرض اسم المستخدم
    document.getElementById("userInfo").innerHTML =
      `<i class="bi bi-person-circle"></i> ${user.username} (${user.role})`;
  
    // ✅ تسجيل الخروج
    document.getElementById("logoutBtn").addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("user");
      window.location.href = "login.html";
    });
  
    // ✅ تحميل بيانات المخزون
    async function loadStock() {
      try {
        const res = await fetch("http://localhost:5000/products");
        const products = await res.json();
        stockContainer.innerHTML = "";
  
        if (products.length === 0) {
          stockContainer.innerHTML = "<p>📦 لا توجد منتجات في المخزون.</p>";
          return;
        }
  
        products.forEach(p => createStockCard(p));
      } catch (err) {
        console.error("Error loading stock:", err);
        stockContainer.innerHTML = "<p>⚠️ خطأ في تحميل البيانات.</p>";
      }
    }
  
    // ✅ دالة إنشاء كارت المنتج
    function createStockCard(p) {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${p.name}</h3>
        <p>الكود: ${p.code}</p>
        <p>الفئة: ${p.category}</p>
        <p>السعر: ${p.price} ج.م</p>
        <p>الكمية: ${p.stock}</p>
        <div class="card-actions">
          <button class="edit-product">تعديل</button>
          <button class="delete-product">حذف</button>
        </div>
      `;
  
      // ✅ صلاحيات الأدمن فقط
      if (user.role !== "admin") {
        card.querySelector(".edit-product").onclick = () =>
          alert("❌ ما عندكش صلاحية لتعديل المنتج");
        card.querySelector(".delete-product").onclick = () =>
          alert("❌ ما عندكش صلاحية لحذف المنتج");
      } else {
        card.querySelector(".edit-product").onclick = async () => {
          const newStock = prompt("أدخل الكمية الجديدة:", p.stock);
          if (newStock === null) return;
          await fetch(`http://localhost:5000/products/${p.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...p, stock: parseInt(newStock) }),
          });
          alert("✅ تم تحديث الكمية بنجاح");
          loadStock();
        };
  
        card.querySelector(".delete-product").onclick = async () => {
          if (!confirm(`هل أنت متأكد من حذف "${p.name}"؟`)) return;
          await fetch(`http://localhost:5000/products/${p.id}`, { method: "DELETE" });
          alert("🗑️ تم حذف المنتج");
          loadStock();
        };
      }
  
      stockContainer.appendChild(card);
    }
  
    loadStock();
  });
  
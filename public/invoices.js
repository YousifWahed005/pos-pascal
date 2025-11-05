document.addEventListener("DOMContentLoaded", async () => {
    const tableBody = document.querySelector("#invoicesTable tbody");
    const modal = document.getElementById("invoiceModal");
    const closeModal = document.getElementById("closeModal");
    const invoiceDetails = document.getElementById("invoiceDetails");
  
    // ✅ تحميل كل الفواتير
    try {
      const res = await fetch("http://localhost:5000/invoices");
      const invoices = await res.json();
  
      invoices.forEach(inv => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${inv.id}</td>
          <td>${new Date(inv.date).toLocaleString()}</td>
          <td>${inv.cashier}</td>
          <td>${inv.total.toFixed(2)} ج.م</td>
          <td><button class="view-btn" data-id="${inv.id}">عرض</button></td>
        `;
        tableBody.appendChild(tr);
      });
  
      // ✅ عند الضغط على عرض
      document.querySelectorAll(".view-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const res = await fetch(`http://localhost:5000/invoices/${id}`);
          const data = await res.json();
  
          // بناء تفاصيل الفاتورة
          let html = `
            <h2>فاتورة #${data.invoice.id}</h2>
            <p>📅 التاريخ: ${new Date(data.invoice.date).toLocaleString()}</p>
            <p>👤 الكاشير: ${data.invoice.cashier}</p>
            <hr>
            <table border="1" cellpadding="5" width="100%">
              <thead>
                <tr><th>QTY</th><th>المنتج</th><th>السعر</th><th>الإجمالي</th></tr>
              </thead>
              <tbody>
          `;
  
          data.items.forEach(it => {
            const lineTotal = it.quantity * it.price;
            html += `
              <tr>
                <td>${it.quantity}</td>
                <td>${it.product_name}</td>
                <td>${it.price.toFixed(2)}</td>
                <td>${lineTotal.toFixed(2)}</td>
              </tr>
            `;
          });
  
          html += `
              </tbody>
            </table>
            <h3>الإجمالي: ${data.invoice.total.toFixed(2)} ج.م</h3>
          `;
  
          invoiceDetails.innerHTML = html;
          modal.style.display = "block";
        });
      });
  
    } catch (err) {
      console.error("Error loading invoices:", err);
      tableBody.innerHTML = "<tr><td colspan='5'>⚠️ خطأ في تحميل الفواتير</td></tr>";
    }
  
    // ✅ إغلاق المودال
    closeModal.addEventListener("click", () => {
      modal.style.display = "none";
    });
  });
  // ✅ تسجيل الخروج
  document.getElementById("logoutBtn").addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("user");
    window.location.href = "login.html";
  });

// تحميل الصفحة
document.addEventListener("DOMContentLoaded", () => {
    // حمّل الملخص + البنود + فواتير اليوم
    loadDailyReport().catch(console.error);
    loadDailyLines().catch(console.error);
    loadDailyInvoices().catch(console.error);
  
    // تصدير PDF
    const btn = document.getElementById("btnExportPdf");
    if (btn) {
      btn.addEventListener("click", async () => {
        try {
          // تأكيد إن آخر بيانات اتحمّلت
          await Promise.all([loadDailyReport(), loadDailyLines(), loadDailyInvoices()]);
  
          const el = document.getElementById("reportContainer");
          const todayText = (document.getElementById("reportDate")?.textContent || new Date().toISOString().slice(0,10))
                            .replace(/\//g, "-");
          const opt = {
            margin: [10, 10, 10, 10],
            filename: `Daily-Report-${todayText}.pdf`,
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
          };
          await html2pdf().set(opt).from(el).save();
        } catch (err) {
          console.error("PDF export error:", err);
          alert("⚠️ حصل خطأ أثناء إنشاء ملف الـ PDF");
        }
      });
    }
  });
  
  // === 1) ملخص اليوم (عدد الفواتير + إجمالي المبيعات) ===
  async function loadDailyReport() {
    const res = await fetch("http://localhost:5000/daily-report");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
  
    const today = data?.summary?.today || new Date().toISOString().slice(0,10);
    const totalInvoices = Number(data?.summary?.total_invoices || 0);
    const totalSales = Number(data?.summary?.total_sales || 0);
  
    document.getElementById("reportDate").textContent = today;
    document.getElementById("totalInvoices").textContent = totalInvoices;
    document.getElementById("totalSales").textContent = totalSales.toFixed(2) + " ج.م";
  }
  
  // === 2) البنود المباعة اليوم (اسم، كود، كمية، سعر، رقم فاتورة) ===
  async function loadDailyLines() {
    const tbody = document.querySelector("#soldItemsTable tbody");
    tbody.innerHTML = "<tr><td colspan='5'>... جاري التحميل</td></tr>";
  
    const money = v => Number(v || 0).toFixed(2) + " ج.م";
  
    // المحاولة الأساسية: /daily-lines
    try {
      const res = await fetch("http://localhost:5000/daily-lines");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
  
      tbody.innerHTML = "";
      if (!Array.isArray(rows) || rows.length === 0) {
        tbody.innerHTML = "<tr><td colspan='5'>لا توجد مبيعات اليوم</td></tr>";
        return;
      }
  
      rows.forEach(r => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${r.name}</td>
          <td>${r.code}</td>
          <td>${Number(r.quantity || 0)}</td>
          <td>${money(r.price)}</td>
          <td>#${r.invoiceId}</td>
        `;
        tbody.appendChild(tr);
      });
      return; // خلّصنا
    } catch (err) {
      console.warn("daily-lines failed, falling back to daily-report:", err);
    }
  
    // fallback: ملخص مجمّع من /daily-report
    try {
      const res2 = await fetch("http://localhost:5000/daily-report");
      if (!res2.ok) throw new Error(`HTTP ${res2.status}`);
      const data = await res2.json();
      const items = Array.isArray(data.items) ? data.items : [];
  
      tbody.innerHTML = "";
      if (items.length === 0) {
        tbody.innerHTML = "<tr><td colspan='5'>لا توجد مبيعات اليوم</td></tr>";
        return;
      }
  
      items.forEach(it => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${it.name}</td>
          <td>${it.product_code || it.code || ""}</td>
          <td>${Number(it.sold_qty || it.quantity || 0)}</td>
          <td>${Number((it.total_amount && Number(it.total_amount) / Number(it.sold_qty || 1)) || it.price || 0).toFixed(2)} ج.م</td>
          <td>—</td>
        `;
        tbody.appendChild(tr);
      });
    } catch (err2) {
      console.error("fallback failed:", err2);
      tbody.innerHTML = "<tr><td colspan='5'>⚠️ خطأ في تحميل تفاصيل المبيعات</td></tr>";
    }
  }
  
  // === 3) فواتير اليوم (ID، التاريخ، الكاشير، الإجمالي) ===
  async function loadDailyInvoices() {
    const res = await fetch("http://localhost:5000/daily-invoices");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const invoices = await res.json();
  
    const tbody = document.querySelector("#dailyInvoicesTable tbody");
    tbody.innerHTML = "";
  
    if (!Array.isArray(invoices) || invoices.length === 0) {
      tbody.innerHTML = "<tr><td colspan='4'>لا يوجد فواتير اليوم</td></tr>";
      return;
    }
  
    invoices.forEach(inv => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${inv.id}</td>
        <td>${new Date(inv.date).toLocaleString()}</td>
        <td>${inv.cashier}</td>
        <td>${Number(inv.total || 0).toFixed(2)} ج.م</td>
      `;
      tbody.appendChild(tr);
    });
  }
  // ✅ تسجيل الخروج
  document.getElementById("logoutBtn").addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("user");
    window.location.href = "login.html";
  });

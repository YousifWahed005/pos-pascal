document.addEventListener("DOMContentLoaded", () => {
    const updatesContainer = document.getElementById("updatesContainer");
  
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
  
    // ✅ تحميل السجل من السيرفر
    async function loadUpdates() {
      try {
        const res = await fetch("http://localhost:5000/updates");
        const updates = await res.json();
        updatesContainer.innerHTML = "";
  
        if (updates.length === 0) {
          updatesContainer.innerHTML = "<p>📭 لا توجد تحديثات بعد.</p>";
          return;
        }
  
        updates.forEach(up => {
          const div = document.createElement("div");
          div.className = "update-item";
          div.innerHTML = `
            <p>🕒 <strong>${up.date}</strong> - ${up.action}</p>
            <small>${up.details}</small>
          `;
          updatesContainer.appendChild(div);
        });
      } catch (err) {
        console.error("Error loading updates:", err);
        updatesContainer.innerHTML = "<p>⚠️ خطأ في تحميل البيانات.</p>";
      }
    }
  
    loadUpdates();
  });
  
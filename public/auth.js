document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const msg = document.getElementById("loginMsg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    try {
      const res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (data.success) {
        // 🟢 خزّن بيانات المستخدم
        localStorage.setItem("user", JSON.stringify(data.user));
        window.location.href = "home.html";
      } else {
        msg.textContent = data.message || "❌ خطأ في تسجيل الدخول";
        msg.style.color = "red";
      }
    } catch (err) {
      console.error("Login error:", err);
      msg.textContent = "⚠️ مشكلة في الاتصال بالسيرفر";
      msg.style.color = "red";
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;

      try {
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.msg || "Login failed");

        localStorage.setItem("token", data.token);
        alert("Login successful!");
        // Redirect to the user dashboard
        window.location.href = "/dashboard.html";
      } catch (err) {
        alert(`Error: ${err.message}`);
      }
    });
  }
});

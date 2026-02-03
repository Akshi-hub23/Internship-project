document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");
  const categorySelect = document.getElementById("category");

  if (registerForm) {
    // --- Fee Calculation Logic ---
    const calculateFee = () => {
      const category = categorySelect.value;
      const feeDisplay = document.getElementById("feeDisplay");
      let fee = 0;

      if (category === "Institutions/Polytechnics") fee = 1500;
      else if (category === "Faculty and Research Scholars") fee = 2000;
      else if (category === "Delegates from Industry") fee = 3000;
      else if (category === "Overseas Delegates") fee = 5000;

      feeDisplay.innerText = `Registration Fee: ₹${fee}`;
    };

    if (categorySelect) categorySelect.addEventListener("change", calculateFee);

    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Use FormData to handle both regular fields and file uploads
      const formData = new FormData(registerForm);

      try {
        const res = await fetch("/api/register", {
          method: "POST",
          // Do NOT set Content-Type header; the browser does it for FormData
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.msg || "Registration failed");

        localStorage.setItem("token", data.token);
        alert("Registration successful! You are now logged in.");
        window.location.href = "/dashboard.html";
      } catch (err) {
        alert(`Error: ${err.message}`);
      }
    });
  }
});

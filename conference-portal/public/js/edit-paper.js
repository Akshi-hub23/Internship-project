document.addEventListener("DOMContentLoaded", () => {
  const editPaperForm = document.getElementById("editPaperForm");
  const titleInput = document.getElementById("title");
  const logoutBtn = document.getElementById("logoutBtn");

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/login.html";
    return;
  }

  // Get paper ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const paperId = urlParams.get("id");

  if (!paperId) {
    alert("No paper ID specified.");
    window.location.href = "/dashboard.html";
    return;
  }

  // Load current paper data
  const loadPaperData = async () => {
    try {
      const res = await fetch(`/api/paper/${paperId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to load paper data.");
      }
      const paper = await res.json();
      titleInput.value = paper.title;
    } catch (err) {
      alert(`Error: ${err.message}`);
      window.location.href = "/dashboard.html";
    }
  };

  // Handle form submission
  editPaperForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(editPaperForm);

    try {
      const res = await fetch(`/api/paper/${paperId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update paper.");
      }

      alert(data.message);
      window.location.href = "/dashboard.html";
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  });

  loadPaperData();
});

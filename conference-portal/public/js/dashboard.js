document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");

  // If no token is found, redirect to the login page
  if (!token) {
    window.location.href = "/login.html";
    return;
  }

  const paperUploadForm = document.getElementById("paperUploadForm");
  const submissionsTableBody = document.querySelector(
    "#submissionsTable tbody"
  );
  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("token");
      alert("You have been logged out.");
      window.location.href = "/login.html";
    });
  }

  // --- Fetch and display user's submitted papers ---
  const loadSubmissions = async () => {
    try {
      const res = await fetch("/api/paper/mine", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch submissions.");
      }

      const papers = await res.json();
      submissionsTableBody.innerHTML = ""; // Clear existing rows

      if (papers.length === 0) {
        submissionsTableBody.innerHTML =
          '<tr><td colspan="5">You have not submitted any papers yet.</td></tr>';
      } else {
        papers.forEach((paper) => {
          const row = document.createElement("tr");
          row.style.animation = "fadeIn-up 0.5s ease-out";
          const editButton =
            paper.status === "Pending"
              ? `<a href="/edit-paper.html?id=${paper.id}" class="btn btn-edit">Edit</a>`
              : `<span class="status-locked" title="This paper cannot be edited because it has been reviewed.">Locked</span>`;
          row.innerHTML = `
            <td data-label="Title">${paper.title}</td>
            <td data-label="Filename"><a href="/uploads/papers/${
              paper.filename
            }" target="_blank">${paper.filename}</a></td>
            <td data-label="Status">${paper.status}</td>
            <td data-label="Submitted On">${new Date(
              paper.uploadedAt
            ).toLocaleString()}</td>
            <td data-label="Actions">${editButton}</td>
          `;
          submissionsTableBody.appendChild(row);
        });
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  // --- Handle paper upload form submission ---
  if (paperUploadForm) {
    paperUploadForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(paperUploadForm);

      try {
        const res = await fetch("/api/paper/upload", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Paper upload failed.");
        }

        alert("Paper uploaded successfully!");
        paperUploadForm.reset(); // Clear the form
        loadSubmissions(); // Refresh the submissions table
      } catch (err) {
        alert(`Error: ${err.message}`);
      }
    });
  }

  // Initial load of submissions when the page is ready
  loadSubmissions();
});

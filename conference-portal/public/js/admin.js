document.addEventListener("DOMContentLoaded", () => {
  const adminLoginForm = document.getElementById("adminLoginForm");
  const adminPapersTable = document.getElementById("adminPapersTable");
  const adminUsersTable = document.getElementById("adminUsersTable");
  const logoutBtn = document.getElementById("logoutBtn");
  const paperSearch = document.getElementById("paperSearch");
  const userSearch = document.getElementById("userSearch");
  const modal = document.getElementById("deleteConfirmationModal");
  const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  let userIdToDelete = null;

  // --- Admin Login Logic ---
  if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;

      try {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.msg || "Login failed");
        }

        // On successful login, save the token as 'token' and redirect
        localStorage.setItem("token", data.token);
        window.location.href = "/admin-dashboard.html";
      } catch (err) {
        alert(`Error: ${err.message}`);
      }
    });
  }

  // --- Admin Dashboard Logic ---
  if (adminPapersTable) {
    loadPapers();
  }
  if (adminUsersTable) {
    loadUsers();
  }

  // --- Handle Admin Logout ---
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("token");
      alert("You have been logged out.");
      window.location.href = "/admin-login.html";
    });
  }

  // --- Table Search/Filter Logic ---
  const addSearchListener = (searchInput, table) => {
    if (searchInput && table) {
      searchInput.addEventListener("keyup", () => {
        const searchTerm = searchInput.value.toLowerCase();
        const rows = table.querySelectorAll("tbody tr");
        rows.forEach((row) => {
          row.style.display = row.textContent.toLowerCase().includes(searchTerm)
            ? ""
            : "none";
        });
      });
    }
  };

  addSearchListener(paperSearch, adminPapersTable);
  addSearchListener(userSearch, adminUsersTable);

  // --- Modal Logic ---
  if (modal) {
    cancelDeleteBtn.addEventListener("click", () => {
      modal.style.display = "none";
      userIdToDelete = null;
    });

    confirmDeleteBtn.addEventListener("click", () => {
      if (userIdToDelete) {
        executeDelete(userIdToDelete);
      }
    });
  }

  // --- All dashboard functions are now inside DOMContentLoaded to share scope ---

  async function loadPapers() {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/admin-login.html";
      return;
    }

    const res = await fetch("/api/admin/papers", {
      headers: { Authorization: "Bearer " + token },
    });

    if (!res.ok) {
      alert("Failed to load papers. You may not be authorized.");
      return;
    }

    const papers = await res.json();
    const tbody = document.querySelector("#adminPapersTable tbody");

    // Update summary cards
    document.getElementById("totalPapers").textContent = papers.length;
    document.getElementById("pendingPapers").textContent = papers.filter(
      (p) => p.status === "Pending"
    ).length;

    tbody.innerHTML = "";
    papers.forEach((paper) => {
      const tr = document.createElement("tr");
      // Add data-label attributes for responsive view
      tr.innerHTML = `
        <td data-label="Author">${paper.authorName}</td>
        <td data-label="Title">${paper.title}</td>
        <td data-label="Filename"><a href="/uploads/papers/${
          paper.filename
        }" target="_blank">${paper.filename}</a></td>
        <td data-label="Uploaded">${new Date(
          paper.uploadedAt
        ).toLocaleString()}</td>
        <td data-label="Status">${paper.status}</td>
        <td data-label="Actions">
          <button onclick="window.adminFuncs.updateStatus('${
            paper.id
          }','approve')" class="btn btn-approve">Approve</button>
          <button onclick="window.adminFuncs.updateStatus('${
            paper.id
          }','reject')" class="btn btn-reject">Reject</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  async function loadUsers() {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/admin-login.html";
      return;
    }

    try {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: "Bearer " + token },
      });

      if (!res.ok) {
        throw new Error("Failed to load users.");
      }

      const users = await res.json();
      const tbody = document.querySelector("#adminUsersTable tbody");

      // Update summary card
      document.getElementById("totalUsers").textContent = users.length;

      tbody.innerHTML = ""; // Clear existing rows

      users.forEach((user) => {
        const tr = document.createElement("tr");
        // Add data-label attributes for responsive view
        tr.innerHTML = `
          <td data-label="Name">${user.name}</td>
          <td data-label="Email">${user.email}</td>
          <td data-label="Department">${user.department}</td>
          <td data-label="Designation">${user.designation}</td>
          <td data-label="Address">${user.address}</td>
          <td data-label="Mobile">${user.mobile}</td>
          <td data-label="Accommodation">${user.accommodation}</td>
          <td data-label="Category">${user.category}</td>
          <td data-label="Payment Proof">${
            user.paymentProof
              ? `<a href="/uploads/payments/${user.paymentProof}" target="_blank">View</a>`
              : "N/A"
          }</td>
          <td data-label="Role">${user.role}</td>
          <td data-label="Registered On">${new Date(
            user.registeredOn
          ).toLocaleString()}</td>
          <td data-label="Actions">
            <button onclick="window.adminFuncs.deleteUser(${
              user.id
            })" class="btn btn-reject">Delete</button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  }

  async function updateStatus(id, action) {
    // Disable buttons to prevent multiple clicks
    const actionButtons = document.querySelectorAll(
      `button[onclick^="window.adminFuncs.updateStatus('${id}'"]`
    );
    actionButtons.forEach((btn) => (btn.disabled = true));

    const token = localStorage.getItem("token");
    const res = await fetch(`/api/admin/paper/${id}/${action}`, {
      method: "PUT",
      headers: { Authorization: "Bearer " + token },
    });

    // Re-enable buttons if the request fails, otherwise they get re-rendered
    actionButtons.forEach((btn) => (btn.disabled = false));

    if (res.ok) {
      loadPapers(); // Reload the table to show the new status
    } else {
      alert("Action failed");
    }
  }

  function deleteUser(id) {
    // Show the modal instead of confirm
    const modal = document.getElementById("deleteConfirmationModal");
    userIdToDelete = id;
    modal.style.display = "flex";
  }

  async function executeDelete(id) {
    console.log("Attempting to execute delete for user ID:", id);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/admin/user/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      });
      console.log("Delete request response status:", res.status);

      if (!res.ok) {
        // Try to get a JSON error message, but fall back to status text if not JSON
        const data = await res.json().catch(() => ({}));
        console.error("Backend error response:", data);
        throw new Error(
          data.message ||
            `Failed to delete user. Status: ${res.status} ${res.statusText}`
        );
      }

      const data = await res.json();
      alert(data.message);
      loadUsers(); // Refresh the user list on success
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      // This block runs whether the try succeeded or failed
      // Hide modal and reset ID
      console.log("Closing delete confirmation modal.");
      document.getElementById("deleteConfirmationModal").style.display = "none";
      userIdToDelete = null;
    }
  }

  // Expose functions to the global scope so inline onclick handlers can find them
  window.adminFuncs = {
    updateStatus,
    deleteUser,
  };
});

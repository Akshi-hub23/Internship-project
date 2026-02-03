document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("active");
      const isExpanded = navLinks.classList.contains("active");
      navToggle.setAttribute("aria-expanded", isExpanded);
    });
  }

  // Add active class to nav link based on current page or hash
  const currentPage = window.location.pathname.split("/").pop();
  const navAnchors = document.querySelectorAll(".nav-links a");

  // Remove active class from all links first
  navAnchors.forEach((link) => link.classList.remove("active"));

  navAnchors.forEach((link) => {
    const linkPage = link.getAttribute("href").split("/").pop().split("#")[0];

    // Check if the link's href matches the current page's filename
    if (
      linkPage === currentPage ||
      (currentPage === "" && linkPage === "index.html")
    ) {
      link.classList.add("active");
    }
  });
});

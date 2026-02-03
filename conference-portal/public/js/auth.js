document.addEventListener("DOMContentLoaded", () => {
  // --- Smooth Scrolling for Anchor Links ---
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();

      const targetId = this.getAttribute("href");
      const targetElement = document.querySelector(targetId);

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: "smooth",
        });
      }
    });
  });
  // --- Countdown Timer Logic ---
  const countdownElement = document.getElementById("countdown");
  if (countdownElement) {
    const conferenceDate = new Date("2025-10-31T09:00:00").getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const distance = conferenceDate - now;

      if (distance < 0) {
        countdownElement.innerHTML = "<h4>The Conference has started!</h4>";
        clearInterval(interval);
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      document.getElementById("days").innerText = String(days).padStart(2, "0");
      document.getElementById("hours").innerText = String(hours).padStart(
        2,
        "0"
      );
      document.getElementById("minutes").innerText = String(minutes).padStart(
        2,
        "0"
      );
      document.getElementById("seconds").innerText = String(seconds).padStart(
        2,
        "0"
      );
    };

    const interval = setInterval(updateCountdown, 1000);
    updateCountdown(); // Initial call to display immediately
  }

  // --- Scroll-triggered Animations for Homepage Sections ---
  const sectionsToAnimate = document.querySelectorAll(".fade-in-section");
  if (sectionsToAnimate.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    sectionsToAnimate.forEach((section) => sectionObserver.observe(section));
  }
});

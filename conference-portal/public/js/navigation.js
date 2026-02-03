/* ========================================
   RESPONSIVE NAVIGATION MENU SCRIPT
   Professional Hamburger Menu with Smooth Animations
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  // ========================================
  // ELEMENTS SELECTION
  // ========================================
  
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  const navbar = document.querySelector('.navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  
  // Create overlay element for mobile
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);
  
  // ========================================
  // HAMBURGER MENU TOGGLE
  // ========================================
  
  function toggleMenu() {
    const isActive = hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    overlay.classList.toggle('active');
    
    // Update aria-expanded for accessibility
    hamburger.setAttribute('aria-expanded', isActive);
    
    // Prevent body scroll when menu is open
    if (isActive) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }
  
  // Hamburger button click
  if (hamburger) {
    hamburger.addEventListener('click', toggleMenu);
  }
  
  // Close menu when overlay is clicked
  overlay.addEventListener('click', () => {
    if (hamburger.classList.contains('active')) {
      toggleMenu();
    }
  });
  
  // ========================================
  // CLOSE MENU ON LINK CLICK (Mobile)
  // ========================================
  
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      // Only close on mobile
      if (window.innerWidth <= 992 && hamburger.classList.contains('active')) {
        toggleMenu();
      }
    });
  });
  
  // ========================================
  // ACTIVE LINK HIGHLIGHTING
  // ========================================
  
  function setActiveLink() {
    const currentPath = window.location.pathname;
    const currentHash = window.location.hash;
    
    navLinks.forEach(link => {
      link.classList.remove('active');
      
      const linkPath = new URL(link.href).pathname;
      const linkHash = new URL(link.href).hash;
      
      // Highlight current page
      if (linkPath === currentPath) {
        // If it's the homepage and we have a hash, check hash match
        if (linkPath.endsWith('index.html') || linkPath.endsWith('/')) {
          if (currentHash && linkHash === currentHash) {
            link.classList.add('active');
          } else if (!currentHash && !linkHash) {
            link.classList.add('active');
          }
        } else {
          link.classList.add('active');
        }
      }
    });
  }
  
  // Set active link on page load
  setActiveLink();
  
  // Update active link on hash change (for same-page navigation)
  window.addEventListener('hashchange', setActiveLink);
  
  // ========================================
  // SCROLL BEHAVIOR - Sticky Navbar Effect
  // ========================================
  
  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    // Add 'scrolled' class when scrolled down
    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
  });
  
  // ========================================
  // SMOOTH SCROLL FOR ANCHOR LINKS
  // ========================================
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    
    // Only apply smooth scroll to hash links on same page
    if (href && href.startsWith('#')) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
          // Calculate offset for fixed navbar
          const navbarHeight = navbar.offsetHeight;
          const targetPosition = targetElement.offsetTop - navbarHeight;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
          
          // Update URL hash
          history.pushState(null, null, href);
          
          // Update active link
          setActiveLink();
        }
      });
    }
  });
  
  // ========================================
  // CLOSE MENU ON WINDOW RESIZE
  // ========================================
  
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Close mobile menu if window is resized to desktop
      if (window.innerWidth > 992 && hamburger.classList.contains('active')) {
        toggleMenu();
      }
    }, 250);
  });
  
  // ========================================
  // KEYBOARD NAVIGATION (ESC to close menu)
  // ========================================
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hamburger.classList.contains('active')) {
      toggleMenu();
    }
  });
  
  // ========================================
  // FOCUS TRAP FOR ACCESSIBILITY (Mobile Menu)
  // ========================================
  
  function trapFocus(element) {
    const focusableElements = element.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length === 0) return;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    element.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      
      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    });
  }
  
  // Apply focus trap when menu is active
  const navContainer = document.querySelector('.nav-container');
  if (navContainer) {
    trapFocus(navContainer);
  }
  
  // ========================================
  // INITIALIZE ON LOAD
  // ========================================
  
  console.log('✅ Navigation menu initialized successfully');
  
  // Check if we have a hash on page load and scroll to it
  if (window.location.hash) {
    setTimeout(() => {
      const targetId = window.location.hash.substring(1);
      const targetElement = document.getElementById(targetId);
      
      if (targetElement) {
        const navbarHeight = navbar.offsetHeight;
        const targetPosition = targetElement.offsetTop - navbarHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    }, 100);
  }
});

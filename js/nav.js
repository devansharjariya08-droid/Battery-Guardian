// ============================================================
// nav.js — Dashboard Navigation Logic
//
// Handles smooth scrolling to sections and updates the active
// state of the sidebar navigation items based on scroll position.
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  const navItems = document.querySelectorAll(".sidebar-nav .nav-item");
  const sections = Array.from(navItems).map(item => {
    const targetId = item.getAttribute("href");
    if (!targetId || targetId === "#" || !targetId.startsWith("#")) return null;
    try {
      return document.querySelector(targetId);
    } catch (e) {
      return null;
    }
  }).filter(Boolean);

  // Smooth scroll on click
  navItems.forEach(item => {
    item.addEventListener("click", e => {
      const targetId = item.getAttribute("href");
      if (!targetId || targetId === "#" || !targetId.startsWith("#")) return;
      
      const targetSection = document.querySelector(targetId);
      
      if (targetSection) {
        e.preventDefault();
        // Offset for the sticky header
        const headerOffset = 80;
        const elementPosition = targetSection.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
  
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    });
  });

  // Update active state on scroll
  const onScroll = () => {
    let current = "";
    
    // Find the section currently in view
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      // Adjust offset for header height and trigger point
      if (scrollY >= (sectionTop - 150)) {
        current = "#" + section.getAttribute("id");
      }
    });

    // Remove active class from all and add to current
    navItems.forEach(item => {
      item.classList.remove("active");
      if (item.getAttribute("href") === current) {
        item.classList.add("active");
      }
    });
  };

  // Listen to scroll events on window
  window.addEventListener("scroll", onScroll);
  // Trigger once on load
  onScroll();
});

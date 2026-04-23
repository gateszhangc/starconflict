const topbar = document.querySelector("[data-topbar]");
const yearNode = document.querySelector("[data-year]");
const revealNodes = document.querySelectorAll("[data-reveal]");
const sectionNodes = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll('.nav a[href^="#"]');
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const updateTopbar = () => {
  if (!topbar) {
    return;
  }

  topbar.classList.toggle("is-scrolled", window.scrollY > 12);
};

const markSection = (id) => {
  navLinks.forEach((link) => {
    if (link.getAttribute("href") === `#${id}`) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

updateTopbar();
window.addEventListener("scroll", updateTopbar, { passive: true });

if (reduceMotion.matches) {
  revealNodes.forEach((node) => node.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18
    }
  );

  revealNodes.forEach((node) => revealObserver.observe(node));
}

if (sectionNodes.length > 0 && navLinks.length > 0) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const activeEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (activeEntry) {
        markSection(activeEntry.target.id);
      }
    },
    {
      rootMargin: "-35% 0px -45% 0px",
      threshold: [0.2, 0.4, 0.7]
    }
  );

  sectionNodes.forEach((node) => sectionObserver.observe(node));
}

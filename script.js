(() => {
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = [...document.querySelectorAll(".site-nav a")];
  const sections = ["overview", "pillars", "chamber", "dossier", "access"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const closeNav = () => {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
  }

  const setCurrentNav = () => {
    const fromTop = window.scrollY + (header ? header.offsetHeight + 24 : 80);
    let current = sections[0];
    sections.forEach((section) => {
      if (section.offsetTop <= fromTop) current = section;
    });
    navLinks.forEach((link) => {
      const match = current && link.getAttribute("href") === `#${current.id}`;
      link.classList.toggle("is-current", Boolean(match));
    });
  };

  window.addEventListener("scroll", setCurrentNav, { passive: true });
  setCurrentNav();

  const bindTabs = (tabs, panels, onChange) => {
    const activate = (next) => {
      const uniquePanels = [...new Set(panels.filter(Boolean))];
      const sharedPanel = uniquePanels.length === 1 && panels.length > 1;

      tabs.forEach((tab, index) => {
        const selected = tab === next;
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (!sharedPanel && panels[index]) {
          panels[index].classList.toggle("is-active", selected);
          panels[index].hidden = !selected;
        }
      });

      if (sharedPanel) {
        uniquePanels[0].hidden = false;
        uniquePanels[0].classList.add("is-active");
      }
      if (onChange) onChange(next);
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
          return;
        }
        event.preventDefault();
        let nextIndex = index;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;
        tabs[nextIndex].focus();
        activate(tabs[nextIndex]);
      });
    });
  };

  const pillarTabs = [...document.querySelectorAll(".pillar-tab")];
  const pillarPanels = pillarTabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  bindTabs(pillarTabs, pillarPanels);

  const modeCopy = {
    environments: {
      kicker: "Study 01 // 3D Environments",
      title: "The room is the first system.",
      body: "Development included 3D environments. This drawing studies the circular chamber from the key art. It is not a map, a level list, or a claim about unreleased spaces.",
    },
    combat: {
      kicker: "Study 02 // Combat Mechanics",
      title: "Two figures. One line between them.",
      body: "Development included combat mechanics. The study keeps the two figures and the dividing line. It does not name weapons, a camera, or a combat ruleset.",
    },
    objectives: {
      kicker: "Study 03 // Timed Objectives",
      title: "A clock is part of the public line.",
      body: "Development included timed objectives. The countdown on this plate is a conceptual tension readout for the site. It is not a game timer.",
    },
    endgame: {
      kicker: "Study 04 // Fictional Endgame Systems",
      title: "Named in the record. Not specified here.",
      body: "Development included fictional endgame systems. The current public record does not establish how those systems work. This study only marks that they were part of the experiment.",
    },
  };

  const visual = document.querySelector(".chamber-visual");
  const modeButtons = [...document.querySelectorAll(".mode-btn")];
  const modePanel = document.getElementById("mode-copy");
  const modeKicker = document.getElementById("mode-kicker");
  const modeTitle = document.getElementById("mode-title");
  const modeBody = document.getElementById("mode-body");

  bindTabs(modeButtons, modeButtons.map(() => modePanel), (button) => {
    const mode = button.dataset.mode;
    const copy = modeCopy[mode];
    if (!copy || !visual) return;
    visual.dataset.mode = mode;
    modePanel.setAttribute("aria-labelledby", button.id);
    modeKicker.textContent = copy.kicker;
    modeTitle.textContent = copy.title;
    modeBody.textContent = copy.body;
  });

  const clockValue = document.getElementById("clock-value");
  const tensionFill = document.getElementById("tension-fill");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cycle = 48;
  let remaining = cycle;

  const renderClock = () => {
    if (!clockValue || !tensionFill) return;
    const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
    const secs = String(remaining % 60).padStart(2, "0");
    clockValue.textContent = `${mins}:${secs}`;
    const progress = ((cycle - remaining) / cycle) * 100;
    tensionFill.style.width = `${Math.max(8, progress)}%`;
  };

  renderClock();

  if (!reduceMotion) {
    window.setInterval(() => {
      remaining = remaining <= 0 ? cycle : remaining - 1;
      renderClock();
    }, 1000);
  }
})();

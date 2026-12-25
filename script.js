(() => {
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = [...document.querySelectorAll(".site-nav a")];
  const sections = ["overview", "pillars", "chamber", "dossier", "access"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    navLinks.forEach((link) => link.addEventListener("click", closeNav));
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
        if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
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

  const showcaseStage = document.getElementById("showcase-stage");
  const slides = [...document.querySelectorAll(".showcase-slide")];
  const showcaseTabs = [...document.querySelectorAll(".showcase-tab")];
  let showcaseIndex = 0;
  let showcaseTimer = 0;

  const heroVideo = document.getElementById("hero-video");
  const videoToggle = document.getElementById("video-toggle");
  let videoPausedByUser = reduceMotion;

  const syncVideo = () => {
    if (!heroVideo || !showcaseStage) return;
    const onVideoScene = showcaseIndex === 0;
    showcaseStage.classList.toggle("is-video-scene", onVideoScene);
    showcaseStage.classList.toggle("is-reduced-motion", reduceMotion);
    showcaseStage.classList.toggle("is-video-paused", videoPausedByUser || !onVideoScene);
    if (!onVideoScene || videoPausedByUser || reduceMotion) {
      heroVideo.pause();
    } else {
      const playAttempt = heroVideo.play();
      if (playAttempt && playAttempt.catch) playAttempt.catch(() => {});
    }
    if (videoToggle) {
      videoToggle.setAttribute("aria-pressed", String(videoPausedByUser || reduceMotion));
      videoToggle.textContent = videoPausedByUser || reduceMotion ? "Play loop" : "Pause loop";
    }
  };

  const setShowcase = (index) => {
    showcaseIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === showcaseIndex));
    showcaseTabs.forEach((tab, i) => {
      const selected = i === showcaseIndex;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    syncVideo();
  };

  showcaseTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setShowcase(Number(tab.dataset.index));
    });
  });

  if (videoToggle) {
    videoToggle.addEventListener("click", () => {
      videoPausedByUser = !videoPausedByUser;
      syncVideo();
    });
  }

  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.playsInline = true;
    if (reduceMotion) {
      heroVideo.pause();
      heroVideo.removeAttribute("autoplay");
    }
    syncVideo();
  }

  if (showcaseStage && !reduceMotion) {
    showcaseStage.addEventListener("pointermove", (event) => {
      const rect = showcaseStage.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
      const active = showcaseStage.querySelector(".showcase-slide.is-active img, .showcase-slide.is-active video");
      if (active) active.style.translate = `${x}px ${y}px`;
    });
    showcaseStage.addEventListener("pointerleave", () => {
      slides.forEach((slide) => {
        const img = slide.querySelector("img");
        if (img) img.style.translate = "0px 0px";
      });
    });
  }

  const canvas = document.getElementById("battle-canvas");
  const clockValue = document.getElementById("clock-value");
  const modeLabel = document.getElementById("battle-mode-label");
  const pulseBtn = document.getElementById("pulse-btn");
    const pauseBtn = document.getElementById("pause-btn");
    const pressureGraphite = document.getElementById("pressure-graphite");
    const pressureWhite = document.getElementById("pressure-white");
  const modeButtons = [...document.querySelectorAll(".battle-controls .mode-btn")];

  if (canvas) {
    const ctx = canvas.getContext("2d", { alpha: false });
    const CYCLE = 48;
    const UNIT_COUNT = 42;
    const state = {
      mode: "assault",
      paused: false,
      running: true,
      time: 0,
      remaining: CYCLE,
      clockAcc: 0,
      pulse: 0,
      core: 0.18,
      units: [],
      covers: [],
      tracers: [],
      missiles: [],
      shields: [],
      particles: [],
      smoke: [],
      shocks: [],
      beams: [],
      shake: 0,
      pressure: 0.5,
    };

    const modeNames = {
      assault: "Full Assault",
      siege: "Objective Siege",
      endgame: "Endgame Surge",
      overhead: "Tactical Overhead",
    };

    const rand = (min, max) => min + Math.random() * (max - min);
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(280, Math.floor(rect.width) || 320);
      const height = Math.max(180, Math.floor(rect.height) || Math.floor(width * 9 / 16));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width, height };
    };

    let view = resizeCanvas();

    const project = (x, z) => {
      if (state.mode === "overhead") {
        const cx = view.width * 0.5;
        const cy = view.height * (view.width < 520 ? 0.6 : 0.54);
        const radius = Math.min(view.width, view.height) * 0.42;
        return {
          x: cx + x * radius,
          y: cy + (z - 0.5) * radius * 1.7,
          s: 1,
        };
      }
      const horizon = view.height * (view.width < 520 ? 0.36 : 0.28);
      const depth = view.height * (view.width < 520 ? 0.52 : 0.66);
      const persp = 0.46 + z * 0.78;
      return {
        x: view.width * 0.5 + x * view.width * 0.46 * persp,
        y: horizon + z * depth,
        s: persp,
      };
    };

    const spawnUnits = () => {
      state.units = [];
      state.tracers = [];
      state.missiles = [];
      state.shields = [];
      state.particles = [];
      state.smoke = [];
      state.shocks = [];
      for (let i = 0; i < UNIT_COUNT; i += 1) {
        const dark = i < UNIT_COUNT / 2;
        const squad = i % 4;
        const kind = i % 5 === 0 ? "gunship" : i % 3 === 0 ? "interceptor" : "tank";
        state.units.push({
          dark,
          squad,
          kind,
          x: dark ? rand(-0.88, -0.22) : rand(0.22, 0.88),
          z: 0.22 + (squad * 0.16) + rand(-0.05, 0.08),
          vx: 0,
          vz: 0,
          fire: rand(0.05, 0.45),
          flash: 0,
          recoil: 0,
          turret: dark ? 0.15 : Math.PI - 0.15,
          bob: rand(0, Math.PI * 2),
        });
      }
    };

    const spawnCovers = () => {
      state.covers = [
        { x: -0.62, z: 0.34, w: 0.12, d: 0.08 },
        { x: -0.48, z: 0.58, w: 0.1, d: 0.09 },
        { x: -0.7, z: 0.76, w: 0.14, d: 0.08 },
        { x: -0.34, z: 0.46, w: 0.09, d: 0.07 },
        { x: 0.62, z: 0.34, w: 0.12, d: 0.08 },
        { x: 0.48, z: 0.58, w: 0.1, d: 0.09 },
        { x: 0.7, z: 0.76, w: 0.14, d: 0.08 },
        { x: 0.34, z: 0.46, w: 0.09, d: 0.07 },
        { x: -0.22, z: 0.7, w: 0.08, d: 0.06 },
        { x: 0.22, z: 0.7, w: 0.08, d: 0.06 },
      ];
    };

    const spawnBeams = () => {
      state.beams = Array.from({ length: 7 }, (_, i) => ({
        x: -0.7 + i * 0.23,
        sway: rand(0, Math.PI * 2),
      }));
    };

    const addParticle = (x, y, color, speed, life, size) => {
      if (state.particles.length > 220) state.particles.shift();
      const angle = rand(0, Math.PI * 2);
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(0, 0.4),
        life,
        max: life,
        color,
        size,
      });
    };

    const addShock = (x, y, power = 1) => {
      state.shocks.push({ x, y, r: 6, power, life: 1 });
    };

    const triggerPulse = () => {
      state.pulse = 1;
      state.shake = 10;
      addShock(view.width * 0.5, view.height * 0.62, 2.4);
      for (let i = 0; i < 36; i += 1) {
        addParticle(view.width * 0.5, view.height * 0.58, "#E13A2A", rand(1.2, 4.2), rand(0.5, 1.1), rand(1.2, 2.6));
      }
    };

    const updateClock = (dt) => {
      if (reduceMotion) return;
      state.clockAcc += dt;
      if (state.clockAcc >= 1) {
        state.clockAcc -= 1;
        state.remaining -= 1;
        if (state.remaining <= 0) {
          state.remaining = CYCLE;
          triggerPulse();
        }
      }
      state.core = 0.16 + ((CYCLE - state.remaining) / CYCLE) * 0.84;
      if (clockValue) {
        const mins = String(Math.floor(state.remaining / 60)).padStart(2, "0");
        const secs = String(state.remaining % 60).padStart(2, "0");
        clockValue.textContent = `${mins}:${secs}`;
      }
    };

    const nearestEnemy = (unit) => {
      let best = null;
      let bestDist = Infinity;
      state.units.forEach((other) => {
        if (other.dark === unit.dark) return;
        const dx = other.x - unit.x;
        const dz = other.z - unit.z;
        const dist = dx * dx + dz * dz;
        if (dist < bestDist) {
          bestDist = dist;
          best = other;
        }
      });
      return best;
    };

    const avoidCover = (unit) => {
      state.covers.forEach((cover) => {
        const dx = unit.x - cover.x;
        const dz = unit.z - cover.z;
        if (Math.abs(dx) < cover.w && Math.abs(dz) < cover.d) {
          unit.x += dx > 0 ? 0.012 : -0.012;
          unit.z += dz > 0 ? 0.01 : -0.01;
        }
      });
    };

    const updateUnits = (dt) => {
      const aggression = state.mode === "endgame" ? 1.35 : state.mode === "siege" ? 0.9 : 1.1;
      state.units.forEach((unit) => {
        const enemy = nearestEnemy(unit);
        const towardCore = state.mode === "siege" || state.mode === "endgame";
        const lane = -0.34 + unit.squad * 0.22;
        const targetX = towardCore ? (unit.dark ? -0.16 : 0.16) : (unit.dark ? -0.2 : 0.2);
        const targetZ = towardCore ? 0.5 + lane * 0.15 : 0.28 + unit.squad * 0.16;
        unit.vx += (targetX - unit.x) * 0.28 * aggression * dt;
        unit.vz += (targetZ - unit.z) * 0.22 * dt;
        unit.vx += Math.sin(state.time * 1.4 + unit.bob) * 0.08 * dt;
        unit.x = clamp(unit.x + unit.vx, -0.95, 0.95);
        unit.z = clamp(unit.z + unit.vz, 0.12, 0.94);
        unit.vx *= 0.86;
        unit.vz *= 0.86;
        avoidCover(unit);
        if (unit.kind === "interceptor") {
          unit.vx += Math.sin(state.time * 2.4 + unit.bob) * 0.18 * dt;
        }
        if (unit.kind === "gunship") {
          unit.z = clamp(unit.z + Math.sin(state.time * 1.6 + unit.bob) * 0.04 * dt, 0.12, 0.94);
        }
        unit.flash = Math.max(0, unit.flash - dt * 6);
        unit.recoil = Math.max(0, unit.recoil - dt * 5);
        unit.fire -= dt * aggression * (unit.kind === "interceptor" ? 1.6 : 1);
        if (enemy) {
          unit.turret = Math.atan2(enemy.z - unit.z, enemy.x - unit.x);
        }
        if (enemy && unit.fire <= 0) {
          unit.fire = (unit.kind === "tank" ? rand(0.42, 0.8) : rand(0.12, 0.32)) / aggression;
          unit.flash = 1;
          unit.recoil = unit.kind === "tank" ? 1 : 0.35;
          const from = project(unit.x, unit.z);
          const to = project(enemy.x, enemy.z);
          const lift = unit.kind === "gunship" ? 28 * from.s : 10 * from.s;
          if (unit.kind === "gunship") {
            state.missiles.push({
              x: from.x,
              y: from.y - lift,
              tx: to.x,
              ty: to.y - 8 * to.s,
              t: 0,
              dark: unit.dark,
            });
          } else {
            state.tracers.push({
              x: from.x,
              y: from.y - lift,
              tx: to.x,
              ty: to.y - 10 * to.s,
              life: 1,
              dark: unit.dark,
            });
          }
        }
      });
      const graphite = state.units.filter((unit) => unit.dark);
      const white = state.units.filter((unit) => !unit.dark);
      const gPush = graphite.reduce((sum, unit) => sum + (unit.x + 1), 0) / Math.max(1, graphite.length);
      const wPush = white.reduce((sum, unit) => sum + (1 - unit.x), 0) / Math.max(1, white.length);
      state.pressure = clamp(0.5 + (gPush - wPush) * 0.35, 0.18, 0.82);
      if (pressureGraphite && pressureWhite) {
        pressureGraphite.style.width = `${state.pressure * 100}%`;
        pressureWhite.style.width = `${(1 - state.pressure) * 100}%`;
      }
    };

    const updateFx = (dt) => {
      state.tracers = state.tracers.filter((bolt) => {
        bolt.life -= dt * 3.4;
        bolt.x += (bolt.tx - bolt.x) * 0.28;
        bolt.y += (bolt.ty - bolt.y) * 0.28;
        if (bolt.life < 0.18) {
          addParticle(bolt.tx, bolt.ty, bolt.dark ? "#f2f2ee" : "#E13A2A", rand(0.6, 2.2), 0.35, rand(1, 2.2));
          if (state.shields.length < 10) {
            state.shields.push({ x: bolt.tx, y: bolt.ty, life: 0.55, dark: !bolt.dark });
          }
        }
        return bolt.life > 0;
      });
      state.missiles = state.missiles.filter((shell) => {
        shell.t += dt * 1.05;
        if (shell.t >= 1) {
          for (let i = 0; i < 8; i += 1) addParticle(shell.tx, shell.ty, "#E13A2A", rand(0.8, 2.6), 0.45, rand(1, 2.2));
          return false;
        }
        return true;
      });
      state.shields = state.shields.filter((shield) => {
        shield.life -= dt * 3.2;
        return shield.life > 0;
      });
      if (state.smoke.length < 28 && Math.random() < 0.4) {
        state.smoke.push({
          x: rand(view.width * 0.15, view.width * 0.85),
          y: view.height * rand(0.55, 0.9),
          r: rand(10, 22),
          life: rand(1.2, 2.2),
          max: 2.2,
        });
      }
      state.smoke = state.smoke.filter((plume) => {
        plume.life -= dt;
        plume.y -= 8 * dt;
        plume.r += 6 * dt;
        return plume.life > 0;
      });
      state.shake = Math.max(0, state.shake - dt * 18);
      state.particles = state.particles.filter((p) => {
        p.life -= dt;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.02;
        return p.life > 0;
      });
      state.shocks = state.shocks.filter((shock) => {
        shock.r += 90 * dt * shock.power;
        shock.life -= dt * 0.9;
        return shock.life > 0;
      });
      state.pulse = Math.max(0, state.pulse - dt * 0.7);
      if (Math.random() < 0.35) {
        addParticle(rand(0, view.width), view.height * rand(0.45, 0.95), "rgba(225,58,42,0.85)", rand(0.1, 0.5), rand(0.8, 1.6), rand(0.8, 1.8));
      }
    };

    const drawChamber = () => {
      const { width, height } = view;
      ctx.fillStyle = "#070709";
      ctx.fillRect(0, 0, width, height);

      const wall = ctx.createLinearGradient(0, 0, 0, height);
      wall.addColorStop(0, "#15161a");
      wall.addColorStop(0.45, "#0c0d10");
      wall.addColorStop(1, "#08080a");
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.strokeStyle = "rgba(173,173,175,0.18)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 9; i += 1) {
        const y = height * 0.08 + i * height * 0.03;
        const rx = Math.max(8, width * (0.46 - i * 0.012));
        const ry = Math.max(4, height * 0.05);
        ctx.beginPath();
        ctx.ellipse(width * 0.5, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      state.beams.forEach((beam, index) => {
        const sway = Math.sin(state.time * 0.35 + beam.sway) * 18;
        const x = width * (0.5 + beam.x * 0.42) + sway;
        const grad = ctx.createLinearGradient(x, 0, x, height * 0.72);
        grad.addColorStop(0, "rgba(255,255,255,0.16)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x - 10, 0);
        ctx.lineTo(x + 10, 0);
        ctx.lineTo(x + 46 + index, height * 0.78);
        ctx.lineTo(x - 46 - index, height * 0.78);
        ctx.closePath();
        ctx.fill();
      });

      ctx.beginPath();
      if (state.mode === "overhead") {
        ctx.ellipse(width * 0.5, height * 0.54, Math.max(8, width * 0.42), Math.max(8, height * 0.4), 0, 0, Math.PI * 2);
      } else {
        ctx.moveTo(width * 0.02, height * 0.96);
        ctx.quadraticCurveTo(width * 0.5, height * 1.02, width * 0.98, height * 0.96);
        ctx.lineTo(width * 0.7, height * 0.3);
        ctx.quadraticCurveTo(width * 0.5, height * 0.24, width * 0.3, height * 0.3);
        ctx.closePath();
      }
      const floor = ctx.createLinearGradient(0, height * 0.34, 0, height);
      floor.addColorStop(0, "#1a1b1f");
      floor.addColorStop(1, "#0d0e11");
      ctx.fillStyle = floor;
      ctx.fill();

      for (let i = 1; i <= 6; i += 1) {
        const z = 0.16 + i * 0.12;
        const left = project(-0.92, z);
        const right = project(0.92, z);
        ctx.strokeStyle = `rgba(173,173,175,${0.08 + i * 0.02})`;
        ctx.beginPath();
        ctx.moveTo(left.x, left.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
      }

      const near = project(0, 0.92);
      const far = project(0, 0.16);
      ctx.strokeStyle = "#E13A2A";
      ctx.shadowColor = "rgba(225,58,42,0.8)";
      ctx.shadowBlur = 12 + state.core * 10;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(far.x, far.y);
      ctx.lineTo(near.x, near.y);
      ctx.stroke();
      ctx.shadowBlur = 0;

      const core = project(0, 0.52);
      for (let i = 0; i < 4; i += 1) {
        const ring = ((state.time * 0.35 + i * 0.25) % 1) * (16 + state.core * 22);
        ctx.strokeStyle = `rgba(225,58,42,${0.55 - i * 0.1})`;
        ctx.beginPath();
        ctx.ellipse(
          core.x,
          core.y,
          Math.max(1, ring * (state.mode === "overhead" ? 1 : 1.4)),
          Math.max(1, ring * 0.45),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.fillStyle = "#E13A2A";
      ctx.beginPath();
      ctx.arc(core.x, core.y, 4 + state.core * 5, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawCover = (cover) => {
      const base = project(cover.x, cover.z);
      const scale = view.width < 520 ? 0.72 : 1;
      const w = 52 * base.s * (cover.w / 0.1) * scale;
      const h = 28 * base.s * scale;
      const top = 12 * base.s * scale;
      ctx.fillStyle = cover.x < 0 ? "#23252a" : "#cfcfca";
      ctx.beginPath();
      ctx.moveTo(base.x - w / 2, base.y - h);
      ctx.lineTo(base.x + w / 2, base.y - h);
      ctx.lineTo(base.x + w / 2 + top, base.y - h - top);
      ctx.lineTo(base.x - w / 2 + top, base.y - h - top);
      ctx.closePath();
      ctx.fillStyle = cover.x < 0 ? "#3d4046" : "#f4f4f0";
      ctx.fill();
      ctx.fillStyle = cover.x < 0 ? "#1b1d21" : "#bdbdb8";
      ctx.fillRect(base.x + w / 2, base.y - h - top, top, h + top);
      ctx.fillStyle = cover.x < 0 ? "#2a2c30" : "#e4e4df";
      ctx.fillRect(base.x - w / 2, base.y - h, w, h);
    };

    const faction = (unit) => ({
      body: unit.dark ? "#2a2c31" : "#ecece8",
      plate: unit.dark ? "#3d4048" : "#f7f7f3",
      trim: unit.dark ? "#8d9096" : "#bdbdb8",
      sensor: unit.dark ? "#E13A2A" : "#1b1d21",
    });

    const drawReflection = (x, y, w, h, color) => {
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = color;
      ctx.fillRect(x - w / 2, y + 3, w, h);
      ctx.restore();
    };

    const drawTank = (unit) => {
      const p = project(unit.x, unit.z);
      const s = (view.width < 520 ? 20 : 28) * p.s;
      const colors = faction(unit);
      const dir = Math.cos(unit.turret) >= 0 ? 1 : -1;
      const facing = unit.dark ? 1 : -1;
      drawReflection(p.x, p.y, s * 1.7, s * 0.42, colors.body);

      ctx.fillStyle = unit.dark ? "#1a1c20" : "#c8c8c2";
      ctx.fillRect(p.x - s * 0.95, p.y - s * 0.08, s * 1.9, s * 0.28);
      ctx.fillStyle = colors.trim;
      for (let i = 0; i < 5; i += 1) {
        ctx.fillRect(p.x - s * 0.88 + i * s * 0.36, p.y - s * 0.02, s * 0.16, s * 0.16);
      }

      ctx.fillStyle = colors.body;
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.92, p.y - s * 0.12);
      ctx.lineTo(p.x - s * 0.62, p.y - s * 0.58);
      ctx.lineTo(p.x + s * 0.55, p.y - s * 0.54);
      ctx.lineTo(p.x + s * 0.98, p.y - s * 0.16);
      ctx.lineTo(p.x + s * 0.78, p.y + s * 0.02);
      ctx.lineTo(p.x - s * 0.82, p.y + s * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = colors.trim;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = colors.plate;
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.28, p.y - s * 0.52);
      ctx.lineTo(p.x - s * 0.18, p.y - s * 0.82);
      ctx.lineTo(p.x + s * 0.22, p.y - s * 0.8);
      ctx.lineTo(p.x + s * 0.34, p.y - s * 0.5);
      ctx.closePath();
      ctx.fill();

      const barrel = s * (1.15 - unit.recoil * 0.22);
      ctx.strokeStyle = unit.dark ? "#d0d0cc" : "#2a2c31";
      ctx.lineWidth = Math.max(2, 2.6 * p.s);
      ctx.beginPath();
      ctx.moveTo(p.x + facing * s * 0.08, p.y - s * 0.66);
      ctx.lineTo(p.x + facing * barrel, p.y - s * 0.7);
      ctx.stroke();

      ctx.fillStyle = colors.sensor;
      ctx.fillRect(p.x - s * 0.16, p.y - s * 0.74, s * 0.34, Math.max(1.4, s * 0.07));

      if (unit.flash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(255, 214, 150, ${unit.flash})`;
        ctx.beginPath();
        ctx.arc(p.x + facing * barrel, p.y - s * 0.7, Math.max(2.4, 5.5 * p.s * unit.flash), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (Math.abs(unit.vx) + Math.abs(unit.vz) > 0.01) {
        ctx.fillStyle = "rgba(180,170,150,0.18)";
        ctx.beginPath();
        ctx.ellipse(p.x - facing * s * 0.9, p.y + s * 0.12, Math.max(2, s * 0.22), Math.max(1, s * 0.08), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawInterceptor = (unit) => {
      const p = project(unit.x, unit.z);
      const s = (view.width < 520 ? 16 : 22) * p.s;
      const colors = faction(unit);
      const dir = unit.dark ? 1 : -1;
      drawReflection(p.x, p.y, s * 1.5, s * 0.24, colors.body);
      ctx.fillStyle = colors.body;
      ctx.beginPath();
      ctx.moveTo(p.x - dir * s * 0.85, p.y - s * 0.02);
      ctx.lineTo(p.x - dir * s * 0.25, p.y - s * 0.28);
      ctx.lineTo(p.x + dir * s * 1.05, p.y - s * 0.08);
      ctx.lineTo(p.x + dir * s * 0.7, p.y + s * 0.12);
      ctx.lineTo(p.x - dir * s * 0.7, p.y + s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = colors.trim;
      ctx.stroke();
      ctx.fillStyle = colors.plate;
      ctx.fillRect(p.x - s * 0.18, p.y - s * 0.2, s * 0.42, s * 0.1);
      ctx.fillStyle = colors.sensor;
      ctx.fillRect(p.x + dir * s * 0.18, p.y - s * 0.18, s * 0.28, Math.max(1.2, s * 0.05));
      ctx.fillStyle = unit.dark ? "#4a4d54" : "#d8d8d2";
      ctx.fillRect(p.x - dir * s * 0.55, p.y - s * 0.02, s * 0.18, s * 0.12);
      if (unit.flash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = `rgba(255, 230, 180, ${unit.flash})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.x + dir * s * 0.7, p.y - s * 0.1);
        ctx.lineTo(p.x + dir * s * 1.25, p.y - s * 0.12);
        ctx.stroke();
        ctx.restore();
      }
    };

    const drawGunship = (unit) => {
      const ground = project(unit.x, unit.z);
      const s = (view.width < 520 ? 18 : 24) * ground.s;
      const colors = faction(unit);
      const hover = (view.width < 520 ? 22 : 34) * ground.s;
      const bank = Math.sin(state.time * 2.2 + unit.bob) * 0.22;
      const dir = unit.dark ? 1 : -1;
      ctx.fillStyle = "rgba(0,0,0,0.32)";
      ctx.beginPath();
      ctx.ellipse(ground.x, ground.y + 5, Math.max(6, s * 0.85), Math.max(2.4, s * 0.24), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(ground.x, ground.y - hover);
      ctx.rotate(bank * dir);
      ctx.fillStyle = colors.body;
      ctx.beginPath();
      ctx.moveTo(-dir * s * 0.95, s * 0.04);
      ctx.lineTo(-dir * s * 0.15, -s * 0.22);
      ctx.lineTo(dir * s * 1.05, -s * 0.04);
      ctx.lineTo(dir * s * 0.35, s * 0.2);
      ctx.lineTo(-dir * s * 0.55, s * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.plate;
      ctx.beginPath();
      ctx.moveTo(-s * 0.15, -s * 0.08);
      ctx.lineTo(0, -s * 0.42);
      ctx.lineTo(s * 0.55, -s * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.sensor;
      ctx.fillRect(-s * 0.08, -s * 0.16, s * 0.24, Math.max(1.2, s * 0.05));
      ctx.restore();
      if (unit.flash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(225, 90, 50, ${unit.flash})`;
        ctx.beginPath();
        ctx.arc(ground.x + dir * s * 0.9, ground.y - hover, Math.max(2, 3.8 * ground.s), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawUnit = (unit) => {
      if (unit.kind === "gunship") drawGunship(unit);
      else if (unit.kind === "interceptor") drawInterceptor(unit);
      else drawTank(unit);
    };

    const drawFx = () => {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      state.tracers.forEach((bolt) => {
        ctx.strokeStyle = bolt.dark ? "rgba(255,236,210,0.95)" : "rgba(225,58,42,0.95)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(bolt.x, bolt.y);
        ctx.lineTo(bolt.x + (bolt.tx - bolt.x) * 0.42, bolt.y + (bolt.ty - bolt.y) * 0.42);
        ctx.stroke();
      });
      state.missiles.forEach((shell) => {
        const x = shell.x + (shell.tx - shell.x) * shell.t;
        const y = shell.y + (shell.ty - shell.y) * shell.t - Math.sin(shell.t * Math.PI) * 36;
        ctx.strokeStyle = "rgba(225,90,50,0.9)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x - 8, y + 4);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = "#ffd2a8";
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      });
      state.shields.forEach((shield) => {
        ctx.strokeStyle = `rgba(180,220,255,${shield.life * 0.55})`;
        ctx.beginPath();
        ctx.arc(shield.x, shield.y, Math.max(2, (0.55 - shield.life) * 10 + 3), 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
      state.smoke.forEach((plume) => {
        ctx.fillStyle = `rgba(90,90,92,${plume.life / plume.max * 0.22})`;
        ctx.beginPath();
        ctx.arc(plume.x, plume.y, Math.max(2, plume.r), 0, Math.PI * 2);
        ctx.fill();
      });
      state.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      ctx.globalAlpha = 1;
      state.shocks.forEach((shock) => {
        ctx.strokeStyle = `rgba(225,58,42,${shock.life})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(shock.x, shock.y, Math.max(1, shock.r), Math.max(1, shock.r * 0.42), 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      if (state.pulse > 0) {
        ctx.fillStyle = `rgba(225,58,42,${state.pulse * 0.12})`;
        ctx.fillRect(0, 0, view.width, view.height);
      }
    };

    const render = () => {
      ctx.save();
      if (state.shake > 0 && !reduceMotion) {
        ctx.translate(rand(-state.shake, state.shake) * 0.35, rand(-state.shake, state.shake) * 0.25);
      }
      drawChamber();
      const groundUnits = state.units.filter((unit) => unit.kind !== "gunship");
      const airUnits = state.units.filter((unit) => unit.kind === "gunship");
      const drawables = [
        ...state.covers.map((cover) => ({ z: cover.z, draw: () => drawCover(cover) })),
        ...groundUnits.map((unit) => ({ z: unit.z, draw: () => drawUnit(unit) })),
      ].sort((a, b) => a.z - b.z);
      drawables.forEach((item) => item.draw());
      airUnits.sort((a, b) => a.z - b.z).forEach((unit) => drawGunship(unit));
      drawFx();
      ctx.restore();
    };

    const seedClash = () => {
      spawnUnits();
      spawnCovers();
      spawnBeams();
      for (let i = 0; i < 18; i += 1) updateUnits(0.08);
      for (let i = 0; i < 10; i += 1) updateFx(0.05);
      render();
    };

    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (state.running && !state.paused && !reduceMotion) {
        state.time += dt;
        updateClock(dt);
        updateUnits(dt);
        updateFx(dt);
        render();
      }
      window.requestAnimationFrame(loop);
    };

    const setMode = (mode) => {
      state.mode = mode;
      if (modeLabel) modeLabel.textContent = modeNames[mode] || mode;
      modeButtons.forEach((button) => {
        const selected = button.dataset.mode === mode;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      render();
    };

    modeButtons.forEach((button) => {
      button.addEventListener("click", () => setMode(button.dataset.mode));
    });

    if (pulseBtn) pulseBtn.addEventListener("click", () => {
      triggerPulse();
      render();
    });

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        state.paused = !state.paused;
        pauseBtn.setAttribute("aria-pressed", String(state.paused));
        pauseBtn.textContent = state.paused ? "Resume" : "Pause";
      });
    }

    const dropFlare = (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * view.width;
      const y = ((event.clientY - rect.top) / rect.height) * view.height;
      addShock(x, y, 1.3);
      state.shake = 7;
      for (let i = 0; i < 16; i += 1) addParticle(x, y, "#E13A2A", rand(0.8, 3), 0.6, rand(1, 2.4));
      render();
    };

    canvas.addEventListener("pointerdown", dropFlare);

    window.addEventListener("resize", () => {
      view = resizeCanvas();
      render();
    });

    const observer = new IntersectionObserver((entries) => {
      state.running = entries.some((entry) => entry.isIntersecting);
    }, { threshold: 0.15 });
    observer.observe(canvas);

    seedClash();
    if (reduceMotion) {
      state.paused = true;
      if (pauseBtn) {
        pauseBtn.disabled = true;
        pauseBtn.textContent = "Still frame";
      }
    } else {
      window.requestAnimationFrame(loop);
    }
  }

  const emberCanvas = document.getElementById("ember-canvas");
  const banner = document.querySelector(".endgame-banner");
  if (emberCanvas && banner) {
    const ectx = emberCanvas.getContext("2d");
    const embers = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: 0.6 + Math.random() * 1.8,
      v: 0.04 + Math.random() * 0.08,
      drift: Math.random() * Math.PI * 2,
    }));

    const resizeEmbers = () => {
      const rect = banner.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      emberCanvas.width = Math.floor(rect.width * dpr);
      emberCanvas.height = Math.floor(rect.height * dpr);
      ectx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return rect;
    };

    let emberView = resizeEmbers();
    const drawEmbers = (animate) => {
      ectx.clearRect(0, 0, emberView.width, emberView.height);
      embers.forEach((ember) => {
        if (animate) {
          ember.y -= ember.v * 0.01;
          ember.x += Math.sin(ember.drift) * 0.0008;
          ember.drift += 0.01;
          if (ember.y < -0.05) ember.y = 1.05;
        }
        ectx.fillStyle = "rgba(225,58,42,0.7)";
        ectx.fillRect(ember.x * emberView.width, ember.y * emberView.height, ember.s, ember.s);
      });
    };

    drawEmbers(false);
    if (!reduceMotion) {
      const emberLoop = () => {
        drawEmbers(true);
        window.requestAnimationFrame(emberLoop);
      };
      window.requestAnimationFrame(emberLoop);
    }
    window.addEventListener("resize", () => {
      emberView = resizeEmbers();
      drawEmbers(false);
    });
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxClose = document.getElementById("lightbox-close");
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    if (lightboxImage) {
      lightboxImage.hidden = true;
      lightboxImage.removeAttribute("src");
    }
    document.body.style.overflow = "";
  };
  document.querySelectorAll(".archive-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (!lightbox || !lightboxImage) return;
      lightboxImage.src = card.dataset.full;
      lightboxImage.alt = card.dataset.alt || "Conceptual vehicle artwork";
      lightboxImage.hidden = false;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
})();

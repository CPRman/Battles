(() => {
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = [...document.querySelectorAll(".site-nav a")];
  const sections = ["overview", "pillars", "battlefield", "dossier", "access"]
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
        const media = slide.querySelector("img, video");
        if (media) media.style.translate = "0px 0px";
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
      rocks: [],
      beacons: [],
      clouds: [],
      tracers: [],
      shells: [],
      missiles: [],
      particles: [],
      smoke: [],
      shocks: [],
      shake: 0,
      pressure: 0.5,
    };

    const modeNames = {
      assault: "Full Assault",
      barrage: "Artillery Barrage",
      endgame: "Endgame Strike",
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

    const project = (x, z, elev = 0) => {
      if (state.mode === "overhead") {
        return {
          x: view.width * 0.5 + x * view.width * 0.42,
          y: view.height * (view.width < 520 ? 0.58 : 0.54) + (z - 0.5) * view.height * 0.72,
          s: 1,
        };
      }
      const horizon = view.height * (view.width < 520 ? 0.4 : 0.3);
      const depth = view.height * (view.width < 520 ? 0.48 : 0.62);
      const persp = 0.48 + z * 0.78;
      return {
        x: view.width * 0.5 + x * view.width * 0.46 * persp,
        y: horizon + z * depth - elev * persp,
        s: persp,
      };
    };

    const spawnWorld = () => {
      state.units = [];
      state.tracers = [];
      state.shells = [];
      state.missiles = [];
      state.particles = [];
      state.smoke = [];
      state.shocks = [];
      const roster = [
        "tank", "tank", "tank", "tank", "tank", "tank",
        "artillery", "artillery", "artillery",
        "interceptor", "interceptor", "interceptor", "interceptor",
        "gunship", "gunship", "gunship",
      ];
      roster.forEach((kind, i) => {
        [true, false].forEach((dark) => {
          const lane = i % 4;
          const back = kind === "artillery";
          state.units.push({
            dark,
            kind,
            lane,
            x: dark
              ? (kind === "interceptor" ? rand(-0.92, -0.55) : back ? rand(-0.88, -0.58) : rand(-0.78, -0.28))
              : (kind === "interceptor" ? rand(0.55, 0.92) : back ? rand(0.58, 0.88) : rand(0.28, 0.78)),
            z: back ? rand(0.16, 0.28) : kind === "gunship" ? rand(0.22, 0.7) : 0.3 + lane * 0.14 + rand(-0.04, 0.05),
            vx: 0,
            vz: 0,
            fire: rand(0.08, 0.5),
            flash: 0,
            recoil: 0,
            turret: dark ? 0.1 : Math.PI - 0.1,
            bob: rand(0, Math.PI * 2),
          });
        });
      });
      state.rocks = [
        { x: -0.55, z: 0.42, s: 1.1 },
        { x: -0.28, z: 0.62, s: 0.8 },
        { x: 0.22, z: 0.48, s: 0.95 },
        { x: 0.58, z: 0.7, s: 1.2 },
        { x: -0.72, z: 0.78, s: 0.9 },
        { x: 0.74, z: 0.4, s: 0.75 },
        { x: 0.08, z: 0.82, s: 1.05 },
      ];
      state.beacons = [
        { x: -0.18, z: 0.46 },
        { x: 0.16, z: 0.58 },
        { x: 0.02, z: 0.34 },
      ];
      state.clouds = Array.from({ length: 6 }, (_, i) => ({
        x: rand(-0.2, 1.1),
        y: 0.06 + (i % 3) * 0.05,
        w: rand(0.16, 0.28),
        v: rand(0.008, 0.018),
      }));
    };

    const addParticle = (x, y, color, speed, life, size) => {
      if (state.particles.length > 240) state.particles.shift();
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

    const triggerStrike = (x = view.width * 0.5, y = view.height * 0.58) => {
      state.pulse = 1;
      state.shake = 11;
      addShock(x, y, 2.5);
      for (let i = 0; i < 40; i += 1) {
        addParticle(x, y, "#E13A2A", rand(1.2, 4.4), rand(0.5, 1.15), rand(1.2, 2.6));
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
          triggerStrike();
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

    const avoidRocks = (unit) => {
      if (unit.kind === "gunship") return;
      state.rocks.forEach((rock) => {
        const dx = unit.x - rock.x;
        const dz = unit.z - rock.z;
        if (Math.abs(dx) < 0.08 * rock.s && Math.abs(dz) < 0.06 * rock.s) {
          unit.x += dx > 0 ? 0.014 : -0.014;
          unit.z += dz > 0 ? 0.01 : -0.01;
        }
      });
    };

    const updateUnits = (dt) => {
      const aggression = state.mode === "endgame" ? 1.3 : state.mode === "barrage" ? 1.15 : 1.05;
      state.units.forEach((unit) => {
        const enemy = nearestEnemy(unit);
        const towardCore = state.mode === "endgame";
        const holdRidge = unit.kind === "artillery" && state.mode !== "endgame";
        const targetX = towardCore
          ? (unit.dark ? -0.16 : 0.16)
          : holdRidge
            ? (unit.dark ? -0.7 : 0.7)
            : unit.kind === "interceptor"
              ? (unit.dark ? -0.62 : 0.62)
              : (unit.dark ? -0.38 : 0.38);
        const targetZ = holdRidge ? 0.2 + unit.lane * 0.03 : 0.3 + unit.lane * 0.14;
        const speed = unit.kind === "interceptor" ? 0.42 : unit.kind === "gunship" ? 0.34 : unit.kind === "artillery" ? 0.12 : 0.22;
        unit.vx += (targetX - unit.x) * speed * aggression * dt;
        unit.vz += (targetZ - unit.z) * speed * 0.8 * dt;
        if (unit.kind === "interceptor") unit.vx += Math.sin(state.time * 2.6 + unit.bob) * 0.22 * dt;
        if (unit.kind === "gunship") unit.z = clamp(unit.z + Math.sin(state.time * 1.5 + unit.bob) * 0.05 * dt, 0.14, 0.9);
        unit.x = clamp(unit.x + unit.vx, -0.95, 0.95);
        unit.z = clamp(unit.z + unit.vz, 0.12, 0.94);
        unit.vx *= 0.86;
        unit.vz *= 0.86;
        avoidRocks(unit);
        unit.flash = Math.max(0, unit.flash - dt * 6);
        unit.recoil = Math.max(0, unit.recoil - dt * 5);
        const fireRate = unit.kind === "artillery" ? 0.55 : unit.kind === "interceptor" ? 1.7 : 1;
        unit.fire -= dt * aggression * fireRate * (state.mode === "barrage" && (unit.kind === "artillery" || unit.kind === "gunship") ? 1.6 : 1);
        if (enemy) unit.turret = Math.atan2(enemy.z - unit.z, enemy.x - unit.x);
        if (enemy && unit.fire <= 0) {
          unit.fire = (unit.kind === "artillery" ? rand(1.1, 1.7) : unit.kind === "tank" ? rand(0.38, 0.7) : rand(0.12, 0.3)) / aggression;
          unit.flash = 1;
          unit.recoil = unit.kind === "tank" || unit.kind === "artillery" ? 1 : 0.3;
          const from = project(unit.x, unit.z, unit.kind === "gunship" ? 28 : 8);
          const to = project(enemy.x, enemy.z, 4);
          if (unit.kind === "artillery") {
            state.shells.push({ x: from.x, y: from.y, tx: to.x, ty: to.y, t: 0, dark: unit.dark });
          } else if (unit.kind === "gunship") {
            state.missiles.push({ x: from.x, y: from.y, tx: to.x, ty: to.y, t: 0, dark: unit.dark });
          } else {
            state.tracers.push({
              x: from.x,
              y: from.y,
              tx: to.x,
              ty: to.y,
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
        if (bolt.life < 0.18) addParticle(bolt.tx, bolt.ty, bolt.dark ? "#f2f2ee" : "#E13A2A", rand(0.6, 2.2), 0.35, rand(1, 2.2));
        return bolt.life > 0;
      });
      const advanceArc = (shot, speed, arc) => {
        shot.t += dt * speed;
        if (shot.t >= 1) {
          addParticle(shot.tx, shot.ty, "#E13A2A", rand(0.8, 2.8), 0.5, rand(1.2, 2.4));
          if (state.smoke.length < 24) {
            state.smoke.push({ x: shot.tx, y: shot.ty, r: 8, life: 1.6, max: 1.6 });
          }
          return false;
        }
        return true;
      };
      state.shells = state.shells.filter((shell) => advanceArc(shell, 0.72, 70));
      state.missiles = state.missiles.filter((shell) => advanceArc(shell, 1.05, 36));
      state.smoke = state.smoke.filter((plume) => {
        plume.life -= dt;
        plume.y -= 10 * dt;
        plume.r += 8 * dt;
        return plume.life > 0;
      });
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
      state.shake = Math.max(0, state.shake - dt * 18);
      state.clouds.forEach((cloud) => {
        cloud.x += cloud.v * dt;
        if (cloud.x > 1.2) cloud.x = -0.25;
      });
    };

    const drawSky = () => {
      const { width, height } = view;
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      if (state.mode === "overhead") {
        sky.addColorStop(0, "#6d6254");
        sky.addColorStop(1, "#3f3a32");
      } else {
        sky.addColorStop(0, "#2a3140");
        sky.addColorStop(0.28, "#6a5a52");
        sky.addColorStop(0.46, "#c48a62");
        sky.addColorStop(1, "#3a332c");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      if (state.mode !== "overhead") {
        ctx.fillStyle = "rgba(255, 214, 170, 0.18)";
        ctx.beginPath();
        ctx.arc(width * 0.72, height * 0.16, Math.max(18, width * 0.06), 0, Math.PI * 2);
        ctx.fill();
        state.clouds.forEach((cloud) => {
          ctx.fillStyle = "rgba(230, 226, 220, 0.22)";
          ctx.beginPath();
          ctx.ellipse(cloud.x * width, cloud.y * height, cloud.w * width, height * 0.035, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = "#3a342e";
        ctx.beginPath();
        ctx.moveTo(0, height * 0.34);
        ctx.lineTo(width * 0.12, height * 0.22);
        ctx.lineTo(width * 0.24, height * 0.3);
        ctx.lineTo(width * 0.38, height * 0.18);
        ctx.lineTo(width * 0.52, height * 0.29);
        ctx.lineTo(width * 0.68, height * 0.2);
        ctx.lineTo(width * 0.84, height * 0.28);
        ctx.lineTo(width, height * 0.21);
        ctx.lineTo(width, height * 0.4);
        ctx.lineTo(0, height * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#4a433a";
        ctx.beginPath();
        ctx.moveTo(0, height * 0.4);
        ctx.lineTo(width * 0.18, height * 0.3);
        ctx.lineTo(width * 0.34, height * 0.38);
        ctx.lineTo(width * 0.5, height * 0.28);
        ctx.lineTo(width * 0.7, height * 0.37);
        ctx.lineTo(width, height * 0.31);
        ctx.lineTo(width, height * 0.46);
        ctx.lineTo(0, height * 0.46);
        ctx.closePath();
        ctx.fill();
      }
    };

    const drawTerrain = () => {
      const { width, height } = view;
      if (state.mode === "overhead") {
        ctx.fillStyle = "#5a5146";
        ctx.fillRect(0, 0, width, height);
        for (let i = 0; i < 8; i += 1) {
          ctx.strokeStyle = `rgba(225, 214, 190, ${0.12 + i * 0.02})`;
          ctx.beginPath();
          ctx.ellipse(width * 0.5, height * 0.54, width * (0.12 + i * 0.05), height * (0.08 + i * 0.04), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        const ground = ctx.createLinearGradient(0, height * 0.34, 0, height);
        ground.addColorStop(0, "#6a5c4c");
        ground.addColorStop(0.45, "#4d4338");
        ground.addColorStop(1, "#2f2a24");
        ctx.fillStyle = ground;
        ctx.beginPath();
        ctx.moveTo(0, height * 0.4);
        ctx.quadraticCurveTo(width * 0.5, height * 0.34, width, height * 0.4);
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fill();
        for (let i = 1; i <= 7; i += 1) {
          const z = 0.14 + i * 0.11;
          const left = project(-0.96, z);
          const right = project(0.96, z);
          ctx.strokeStyle = `rgba(232, 220, 196, ${0.08 + i * 0.015})`;
          ctx.beginPath();
          ctx.moveTo(left.x, left.y);
          ctx.quadraticCurveTo(width * 0.5, left.y + 8, right.x, right.y);
          ctx.stroke();
        }
      }

      state.beacons.forEach((beacon) => {
        const p = project(beacon.x, beacon.z);
        ctx.strokeStyle = "rgba(225,58,42,0.85)";
        ctx.shadowColor = "rgba(225,58,42,0.8)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y - (state.mode === "overhead" ? 18 : 28 * p.s));
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#E13A2A";
        ctx.beginPath();
        ctx.arc(p.x, p.y - (state.mode === "overhead" ? 18 : 28 * p.s), 2.4, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const drawRock = (rock) => {
      const p = project(rock.x, rock.z);
      const s = (view.width < 520 ? 16 : 24) * p.s * rock.s;
      ctx.fillStyle = "#3a342c";
      ctx.beginPath();
      ctx.moveTo(p.x - s, p.y);
      ctx.lineTo(p.x - s * 0.4, p.y - s * 0.9);
      ctx.lineTo(p.x + s * 0.2, p.y - s * 1.15);
      ctx.lineTo(p.x + s * 0.9, p.y - s * 0.4);
      ctx.lineTo(p.x + s * 0.7, p.y + s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#5a5146";
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.4, p.y - s * 0.9);
      ctx.lineTo(p.x + s * 0.2, p.y - s * 1.15);
      ctx.lineTo(p.x + s * 0.15, p.y - s * 0.45);
      ctx.closePath();
      ctx.fill();
    };

    const faction = (unit) => ({
      body: unit.dark ? "#2a2c31" : "#ecece8",
      plate: unit.dark ? "#3d4048" : "#f7f7f3",
      trim: unit.dark ? "#8d9096" : "#bdbdb8",
      sensor: unit.dark ? "#E13A2A" : "#1b1d21",
    });

    const drawTank = (unit) => {
      const p = project(unit.x, unit.z);
      const s = (view.width < 520 ? 18 : 26) * p.s;
      const colors = faction(unit);
      const facing = unit.dark ? 1 : -1;
      ctx.fillStyle = unit.dark ? "#1a1c20" : "#c8c8c2";
      ctx.fillRect(p.x - s * 0.95, p.y - s * 0.08, s * 1.9, s * 0.28);
      ctx.fillStyle = colors.trim;
      for (let i = 0; i < 5; i += 1) ctx.fillRect(p.x - s * 0.88 + i * s * 0.36, p.y - s * 0.02, s * 0.16, s * 0.16);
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
      ctx.fillStyle = colors.plate;
      ctx.fillRect(p.x - s * 0.22, p.y - s * 0.82, s * 0.48, s * 0.28);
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
        ctx.fillStyle = "rgba(180,160,130,0.22)";
        ctx.beginPath();
        ctx.ellipse(p.x - facing * s * 0.9, p.y + s * 0.12, Math.max(2, s * 0.22), Math.max(1, s * 0.08), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawArtillery = (unit) => {
      const p = project(unit.x, unit.z);
      const s = (view.width < 520 ? 18 : 26) * p.s;
      const colors = faction(unit);
      const facing = unit.dark ? 1 : -1;
      ctx.fillStyle = unit.dark ? "#1a1c20" : "#c8c8c2";
      ctx.fillRect(p.x - s * 0.9, p.y - s * 0.04, s * 1.8, s * 0.24);
      ctx.fillStyle = colors.body;
      ctx.fillRect(p.x - s * 0.7, p.y - s * 0.42, s * 1.35, s * 0.38);
      ctx.fillStyle = colors.plate;
      ctx.fillRect(p.x - s * 0.18, p.y - s * 0.62, s * 0.4, s * 0.22);
      const barrel = s * (1.35 - unit.recoil * 0.18);
      ctx.strokeStyle = unit.dark ? "#d0d0cc" : "#2a2c31";
      ctx.lineWidth = Math.max(2.2, 3 * p.s);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s * 0.5);
      ctx.lineTo(p.x + facing * barrel * 0.35, p.y - s * 1.15);
      ctx.stroke();
      if (unit.flash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(255, 180, 90, ${unit.flash})`;
        ctx.beginPath();
        ctx.arc(p.x + facing * barrel * 0.35, p.y - s * 1.15, Math.max(2.5, 5 * p.s), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawInterceptor = (unit) => {
      const p = project(unit.x, unit.z);
      const s = (view.width < 520 ? 15 : 20) * p.s;
      const colors = faction(unit);
      const dir = unit.dark ? 1 : -1;
      ctx.fillStyle = colors.body;
      ctx.beginPath();
      ctx.moveTo(p.x - dir * s * 0.85, p.y - s * 0.02);
      ctx.lineTo(p.x - dir * s * 0.25, p.y - s * 0.28);
      ctx.lineTo(p.x + dir * s * 1.05, p.y - s * 0.08);
      ctx.lineTo(p.x + dir * s * 0.7, p.y + s * 0.12);
      ctx.lineTo(p.x - dir * s * 0.7, p.y + s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors.sensor;
      ctx.fillRect(p.x + dir * s * 0.18, p.y - s * 0.18, s * 0.28, Math.max(1.2, s * 0.05));
      if (unit.flash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = `rgba(255, 230, 180, ${unit.flash})`;
        ctx.beginPath();
        ctx.moveTo(p.x + dir * s * 0.7, p.y - s * 0.1);
        ctx.lineTo(p.x + dir * s * 1.25, p.y - s * 0.12);
        ctx.stroke();
        ctx.restore();
      }
    };

    const drawGunship = (unit) => {
      const ground = project(unit.x, unit.z);
      const s = (view.width < 520 ? 16 : 22) * ground.s;
      const colors = faction(unit);
      const hover = (view.width < 520 ? 34 : 52) * ground.s;
      const dir = unit.dark ? 1 : -1;
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(ground.x, ground.y + 5, Math.max(6, s * 0.85), Math.max(2.4, s * 0.24), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(ground.x, ground.y - hover);
      ctx.rotate(Math.sin(state.time * 2.2 + unit.bob) * 0.18 * dir);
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
      ctx.restore();
    };

    const drawUnit = (unit) => {
      if (unit.kind === "artillery") drawArtillery(unit);
      else if (unit.kind === "interceptor") drawInterceptor(unit);
      else if (unit.kind === "gunship") drawGunship(unit);
      else drawTank(unit);
    };

    const drawArc = (shot, arc, color) => {
      const point = (t) => ({
        x: shot.x + (shot.tx - shot.x) * t,
        y: shot.y + (shot.ty - shot.y) * t - Math.sin(t * Math.PI) * arc,
      });
      const head = point(shot.t);
      const tail = point(Math.max(0, shot.t - 0.16));
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      ctx.lineTo(head.x, head.y);
      ctx.stroke();
      ctx.fillStyle = "#ffd2a8";
      ctx.fillRect(head.x - 1.8, head.y - 1.8, 3.6, 3.6);
    };

    const drawFx = () => {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      state.tracers.forEach((bolt) => {
        ctx.strokeStyle = bolt.dark ? "rgba(255,236,210,0.95)" : "rgba(225,58,42,0.95)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bolt.x, bolt.y);
        ctx.lineTo(bolt.x + (bolt.tx - bolt.x) * 0.42, bolt.y + (bolt.ty - bolt.y) * 0.42);
        ctx.stroke();
      });
      state.shells.forEach((shell) => drawArc(shell, view.height * 0.22, "rgba(255, 176, 92, 0.9)"));
      state.missiles.forEach((shell) => drawArc(shell, view.height * 0.1, "rgba(225,90,50,0.9)"));
      ctx.restore();
      state.smoke.forEach((plume) => {
        ctx.fillStyle = `rgba(70,64,58,${(plume.life / plume.max) * 0.28})`;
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
      if (state.pulse > 0 || state.mode === "endgame") {
        const beamX = view.width * 0.5;
        const intensity = state.pulse > 0 ? state.pulse : 0.35 + state.core * 0.4;
        const beam = ctx.createLinearGradient(beamX, 0, beamX, view.height);
        beam.addColorStop(0, `rgba(225,58,42,${0.15 + intensity * 0.55})`);
        beam.addColorStop(1, "rgba(225,58,42,0)");
        ctx.fillStyle = beam;
        ctx.fillRect(beamX - 5, 0, 10, view.height * 0.72);
        ctx.fillStyle = `rgba(225,58,42,${intensity * 0.12})`;
        ctx.fillRect(0, 0, view.width, view.height);
      }
    };

    const render = () => {
      ctx.save();
      if (state.shake > 0 && !reduceMotion) {
        ctx.translate(rand(-state.shake, state.shake) * 0.35, rand(-state.shake, state.shake) * 0.25);
      }
      drawSky();
      drawTerrain();
      const groundUnits = state.units.filter((unit) => unit.kind !== "gunship");
      const airUnits = state.units.filter((unit) => unit.kind === "gunship");
      const drawables = [
        ...state.rocks.map((rock) => ({ z: rock.z, draw: () => drawRock(rock) })),
        ...groundUnits.map((unit) => ({ z: unit.z, draw: () => drawUnit(unit) })),
      ].sort((a, b) => a.z - b.z);
      drawables.forEach((item) => item.draw());
      airUnits.sort((a, b) => a.z - b.z).forEach((unit) => drawGunship(unit));
      drawFx();
      ctx.restore();
    };

    const seedClash = () => {
      spawnWorld();
      for (let i = 0; i < 18; i += 1) updateUnits(0.08);
      for (let i = 0; i < 12; i += 1) updateFx(0.05);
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

    if (pulseBtn) {
      pulseBtn.addEventListener("click", () => {
        triggerStrike();
        render();
      });
    }

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        state.paused = !state.paused;
        pauseBtn.setAttribute("aria-pressed", String(state.paused));
        pauseBtn.textContent = state.paused ? "Resume" : "Pause";
      });
    }

    canvas.addEventListener("pointerdown", (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * view.width;
      const y = ((event.clientY - rect.top) / rect.height) * view.height;
      addShock(x, y, 1.3);
      state.shake = 7;
      state.shells.push({ x: view.width * 0.5, y: view.height * 0.2, tx: x, ty: y, t: 0, dark: true });
      for (let i = 0; i < 16; i += 1) addParticle(x, y, "#E13A2A", rand(0.8, 3), 0.6, rand(1, 2.4));
      render();
    });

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
      lightboxImage.alt = card.dataset.alt || "Conceptual outdoor artwork";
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

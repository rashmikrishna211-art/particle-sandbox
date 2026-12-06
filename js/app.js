(() => {
  const canvas = document.getElementById("stage");
  const world = new PhysicsWorld(window.innerWidth, window.innerHeight);
  const renderer = new CanvasRenderer(canvas);

  let tool = "orb";
  let pointerDown = false;
  let lastTime = performance.now();
  let frameCount = 0;
  let fpsTimer = 0;

  const countEl = document.getElementById("countVal");
  const wellEl = document.getElementById("wellVal");
  const fpsEl = document.getElementById("fpsVal");
  const gravSlider = document.getElementById("gravitySlider");
  const gravVal = document.getElementById("gravityVal");
  const windBtn = document.getElementById("windBtn");
  const toastEl = document.getElementById("toast");
  const presetSelect = document.getElementById("presetSelect");

  const notify = msg => { toastEl.textContent = msg; };

  const syncSize = () => {
    world.resize(window.innerWidth, window.innerHeight);
    renderer.resize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener("resize", syncSize);
  syncSize();

  document.querySelectorAll("#toolGroup .pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#toolGroup .pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      tool = btn.dataset.tool;
      notify("Tool selected: " + btn.textContent);
    });
  });

  gravSlider.addEventListener("input", () => {
    world.gravity = parseFloat(gravSlider.value);
    gravVal.textContent = world.gravity.toFixed(2);
  });

  windBtn.addEventListener("click", () => {
    world.windOn = !world.windOn;
    windBtn.textContent = world.windOn ? "Wind: On" : "Wind: Off";
    windBtn.classList.toggle("active", world.windOn);
  });

  document.getElementById("clearBtn").addEventListener("click", () => {
    world.clear();
    notify("Canvas cleared.");
  });

  const applyAtPointer = (e, initialClick = false) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (tool === "orb" || tool === "sand") {
      world.spawnParticle(x, y, tool);
    } else if (tool === "well" && initialClick) {
      world.addAttractor(x, y, 1.4);
      notify("Gravity well placed.");
    } else if (tool === "repulsor" && initialClick) {
      world.addAttractor(x, y, -1.4);
      notify("Repulsor placed.");
    } else if (tool === "explode" && initialClick) {
      world.explode(x, y);
      notify("Explosion triggered.");
    }
  };

  canvas.addEventListener("pointerdown", e => {
    pointerDown = true;
    applyAtPointer(e, true);
  });
  canvas.addEventListener("pointermove", e => {
    if (pointerDown && (tool === "orb" || tool === "sand")) {
      applyAtPointer(e, false);
    }
  });
  window.addEventListener("pointerup", () => { pointerDown = false; });

  async function refreshPresets() {
    try {
      const res = await fetch("api/get_presets.php");
      const data = await res.json();
      presetSelect.innerHTML = '<option value="">Saved presets</option>';
      for (const item of (data.presets || [])) {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = `${item.name} (${item.peak_particles}p)`;
        opt.dataset.snapshot = item.snapshot_json;
        opt.dataset.gravity = item.gravity;
        opt.dataset.wind = item.wind_on;
        presetSelect.appendChild(opt);
      }
    } catch (_) {
      notify("Could not load presets from API.");
    }
  }

  document.getElementById("saveBtn").addEventListener("click", async () => {
    const name = document.getElementById("presetName").value.trim() || "Lab Scene";
    const snap = world.toSnapshot();
    const res = await fetch("api/save_preset.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        gravity: world.gravity,
        wind_on: world.windOn ? 1 : 0,
        peak_particles: world.peakParticles,
        snapshot_json: JSON.stringify(snap)
      })
    });
    if (res.ok) {
      document.getElementById("presetName").value = "";
      await refreshPresets();
      notify(`Saved "${name}" to database.`);
    }
  });

  document.getElementById("loadBtn").addEventListener("click", () => {
    const opt = presetSelect.selectedOptions[0];
    if (!opt || !opt.dataset.snapshot) return;
    world.fromSnapshot(JSON.parse(opt.dataset.snapshot));
    gravSlider.value = world.gravity;
    gravVal.textContent = world.gravity.toFixed(2);
    windBtn.textContent = world.windOn ? "Wind: On" : "Wind: Off";
    windBtn.classList.toggle("active", world.windOn);
    notify(`Loaded "${opt.textContent}".`);
  });

  document.getElementById("deleteBtn").addEventListener("click", async () => {
    const id = presetSelect.value;
    if (!id) return;
    await fetch("api/delete_preset.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: Number(id) })
    });
    await refreshPresets();
    notify("Preset deleted.");
  });

  function loop(now) {
    const dt = now - lastTime;
    lastTime = now;
    world.step(dt);
    renderer.render(world);

    countEl.textContent = world.particles.length;
    wellEl.textContent = world.attractors.length;
    frameCount++;
    fpsTimer += dt;
    if (fpsTimer >= 500) {
      fpsEl.textContent = Math.round((frameCount * 1000) / fpsTimer);
      frameCount = 0;
      fpsTimer = 0;
    }
    requestAnimationFrame(loop);
  }

  refreshPresets();
  requestAnimationFrame(loop);
})();
class PhysicsWorld {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.gravity = 0.18;
    this.windOn = false;
    this.particles = [];
    this.attractors = []; // { x, y, strength } where + is well, - is repulsor
    this.peakParticles = 0;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  clear() {
    this.particles = [];
    this.attractors = [];
  }

  spawnParticle(x, y, kind = "orb", vx = null, vy = null) {
    if (this.particles.length > 900) {
      this.particles.shift();
    }
    const palette = kind === "sand"
      ? ["#e09f3e", "#d4a373", "#c97a4b"]
      : ["#f4efe6", "#d95d39", "#e09f3e"];
    this.particles.push({
      x,
      y,
      vx: vx !== null ? vx : (Math.random() - 0.5) * 3,
      vy: vy !== null ? vy : (Math.random() - 0.5) * 3,
      r: kind === "sand" ? 3 : 5.5,
      mass: kind === "sand" ? 0.8 : 1.4,
      kind,
      color: palette[Math.floor(Math.random() * palette.length)],
      trail: []
    });
    if (this.particles.length > this.peakParticles) {
      this.peakParticles = this.particles.length;
    }
  }

  addAttractor(x, y, strength) {
    if (this.attractors.length >= 12) this.attractors.shift();
    this.attractors.push({ x, y, strength });
  }

  explode(x, y) {
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.2;
      const speed = 3 + Math.random() * 6;
      this.spawnParticle(x, y, "orb", Math.cos(angle) * speed, Math.sin(angle) * speed);
    }
    for (const p of this.particles) {
      const dx = p.x - x;
      const dy = p.y - y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 220) {
        const push = (1 - dist / 220) * 9;
        p.vx += (dx / dist) * push;
        p.vy += (dy / dist) * push;
      }
    }
  }

  step(dt) {
    const scale = Math.min(dt / 16.67, 2);
    const windX = this.windOn ? 0.14 : 0;

    for (const p of this.particles) {
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 7) p.trail.shift();

      p.vx += windX * scale;
      p.vy += this.gravity * p.mass * scale;

      for (const a of this.attractors) {
        const dx = a.x - p.x;
        const dy = a.y - p.y;
        const dSq = Math.max(dx * dx + dy * dy, 900);
        const dist = Math.sqrt(dSq);
        if (dist < 420) {
          const force = (a.strength * 140) / dSq;
          p.vx += (dx / dist) * force * scale;
          p.vy += (dy / dist) * force * scale;
        }
      }

      const damping = p.kind === "sand" ? 0.985 : 0.994;
      p.vx *= damping;
      p.vy *= damping;

      p.x += p.vx * scale;
      p.y += p.vy * scale;

      if (p.x - p.r < 0) { p.x = p.r; p.vx *= -0.75; }
      if (p.x + p.r > this.width) { p.x = this.width - p.r; p.vx *= -0.75; }
      if (p.y - p.r < 0) { p.y = p.r; p.vy *= -0.75; }
      if (p.y + p.r > this.height) {
        p.y = this.height - p.r;
        p.vy *= p.kind === "sand" ? -0.25 : -0.72;
        p.vx *= p.kind === "sand" ? 0.85 : 0.96;
      }
    }

    // Light pairwise separation for nearby particles
    const len = this.particles.length;
    for (let i = 0; i < len; i++) {
      const a = this.particles[i];
      for (let j = i + 1; j < Math.min(i + 24, len); j++) {
        const b = this.particles[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.r + b.r;
        const dSq = dx * dx + dy * dy;
        if (dSq > 0 && dSq < minDist * minDist) {
          const dist = Math.sqrt(dSq);
          const overlap = (minDist - dist) * 0.35;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
        }
      }
    }
  }

  toSnapshot() {
    return {
      gravity: this.gravity,
      windOn: this.windOn,
      attractors: this.attractors,
      particles: this.particles.slice(0, 350).map(p => ({
        x: Math.round(p.x),
        y: Math.round(p.y),
        vx: Number(p.vx.toFixed(2)),
        vy: Number(p.vy.toFixed(2)),
        kind: p.kind,
        color: p.color
      }))
    };
  }

  fromSnapshot(snap) {
    this.clear();
    if (typeof snap.gravity === "number") this.gravity = snap.gravity;
    this.windOn = Boolean(snap.windOn);
    for (const a of (snap.attractors || [])) {
      this.addAttractor(a.x, a.y, a.strength);
    }
    for (const p of (snap.particles || [])) {
      this.spawnParticle(p.x, p.y, p.kind || "orb", p.vx || 0, p.vy || 0);
      this.particles[this.particles.length - 1].color = p.color || "#f4efe6";
    }
  }
}
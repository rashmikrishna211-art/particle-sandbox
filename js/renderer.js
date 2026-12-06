class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  resize(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
  }

  render(world) {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(20, 19, 18, 0.28)";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (const a of world.attractors) {
      const isWell = a.strength > 0;
      ctx.save();
      ctx.beginPath();
      ctx.arc(a.x, a.y, 16, 0, Math.PI * 2);
      ctx.strokeStyle = isWell ? "#e09f3e" : "#d95d39";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(a.x, a.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = isWell ? "#e09f3e" : "#d95d39";
      ctx.fill();
      ctx.restore();
    }

    for (const p of world.particles) {
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let i = 1; i < p.trail.length; i++) {
          ctx.lineTo(p.trail[i].x, p.trail[i].y);
        }
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = Math.max(1.5, p.r * 0.7);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
  }
}
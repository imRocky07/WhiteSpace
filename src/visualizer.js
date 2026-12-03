/* ==========================================================================
   WhiteSpace — Theme-Aware Dynamic Canvas Visualizer
   - Clean Dark (Night): Darkish Sky, Twinkling Stars & Drifting Light Clouds
   - Midnight Aurora: Silky Smooth Polar Aurora Australis (Top Sky Light Curtains)
   - Emerald Zen: Drifting Zen Leaves
   - Minimal Light: Warm Sunshine & Drifting Bluish Clouds
   ========================================================================== */

export class AmbientVisualizer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.width = 0;
    this.height = 0;
    this.step = 0;
    this.animId = null;
    this.isTimerRunning = false;
    this.hasActiveAudio = false;

    // Initialize theme-specific particles
    this.initLeaves();
    this.initNightSky();
    this.initLightSky();

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.start();
  }

  resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
    this.initLeaves();
    this.initNightSky();
    this.initLightSky();
  }

  setTimerState(isRunning) {
    this.isTimerRunning = isRunning;
  }

  setAudioState(hasAudio) {
    this.hasActiveAudio = hasAudio;
  }

  // --- Zen Leaf Particles Initialization ---
  initLeaves() {
    const leafCount = 32;
    this.leaves = [];
    for (let i = 0; i < leafCount; i++) {
      this.leaves.push({
        x: Math.random() * (this.width || 1200),
        y: Math.random() * (this.height || 800),
        size: 10 + Math.random() * 14,
        speedY: 0.4 + Math.random() * 0.8,
        speedX: -0.3 + Math.random() * 0.6,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (-0.02 + Math.random() * 0.04),
        opacity: 0.35 + Math.random() * 0.5,
        swingOffset: Math.random() * Math.PI * 2,
        color: Math.random() > 0.4 ? 'rgba(16, 185, 129, ' : 'rgba(5, 150, 105, '
      });
    }
  }

  // --- Draw Single Zen Leaf ---
  drawLeaf(leaf) {
    this.ctx.save();
    this.ctx.translate(leaf.x, leaf.y);
    this.ctx.rotate(leaf.rotation);
    this.ctx.fillStyle = `${leaf.color}${leaf.opacity})`;

    const s = leaf.size;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -s);
    this.ctx.bezierCurveTo(s * 0.6, -s * 0.4, s * 0.6, s * 0.4, 0, s);
    this.ctx.bezierCurveTo(-s * 0.6, s * 0.4, -s * 0.6, -s * 0.4, 0, -s);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -s * 0.8);
    this.ctx.lineTo(0, s * 0.8);
    this.ctx.stroke();

    this.ctx.restore();
  }

  // --- Render Drifting Zen Leaves (Emerald Zen Theme) ---
  renderLeaves(ampMultiplier, speedMultiplier) {
    this.leaves.forEach(leaf => {
      leaf.y += leaf.speedY * speedMultiplier;
      leaf.x += leaf.speedX + Math.sin(this.step * 0.8 + leaf.swingOffset) * 0.6;
      leaf.rotation += leaf.rotSpeed * speedMultiplier;

      if (leaf.y > this.height + 20) {
        leaf.y = -20;
        leaf.x = Math.random() * this.width;
      }
      if (leaf.x < -20) leaf.x = this.width + 20;
      if (leaf.x > this.width + 20) leaf.x = -20;

      this.drawLeaf(leaf);
    });
  }

  // --- Render Silky Smooth Polar Aurora Curtains (Midnight Aurora Theme) ---
  renderRealisticAurora(ampMultiplier, speedMultiplier) {
    const isZen = document.body.classList.contains('zen-mode');
    this.ctx.save();

    // Use screen blending for soft atmospheric glow without harsh lines
    this.ctx.globalCompositeOperation = 'screen';

    // 3 Soft, silky continuous curtains floating gracefully at top of screen
    const curtains = [
      {
        yBase: this.height * 0.08,
        amplitude: 35 * ampMultiplier,
        freq: 0.002,
        speed: 0.6 * speedMultiplier,
        colors: ['rgba(6, 182, 212, ', 'rgba(16, 185, 129, '] // Cyan -> Emerald
      },
      {
        yBase: this.height * 0.12,
        amplitude: 45 * ampMultiplier,
        freq: 0.0016,
        speed: 0.45 * speedMultiplier,
        colors: ['rgba(16, 185, 129, ', 'rgba(234, 179, 8, '] // Emerald -> Gold
      },
      {
        yBase: this.height * 0.16,
        amplitude: 40 * ampMultiplier,
        freq: 0.0024,
        speed: 0.7 * speedMultiplier,
        colors: ['rgba(236, 72, 153, ', 'rgba(168, 85, 247, '] // Magenta -> Violet
      }
    ];

    const opacityTop = isZen ? 0.28 : 0.2;
    const maxReachY = this.height * 0.32; // Fades out completely before reaching timer!

    curtains.forEach((c, idx) => {
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);

      // Draw continuous smooth top curve across screen
      for (let x = 0; x <= this.width; x += 6) {
        const wave1 = Math.sin(x * c.freq + this.step * c.speed + idx * 1.2);
        const wave2 = Math.cos(x * c.freq * 1.8 - this.step * c.speed * 0.8);
        const y = c.yBase + (wave1 + wave2) * c.amplitude;
        this.ctx.lineTo(x, Math.max(0, y));
      }

      this.ctx.lineTo(this.width, 0);
      this.ctx.closePath();

      // Soft vertical gradient from top edge down to maxReachY
      const grad = this.ctx.createLinearGradient(0, 0, 0, maxReachY);
      grad.addColorStop(0, `${c.colors[0]}${opacityTop})`);
      grad.addColorStop(0.5, `${c.colors[1]}${opacityTop * 0.6})`);
      grad.addColorStop(1, 'rgba(6, 9, 25, 0)');

      this.ctx.fillStyle = grad;
      this.ctx.fill();
    });

    this.ctx.restore();
  }

  // --- Render Flowing Ocean Waves (Clean Dark Theme) ---
  drawWave(yOffset, frequency, amplitude, speed, color) {
    this.ctx.beginPath();
    this.ctx.moveTo(0, yOffset);

    for (let x = 0; x <= this.width; x += 4) {
      const angle = (x * frequency) + (this.step * speed);
      const y = yOffset + Math.sin(angle) * amplitude;
      this.ctx.lineTo(x, y);
    }

    this.ctx.lineTo(this.width, this.height);
    this.ctx.lineTo(0, this.height);
    this.ctx.closePath();
    this.ctx.fillStyle = color;
    this.ctx.fill();
  }

  renderWaves(ampMultiplier, speedMultiplier) {
    const grad1 = this.ctx.createLinearGradient(0, this.height * 0.7, 0, this.height);
    grad1.addColorStop(0, 'rgba(99, 102, 241, 0.08)');
    grad1.addColorStop(1, 'rgba(139, 92, 246, 0.18)');
    this.drawWave(
      this.height * 0.74,
      0.0025,
      32 * ampMultiplier,
      0.9 * speedMultiplier,
      grad1
    );

    const grad2 = this.ctx.createLinearGradient(0, this.height * 0.8, 0, this.height);
    grad2.addColorStop(0, 'rgba(139, 92, 246, 0.12)');
    grad2.addColorStop(1, 'rgba(99, 102, 241, 0.25)');
    this.drawWave(
      this.height * 0.82,
      0.004,
      22 * ampMultiplier,
      1.3 * speedMultiplier,
      grad2
    );
  }

  // --- Night Sky Initialization (Clean Dark Theme) ---
  initNightSky() {
    const w = this.width || 1200;
    const h = this.height || 800;

    // Twinkling stars
    const starCount = 135;
    const starColors = ['255, 255, 255', '219, 234, 254', '254, 243, 199'];
    this.stars = [];
    for (let i = 0; i < starCount; i++) {
      this.stars.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.9,
        radius: 0.5 + Math.random() * 1.4,
        baseAlpha: 0.25 + Math.random() * 0.65,
        twinkleSpeed: 1.2 + Math.random() * 2.8,
        twinklePhase: Math.random() * Math.PI * 2,
        color: starColors[Math.floor(Math.random() * starColors.length)],
        hasGlow: Math.random() > 0.82
      });
    }

    // Soft drifting light clouds
    const cloudCount = 8;
    this.clouds = [];
    for (let i = 0; i < cloudCount; i++) {
      const scale = 0.8 + Math.random() * 0.9;
      const puffCount = 5;
      const puffs = [];
      for (let p = 0; p < puffCount; p++) {
        puffs.push({
          dx: (p - (puffCount - 1) / 2) * (46 * scale) + (Math.random() - 0.5) * 24,
          dy: (Math.random() - 0.5) * 24 * scale - (p === 2 ? 14 * scale : 0),
          r: (55 + Math.random() * 38) * scale
        });
      }

      this.clouds.push({
        x: Math.random() * (w + 300) - 150,
        y: h * (0.1 + Math.random() * 0.65),
        scale,
        speed: 0.14 + Math.random() * 0.22,
        opacity: 0.065 + Math.random() * 0.065,
        puffs
      });
    }
  }

  drawCloud(cloud, opacityMultiplier) {
    const alpha = Math.min(0.22, cloud.opacity * opacityMultiplier);
    cloud.puffs.forEach(puff => {
      const px = cloud.x + puff.dx;
      const py = cloud.y + puff.dy;
      const grad = this.ctx.createRadialGradient(px, py, 0, px, py, puff.r);
      grad.addColorStop(0, `rgba(226, 232, 240, ${alpha})`);
      grad.addColorStop(0.5, `rgba(186, 200, 224, ${alpha * 0.45})`);
      grad.addColorStop(1, 'rgba(148, 163, 184, 0)');

      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(px, py, puff.r, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  renderNightSky(ampMultiplier, speedMultiplier) {
    const isZen = document.body.classList.contains('zen-mode');

    // 1. Darkish night sky gradient
    const skyGrad = this.ctx.createLinearGradient(0, 0, 0, this.height);
    skyGrad.addColorStop(0, '#050812');
    skyGrad.addColorStop(0.55, '#0b1324');
    skyGrad.addColorStop(1, '#151f36');
    this.ctx.fillStyle = skyGrad;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 2. Twinkling stars
    this.stars.forEach(star => {
      const twinkle = 0.55 + 0.45 * Math.sin(this.step * star.twinkleSpeed + star.twinklePhase);
      const alpha = Math.min(1, star.baseAlpha * twinkle * (isZen ? 1.15 : 1));

      if (star.hasGlow) {
        const glowRadius = star.radius * 3.8;
        const glow = this.ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowRadius);
        glow.addColorStop(0, `rgba(${star.color}, ${alpha * 0.65})`);
        glow.addColorStop(1, `rgba(${star.color}, 0)`);
        this.ctx.fillStyle = glow;
        this.ctx.beginPath();
        this.ctx.arc(star.x, star.y, glowRadius, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.fillStyle = `rgba(${star.color}, ${alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // 3. Soft drifting light clouds
    const cloudOpacityMult = (isZen ? 1.25 : 1.0) * (0.9 + (ampMultiplier - 1) * 0.25);
    this.clouds.forEach(cloud => {
      cloud.x += cloud.speed * speedMultiplier;
      const wrapMargin = 220 * cloud.scale;
      if (cloud.x > this.width + wrapMargin) {
        cloud.x = -wrapMargin;
      }
      this.drawCloud(cloud, cloudOpacityMult);
    });
  }

  // --- Light Sky Initialization (Minimal Light Theme) ---
  initLightSky() {
    const w = this.width || 1200;
    const h = this.height || 800;

    const cloudCount = 9;
    this.lightClouds = [];
    for (let i = 0; i < cloudCount; i++) {
      const scale = 0.85 + Math.random() * 0.95;
      const puffCount = 5;
      const puffs = [];
      for (let p = 0; p < puffCount; p++) {
        puffs.push({
          dx: (p - (puffCount - 1) / 2) * (48 * scale) + (Math.random() - 0.5) * 22,
          dy: (Math.random() - 0.5) * 22 * scale - (p === 2 ? 15 * scale : 0),
          r: (54 + Math.random() * 38) * scale
        });
      }

      this.lightClouds.push({
        x: Math.random() * (w + 300) - 150,
        y: h * (0.14 + Math.random() * 0.65),
        scale,
        speed: 0.16 + Math.random() * 0.24,
        opacity: 0.34 + Math.random() * 0.22,
        puffs
      });
    }
  }

  drawBluishCloud(cloud, opacityMultiplier) {
    const alpha = Math.min(0.65, cloud.opacity * opacityMultiplier);
    cloud.puffs.forEach(puff => {
      const px = cloud.x + puff.dx;
      const py = cloud.y + puff.dy;
      const grad = this.ctx.createRadialGradient(px, py, 0, px, py, puff.r);
      grad.addColorStop(0, `rgba(147, 197, 253, ${alpha})`);
      grad.addColorStop(0.5, `rgba(186, 220, 255, ${alpha * 0.65})`);
      grad.addColorStop(1, 'rgba(219, 234, 254, 0)');

      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(px, py, puff.r, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  renderLightSky(ampMultiplier, speedMultiplier) {
    const isZen = document.body.classList.contains('zen-mode');

    // 1. Soft sunny sky gradient
    const skyGrad = this.ctx.createLinearGradient(0, 0, 0, this.height);
    skyGrad.addColorStop(0, '#bfdbfe');
    skyGrad.addColorStop(0.55, '#dbeafe');
    skyGrad.addColorStop(1, '#eff6ff');
    this.ctx.fillStyle = skyGrad;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 2. Sunshine (warm glow, gentle rays, and soft sun disc)
    const sunX = this.width * 0.84;
    const sunY = this.height * 0.16;
    const pulse = 1 + 0.05 * Math.sin(this.step * 1.4) * ampMultiplier;

    // Subtle rotating sunbeams
    this.ctx.save();
    this.ctx.translate(sunX, sunY);
    this.ctx.rotate(this.step * 0.08 * speedMultiplier);
    const rayCount = 10;
    const rayLen = Math.max(this.width, this.height) * 0.55;
    for (let i = 0; i < rayCount; i++) {
      const angle = (i / rayCount) * Math.PI * 2;
      const rayGrad = this.ctx.createLinearGradient(0, 0, Math.cos(angle) * rayLen, Math.sin(angle) * rayLen);
      rayGrad.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
      rayGrad.addColorStop(0.6, 'rgba(253, 224, 71, 0.06)');
      rayGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');

      this.ctx.fillStyle = rayGrad;
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.arc(0, 0, rayLen, angle - 0.09, angle + 0.09);
      this.ctx.closePath();
      this.ctx.fill();
    }
    this.ctx.restore();

    // Warm outer sunshine halo
    const haloRadius = Math.min(this.width, this.height) * 0.42 * pulse;
    const haloGrad = this.ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, haloRadius);
    haloGrad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
    haloGrad.addColorStop(0.35, 'rgba(253, 224, 71, 0.28)');
    haloGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    this.ctx.fillStyle = haloGrad;
    this.ctx.beginPath();
    this.ctx.arc(sunX, sunY, haloRadius, 0, Math.PI * 2);
    this.ctx.fill();

    // Sun core
    const sunRadius = 46 * pulse;
    const sunGrad = this.ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunRadius);
    sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.98)');
    sunGrad.addColorStop(0.65, 'rgba(253, 224, 71, 0.9)');
    sunGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    this.ctx.fillStyle = sunGrad;
    this.ctx.beginPath();
    this.ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    this.ctx.fill();

    // 3. Drifting bluish clouds
    const cloudOpacityMult = isZen ? 1.15 : 1.0;
    this.lightClouds.forEach(cloud => {
      cloud.x += cloud.speed * speedMultiplier;
      const wrapMargin = 220 * cloud.scale;
      if (cloud.x > this.width + wrapMargin) {
        cloud.x = -wrapMargin;
      }
      this.drawBluishCloud(cloud, cloudOpacityMult);
    });
  }

  // --- Main Animation Loop ---
  start() {
    const render = () => {
      this.step += 0.008;
      this.ctx.clearRect(0, 0, this.width, this.height);

      const theme = document.documentElement.getAttribute('data-theme') || 'dark';
      const isZen = document.body.classList.contains('zen-mode');
      const speedMultiplier = this.isTimerRunning ? 1.3 : 0.8;
      const ampMultiplier = (this.hasActiveAudio ? 1.4 : 1.0) * (isZen ? 1.5 : 1.0);

      if (theme === 'forest') {
        // Emerald Zen Theme -> Drifting Zen Leaves
        this.renderLeaves(ampMultiplier, speedMultiplier);
      } else if (theme === 'aurora') {
        // Midnight Aurora Theme -> Silky Smooth Polar Aurora Curtains
        this.renderRealisticAurora(ampMultiplier, speedMultiplier);
      } else if (theme === 'dark') {
        // Clean Dark (Night Mode) -> Darkish Sky, Stars & Light Clouds
        this.renderNightSky(ampMultiplier, speedMultiplier);
      } else {
        // Minimal Light Theme -> Sunshine & Bluish Clouds
        this.renderLightSky(ampMultiplier, speedMultiplier);
      }

      this.animId = requestAnimationFrame(render);
    };

    render();
  }

  stop() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}

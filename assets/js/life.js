/* ==========================================================================
   Conway's Game of Life — Interactive Background Engine (B3/S23)
   - Toroidal boundary conditions
   - Mouse movement spawns living organic micro-seeds & velocity-oriented gliders
   - Glitter sparkles, subtle halo ripples & propagating glow for spawned gliders
   - Spontaneous nucleation keeps the cellular automaton gently alive over time
   - Smooth phosphor energy decay + age-based color blending for Dark & Light themes
   ========================================================================== */

(function () {
  'use strict';

  const CELL_SIZE = 15; // CSS pixels per cell
  const STEP_INTERVAL_MS = 135; // ~7.4 generations/sec — calm, contemplative rhythm
  const SPONTANEOUS_CHANCE = 0.08; // Chance per generation to spawn a fresh motif
  const MIN_DENSITY = 0.016; // Auto-nucleate if population drops below 1.6%
  const MAX_DENSITY = 0.16; // Pause spontaneous spawning above 16% density

  const GLIDER_NAMES = ['gliderSE', 'gliderSW', 'gliderNE', 'gliderNW'];

  // Authentic Conway's Game of Life motifs (relative [dx, dy] pairs)
  const MOTIFS = {
    gliderSE: [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]],
    gliderSW: [[1, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    gliderNE: [[0, 0], [1, 0], [2, 0], [2, 1], [1, 2]],
    gliderNW: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 2]],
    rPentomino: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
    lwss: [
      [1, 0], [4, 0],
      [0, 1],
      [0, 2], [4, 2],
      [0, 3], [1, 3], [2, 3], [3, 3],
    ],
    acorn: [[1, 0], [3, 1], [0, 2], [1, 2], [4, 2], [5, 2], [6, 2]],
    beacon: [[0, 0], [1, 0], [0, 1], [3, 2], [2, 3], [3, 3]],
    toad: [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1]],
    blinker: [[0, 0], [1, 0], [2, 0]],
    diehard: [[6, 0], [0, 1], [1, 1], [1, 2], [5, 2], [6, 2], [7, 2]],
  };

  const SPONTANEOUS_POOL = [
    'gliderSE',
    'gliderSW',
    'gliderNE',
    'gliderNW',
    'rPentomino',
    'lwss',
    'beacon',
    'toad',
    'acorn',
  ];

  // Theme-tuned RGBA bases (warm newborn spark -> serene alpine teal mature cell)
  const PALETTES = {
    dark: {
      warm: [229, 184, 126],   // Golden-hour amber for newborn cells
      cool: [116, 212, 200],   // Alpine teal for active & mature cells
      trail: [90, 162, 168],   // Soft decay phosphor trail
      sparkGold: [248, 214, 152],
      sparkTeal: [152, 240, 228],
      sparkWhite: [255, 248, 235],
      maxAlpha: 0.30,
      stillAlpha: 0.14,
      trailAlpha: 0.15,
      glitterAlpha: 0.88,
      rippleAlpha: 0.42,
      glowAlpha: 0.28,
      gridDot: 'rgba(255, 255, 255, 0.022)',
    },
    light: {
      warm: [164, 98, 22],     // Warm ochre-bronze for newborn cells
      cool: [15, 118, 110],    // Deep alpine teal for active cells
      trail: [48, 122, 118],   // Subtle ink decay
      sparkGold: [194, 118, 18],
      sparkTeal: [13, 148, 136],
      sparkWhite: [217, 150, 48],
      maxAlpha: 0.22,
      stillAlpha: 0.10,
      trailAlpha: 0.11,
      glitterAlpha: 0.72,
      rippleAlpha: 0.32,
      glowAlpha: 0.22,
      gridDot: 'rgba(20, 24, 31, 0.028)',
    },
  };

  class LifeEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.cols = 0;
      this.rows = 0;
      this.grid = new Uint8Array(0);
      this.nextGrid = new Uint8Array(0);
      this.age = new Uint16Array(0);
      this.energy = new Float32Array(0);
      this.spawnGlow = new Float32Array(0);
      this.nextSpawnGlow = new Float32Array(0);
      this.liveCount = 0;
      this.generation = 0;

      // Glitter sparkles & soft spawn halo ripples
      this.sparks = [];
      this.ripples = [];

      this.paused = false;
      this.visibilityMode = 0; // 0: normal, 1: dimmed, 2: hidden
      this.lastStepTime = 0;
      this.lastFrameTime = performance.now();
      this.rafId = null;
      this.genCallback = null;

      // Pointer tracking for velocity-aware spawning
      this.lastPointerCell = { col: -1, row: -1 };
      this.lastPointerTime = 0;
      this.lastPointerPos = { x: 0, y: 0 };

      this.prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this.bindEvents();
      this.resize(true);
      this.seedInitialConstellation();

      if (this.prefersReducedMotion) {
        this.paused = true;
        this.draw(0);
      } else {
        this.start();
      }
    }

    bindEvents() {
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => this.resize(false), 140);
      });

      window.addEventListener(
        'pointermove',
        (e) => {
          if (this.visibilityMode === 2) return;
          this.handlePointerMove(e);
        },
        { passive: true }
      );

      // Clicking empty background spawns a highlighted glider or R-pentomino
      window.addEventListener('pointerdown', (e) => {
        if (this.visibilityMode === 2) return;
        const interactive = e.target.closest(
          'a, button, input, textarea, select, summary, .glass-card, .collab-callout, .site-header, .site-footer'
        );
        if (interactive) return;
        const col = Math.floor(e.clientX / CELL_SIZE);
        const row = Math.floor(e.clientY / CELL_SIZE);
        const motif =
          Math.random() < 0.65
            ? GLIDER_NAMES[Math.floor(Math.random() * GLIDER_NAMES.length)]
            : 'rPentomino';
        this.stampMotif(motif, col - 1, row - 1, { glitter: 1.0 });
        if (this.paused && this.rafId === null) this.draw(0);
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopLoop();
        } else if (!this.paused) {
          this.lastStepTime = performance.now();
          this.lastFrameTime = performance.now();
          this.start();
        }
      });
    }

    resize(isInitial) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;

      this.canvas.width = Math.floor(width * dpr);
      this.canvas.height = Math.floor(height * dpr);
      this.canvas.style.width = width + 'px';
      this.canvas.style.height = height + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const newCols = Math.max(20, Math.ceil(width / CELL_SIZE));
      const newRows = Math.max(16, Math.ceil(height / CELL_SIZE));

      if (!isInitial && newCols === this.cols && newRows === this.rows) {
        return;
      }

      const oldGrid = this.grid;
      const oldAge = this.age;
      const oldEnergy = this.energy;
      const oldGlow = this.spawnGlow;
      const oldCols = this.cols;
      const oldRows = this.rows;

      this.cols = newCols;
      this.rows = newRows;
      const size = newCols * newRows;

      this.grid = new Uint8Array(size);
      this.nextGrid = new Uint8Array(size);
      this.age = new Uint16Array(size);
      this.energy = new Float32Array(size);
      this.spawnGlow = new Float32Array(size);
      this.nextSpawnGlow = new Float32Array(size);

      // Preserve existing live cells across resizes
      if (!isInitial && oldCols > 0 && oldRows > 0) {
        const copyCols = Math.min(oldCols, newCols);
        const copyRows = Math.min(oldRows, newRows);
        let count = 0;
        for (let r = 0; r < copyRows; r++) {
          for (let c = 0; c < copyCols; c++) {
            const oldIdx = r * oldCols + c;
            const newIdx = r * newCols + c;
            this.grid[newIdx] = oldGrid[oldIdx];
            this.age[newIdx] = oldAge[oldIdx];
            this.energy[newIdx] = oldEnergy[oldIdx];
            this.spawnGlow[newIdx] = oldGlow[oldIdx];
            if (this.grid[newIdx]) count++;
          }
        }
        this.liveCount = count;
      }
    }

    index(col, row) {
      const c = ((col % this.cols) + this.cols) % this.cols;
      const r = ((row % this.rows) + this.rows) % this.rows;
      return r * this.cols + c;
    }

    setAlive(col, row, glowStrength = 0) {
      const idx = this.index(col, row);
      if (!this.grid[idx]) {
        this.grid[idx] = 1;
        this.age[idx] = 1;
        this.liveCount++;
      }
      this.energy[idx] = 1.0;
      if (glowStrength > this.spawnGlow[idx]) {
        this.spawnGlow[idx] = glowStrength;
      }
    }

    emitGlitter(originCol, originRow, intensity = 1.0) {
      if (this.prefersReducedMotion || this.visibilityMode === 2) return;

      const cx = ((((originCol + 1.5) % this.cols) + this.cols) % this.cols) * CELL_SIZE;
      const cy = ((((originRow + 1.5) % this.rows) + this.rows) % this.rows) * CELL_SIZE;

      // Soft expanding spawn ring highlight
      this.ripples.push({
        x: cx,
        y: cy,
        age: 0,
        maxAge: 620 + Math.random() * 180,
        maxRadius: (26 + Math.random() * 14) * (0.75 + 0.35 * intensity),
        intensity,
      });

      // Twinkling micro-glitter stars & motes around the glider
      const count = Math.round(7 + 8 * intensity);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.7;
        const speed = (14 + Math.random() * 34) * (0.7 + 0.35 * intensity);
        const startOffset = 3 + Math.random() * 14;
        const colorRoll = Math.random();
        const tone = colorRoll < 0.55 ? 'gold' : colorRoll < 0.85 ? 'teal' : 'white';

        this.sparks.push({
          x: cx + Math.cos(angle) * startOffset,
          y: cy + Math.sin(angle) * startOffset,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          maxAge: 680 + Math.random() * 520,
          size: 1.8 + Math.random() * 2.6 * (0.8 + 0.25 * intensity),
          phase: Math.random() * Math.PI * 2,
          twinkleFreq: 0.014 + Math.random() * 0.016,
          isStar: Math.random() < 0.65,
          tone,
          intensity,
        });
      }

      // Cap particle pools so rapid sweeps stay silky 60fps
      if (this.sparks.length > 260) {
        this.sparks.splice(0, this.sparks.length - 260);
      }
      if (this.ripples.length > 28) {
        this.ripples.splice(0, this.ripples.length - 28);
      }
    }

    stampMotif(motifName, originCol, originRow, options = {}) {
      const pattern = MOTIFS[motifName];
      if (!pattern) return;

      const isGlider = GLIDER_NAMES.includes(motifName);
      const glitterLevel =
        options.glitter !== undefined ? options.glitter : isGlider ? 0.85 : 0;
      const glowStrength =
        options.glow !== undefined ? options.glow : glitterLevel > 0 ? 1.0 : 0;

      for (let i = 0; i < pattern.length; i++) {
        this.setAlive(originCol + pattern[i][0], originRow + pattern[i][1], glowStrength);
      }

      if (glitterLevel > 0) {
        this.emitGlitter(originCol, originRow, glitterLevel);
      }
    }

    seedInitialConstellation() {
      // Seed balanced living clusters, favoring open margins and corners so the page feels immediately alive
      const area = this.cols * this.rows;
      const motifCount = Math.max(8, Math.min(18, Math.floor(area / 320)));

      for (let i = 0; i < motifCount; i++) {
        const motif = SPONTANEOUS_POOL[i % SPONTANEOUS_POOL.length];
        const col =
          i % 3 === 0
            ? Math.floor(Math.random() * this.cols)
            : Math.random() < 0.5
              ? Math.floor(Math.random() * Math.max(6, this.cols * 0.28))
              : Math.floor(this.cols * 0.72 + Math.random() * Math.max(6, this.cols * 0.28));
        const row = Math.floor(Math.random() * this.rows);
        const isGlider = GLIDER_NAMES.includes(motif);
        this.stampMotif(motif, col, row, { glitter: isGlider ? 0.55 : 0 });
      }
    }

    handlePointerMove(e) {
      const now = performance.now();
      const col = Math.floor(e.clientX / CELL_SIZE);
      const row = Math.floor(e.clientY / CELL_SIZE);

      if (col === this.lastPointerCell.col && row === this.lastPointerCell.row) {
        return;
      }

      const dt = now - this.lastPointerTime;
      const dx = e.clientX - this.lastPointerPos.x;
      const dy = e.clientY - this.lastPointerPos.y;
      const dist = Math.hypot(dx, dy);

      this.lastPointerCell.col = col;
      this.lastPointerCell.row = row;
      this.lastPointerPos.x = e.clientX;
      this.lastPointerPos.y = e.clientY;

      if (dt < 38 || dist < 6) return;
      this.lastPointerTime = now;

      // Launch a sparkling oriented glider along fast mouse sweeps
      if (dist > 26 && Math.random() < 0.30) {
        const glider =
          dx >= 0
            ? dy >= 0
              ? 'gliderSE'
              : 'gliderNE'
            : dy >= 0
              ? 'gliderSW'
              : 'gliderNW';
        this.stampMotif(glider, col - 1, row - 1, { glitter: 0.9, glow: 1.0 });
        if (this.paused && this.rafId === null) this.draw(0);
        return;
      }

      // Otherwise stamp a lively sparse 3x3 organic seed (avoids instant overpopulation death)
      const offsets = [
        [-1, -1], [0, -1], [1, -1],
        [-1, 0],  [0, 0],  [1, 0],
        [-1, 1],  [0, 1],  [1, 1],
      ];
      const targetCells = 4 + (Math.random() < 0.45 ? 1 : 0);
      for (let i = offsets.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = offsets[i];
        offsets[i] = offsets[j];
        offsets[j] = tmp;
      }
      for (let k = 0; k < targetCells; k++) {
        this.setAlive(col + offsets[k][0], row + offsets[k][1], 0.35);
      }
      if (this.paused && this.rafId === null) {
        this.draw(0);
      }
    }

    spontaneousSpawn() {
      const total = this.cols * this.rows;
      if (total === 0) return;
      const density = this.liveCount / total;
      if (density > MAX_DENSITY) return;

      const mustSpawn = density < MIN_DENSITY;
      if (!mustSpawn && Math.random() > SPONTANEOUS_CHANCE) return;

      const name = SPONTANEOUS_POOL[Math.floor(Math.random() * SPONTANEOUS_POOL.length)];
      const col = Math.floor(Math.random() * this.cols);
      const row = Math.floor(Math.random() * this.rows);
      const isGlider = GLIDER_NAMES.includes(name);
      this.stampMotif(name, col, row, { glitter: isGlider ? 0.65 : 0.3 });
    }

    stepGeneration() {
      const cols = this.cols;
      const rows = this.rows;
      const grid = this.grid;
      const next = this.nextGrid;
      const age = this.age;
      const energy = this.energy;
      const glow = this.spawnGlow;
      const nextGlow = this.nextSpawnGlow;

      let nextLive = 0;

      for (let r = 0; r < rows; r++) {
        const rUp = r === 0 ? rows - 1 : r - 1;
        const rDn = r === rows - 1 ? 0 : r + 1;
        const rowOff = r * cols;
        const upOff = rUp * cols;
        const dnOff = rDn * cols;

        for (let c = 0; c < cols; c++) {
          const cLt = c === 0 ? cols - 1 : c - 1;
          const cRt = c === cols - 1 ? 0 : c + 1;

          const i0 = upOff + cLt;
          const i1 = upOff + c;
          const i2 = upOff + cRt;
          const i3 = rowOff + cLt;
          const i4 = rowOff + cRt;
          const i5 = dnOff + cLt;
          const i6 = dnOff + c;
          const i7 = dnOff + cRt;

          const neighbors =
            grid[i0] + grid[i1] + grid[i2] +
            grid[i3] + grid[i4] +
            grid[i5] + grid[i6] + grid[i7];

          const idx = rowOff + c;
          const alive = grid[idx];

          if (alive) {
            if (neighbors === 2 || neighbors === 3) {
              next[idx] = 1;
              age[idx] = age[idx] < 60000 ? age[idx] + 1 : 60000;
              energy[idx] = 1.0;
              const g = glow[idx] * 0.88;
              nextGlow[idx] = g > 0.04 ? g : 0;
              nextLive++;
            } else {
              next[idx] = 0;
              age[idx] = 0;
              nextGlow[idx] = 0;
            }
          } else {
            if (neighbors === 3) {
              next[idx] = 1;
              age[idx] = 1;
              energy[idx] = 1.0;
              // Propagate glider highlight glow to newly born glider cells across ~10 steps
              const maxNeighborGlow = Math.max(
                glow[i0], glow[i1], glow[i2],
                glow[i3], glow[i4],
                glow[i5], glow[i6], glow[i7]
              );
              const inherited = maxNeighborGlow * 0.87;
              nextGlow[idx] = inherited > 0.05 ? inherited : 0;
              nextLive++;
            } else {
              next[idx] = 0;
              nextGlow[idx] = 0;
            }
          }
        }
      }

      // Swap buffers
      this.grid = next;
      this.nextGrid = grid;
      this.spawnGlow = nextGlow;
      this.nextSpawnGlow = glow;
      this.liveCount = nextLive;
      this.generation++;

      // Occasional spontaneous nucleation so the world never goes stale
      this.spontaneousSpawn();

      if (this.genCallback) {
        this.genCallback(this.generation, this.liveCount);
      }
    }

    drawGlitterLayer(ctx, pal, dtMs) {
      // Soft expanding spawn rings
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.age += dtMs;
        if (rp.age >= rp.maxAge) {
          this.ripples.splice(i, 1);
          continue;
        }
        const t = rp.age / rp.maxAge;
        const ease = 1 - Math.pow(1 - t, 3);
        const radius = 5 + rp.maxRadius * ease;
        const alpha = pal.rippleAlpha * rp.intensity * (1 - t) * (1 - t);
        if (alpha < 0.008) continue;

        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${pal.sparkGold[0]},${pal.sparkGold[1]},${pal.sparkGold[2]},${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Twinkling 4-point glitter stars & micro-motes
      const dtSec = dtMs / 1000;
      const damp = Math.pow(0.24, dtSec);

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.age += dtMs;
        if (sp.age >= sp.maxAge) {
          this.sparks.splice(i, 1);
          continue;
        }

        sp.x += sp.vx * dtSec;
        sp.y += sp.vy * dtSec;
        sp.vx *= damp;
        sp.vy *= damp;

        const life = sp.age / sp.maxAge;
        const fadeIn = Math.min(1, life * 6);
        const fadeOut = Math.pow(1 - life, 1.5);
        const twinkle = 0.45 + 0.55 * Math.sin(sp.age * sp.twinkleFreq + sp.phase);
        const alpha = pal.glitterAlpha * sp.intensity * fadeIn * fadeOut * twinkle;
        if (alpha < 0.015) continue;

        const rgb =
          sp.tone === 'gold'
            ? pal.sparkGold
            : sp.tone === 'teal'
              ? pal.sparkTeal
              : pal.sparkWhite;

        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
        const r = sp.size * (0.7 + 0.4 * twinkle);

        if (sp.isStar) {
          this.fillFourPointStar(ctx, sp.x, sp.y, r * 1.45, r * 0.34);
        } else {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, r * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    fillFourPointStar(ctx, cx, cy, outerR, innerR) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerR);
      ctx.lineTo(cx + innerR, cy - innerR);
      ctx.lineTo(cx + outerR, cy);
      ctx.lineTo(cx + innerR, cy + innerR);
      ctx.lineTo(cx, cy + outerR);
      ctx.lineTo(cx - innerR, cy + innerR);
      ctx.lineTo(cx - outerR, cy);
      ctx.lineTo(cx - innerR, cy - innerR);
      ctx.closePath();
      ctx.fill();
    }

    draw(dtMs = 16) {
      const ctx = this.ctx;
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      if (this.visibilityMode === 2) return;

      const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      const pal = PALETTES[theme];

      const cols = this.cols;
      const rows = this.rows;
      const grid = this.grid;
      const age = this.age;
      const energy = this.energy;
      const glow = this.spawnGlow;
      const cellInner = CELL_SIZE - 3;
      const offset = 1.5;

      // Subtle mathematical grid intersections (every 4 cells)
      ctx.fillStyle = pal.gridDot;
      for (let r = 0; r < rows; r += 4) {
        const y = r * CELL_SIZE;
        for (let c = 0; c < cols; c += 4) {
          ctx.fillRect(c * CELL_SIZE, y, 1.5, 1.5);
        }
      }

      for (let r = 0; r < rows; r++) {
        const rowOff = r * cols;
        const y = r * CELL_SIZE + offset;

        for (let c = 0; c < cols; c++) {
          const idx = rowOff + c;
          const e = energy[idx];
          if (e < 0.015) continue;

          const x = c * CELL_SIZE + offset;

          if (grid[idx]) {
            const cellAge = age[idx];
            const g = glow[idx];

            // Soft luminous halo behind freshly spawned glider cells
            if (g > 0.06) {
              const haloPad = 3.2 * g;
              const haloAlpha = pal.glowAlpha * g;
              ctx.fillStyle = `rgba(${pal.sparkGold[0]},${pal.sparkGold[1]},${pal.sparkGold[2]},${haloAlpha.toFixed(3)})`;
              this.fillRoundedRect(
                ctx,
                x - haloPad,
                y - haloPad,
                cellInner + haloPad * 2,
                cellInner + haloPad * 2,
                4
              );
            }

            // Newborn & highlighted glider cells shimmer warm gold, settling into alpine teal
            const ageWarm = cellAge <= 1 ? 1.0 : cellAge <= 5 ? 1 - (cellAge - 1) / 4 : 0;
            const warmBlend = Math.max(ageWarm, g * 0.9);
            const cr = Math.round(pal.cool[0] + (pal.warm[0] - pal.cool[0]) * warmBlend);
            const cg = Math.round(pal.cool[1] + (pal.warm[1] - pal.cool[1]) * warmBlend);
            const cb = Math.round(pal.cool[2] + (pal.warm[2] - pal.cool[2]) * warmBlend);

            const matureFactor = cellAge > 16 ? Math.max(0, 1 - (cellAge - 16) / 36) : 1;
            const baseAlpha = pal.stillAlpha + (pal.maxAlpha - pal.stillAlpha) * matureFactor;
            const alpha = Math.min(0.68, baseAlpha + g * 0.34);

            ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
            this.fillRoundedRect(ctx, x, y, cellInner, cellInner, 2.5);
          } else {
            // Smooth dying phosphor decay trail
            const decayed = e * 0.86;
            energy[idx] = decayed < 0.015 ? 0 : decayed;
            const alpha = pal.trailAlpha * decayed;
            ctx.fillStyle = `rgba(${pal.trail[0]},${pal.trail[1]},${pal.trail[2]},${alpha.toFixed(3)})`;
            this.fillRoundedRect(ctx, x + 0.8, y + 0.8, cellInner - 1.6, cellInner - 1.6, 2);
          }
        }
      }

      if (this.ripples.length > 0 || this.sparks.length > 0) {
        this.drawGlitterLayer(ctx, pal, dtMs);
      }
    }

    fillRoundedRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
    }

    loop(now) {
      const dtMs = Math.min(50, Math.max(0, now - this.lastFrameTime));
      this.lastFrameTime = now;

      if (!this.paused) {
        if (now - this.lastStepTime >= STEP_INTERVAL_MS) {
          this.stepGeneration();
          this.lastStepTime = now;
        }
      }
      this.draw(dtMs);
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    start() {
      if (this.rafId !== null) return;
      this.lastStepTime = performance.now();
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    stopLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    togglePause() {
      this.paused = !this.paused;
      if (!this.paused) {
        this.lastStepTime = performance.now();
        this.lastFrameTime = performance.now();
        this.start();
      }
      return this.paused;
    }

    seedBurst(count = 6) {
      // Spawn actual oriented gliders with staggered twinkling glitter highlights
      const marginCol = Math.max(2, Math.floor(this.cols * 0.08));
      const marginRow = Math.max(2, Math.floor(this.rows * 0.1));
      const spanCol = Math.max(4, this.cols - marginCol * 2);
      const spanRow = Math.max(4, this.rows - marginRow * 2);

      for (let i = 0; i < count; i++) {
        const spawnOne = () => {
          const name = GLIDER_NAMES[Math.floor(Math.random() * GLIDER_NAMES.length)];
          const col = marginCol + Math.floor(Math.random() * spanCol);
          const row = marginRow + Math.floor(Math.random() * spanRow);
          this.stampMotif(name, col, row, { glitter: 1.15, glow: 1.0 });
          if (this.paused && this.rafId === null) this.draw(0);
        };
        if (i === 0 || this.prefersReducedMotion) {
          spawnOne();
        } else {
          setTimeout(spawnOne, i * 65);
        }
      }
    }

    clear() {
      this.grid.fill(0);
      this.nextGrid.fill(0);
      this.age.fill(0);
      this.energy.fill(0);
      this.spawnGlow.fill(0);
      this.nextSpawnGlow.fill(0);
      this.sparks = [];
      this.ripples = [];
      this.liveCount = 0;
      this.generation = 0;
      if (this.genCallback) this.genCallback(0, 0);
      this.draw(0);
    }

    cycleVisibility() {
      this.visibilityMode = (this.visibilityMode + 1) % 3;
      document.body.classList.toggle('life-dimmed', this.visibilityMode === 1);
      document.body.classList.toggle('life-hidden', this.visibilityMode === 2);
      this.draw(0);
      return this.visibilityMode;
    }

    onGeneration(cb) {
      this.genCallback = cb;
      cb(this.generation, this.liveCount);
    }
  }

  let instance = null;

  window.LifeBackground = {
    init(canvas) {
      if (!canvas) return null;
      instance = new LifeEngine(canvas);
      return instance;
    },
    get() {
      return instance;
    },
  };
})();

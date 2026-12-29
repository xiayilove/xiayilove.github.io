/**
 * 写实线状鼠标烟花
 * ------------------------------------------------------------------
 * 点击页面空白处：一枚烟花弹从屏幕底部升空，在鼠标位置炸开。
 * 使用 Canvas 2D 绘制带重力、空气阻力与拖尾的发光细线，
 * 包含金色垂柳、双色菊花、环形花火三种形态。
 * 不依赖任何第三方库，不会阻止链接点击或页面滚动。
 */
(function () {
  'use strict';

  if (window.__realFireworksLoaded) return;
  window.__realFireworksLoaded = true;

  var TAU = Math.PI * 2;
  var rand = function (min, max) { return min + Math.random() * (max - min); };
  var randInt = function (min, max) { return Math.floor(rand(min, max + 1)); };
  var clamp = function (value, min, max) { return Math.min(max, Math.max(min, value)); };
  var pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };

  // 画布覆盖整个视口，但不拦截鼠标事件
  var canvas = document.createElement('canvas');
  canvas.id = 'real-fireworks';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth || document.documentElement.clientWidth;
    H = window.innerHeight || document.documentElement.clientHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  var rockets = [];
  var particles = [];
  var flashes = [];

  // 主色与内芯配色（色相）
  var PALETTES = [
    { hue: 44, accent: 350 },  // 金色 + 红芯
    { hue: 352, accent: 44 },  // 绯红 + 金芯
    { hue: 282, accent: 190 }, // 紫罗兰 + 青芯
    { hue: 214, accent: 300 }, // 宝石蓝 + 紫芯
    { hue: 152, accent: 46 },  // 翡翠绿 + 金芯
    { hue: 326, accent: 48 },  // 玫瑰粉 + 金芯
    { hue: 186, accent: 278 }, // 青蓝 + 紫芯
    { hue: 18, accent: 48 }    // 橙红 + 金芯
  ];

  function scaleFactor() {
    return clamp(Math.min(W, H) / 950, 0.68, 1.18);
  }

  function pushParticle(options) {
    if (particles.length > 1600) return;
    particles.push(options);
  }

  function hsla(hue, sat, light, alpha) {
    return 'hsla(' + hue.toFixed(1) + ',' + sat + '%,' + light.toFixed(1) + '%,' + alpha.toFixed(3) + ')';
  }

  function createBurst(x, y, type, palette, scale) {
    var i, count, angle, speed, vx, vy, hue;
    var R;

    if (type === 'willow') {
      // 垂柳：金色为主，轨迹细长，重力作用下垂落
      R = rand(255, 305) * scale;
      count = randInt(92, 118);
      var gold = rand(38, 46);
      for (i = 0; i < count; i++) {
        angle = (i / count) * TAU + rand(-0.045, 0.045);
        speed = R * rand(0.74, 1.06);
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        pushParticle({
          x: x, y: y, px: x, py: y, vx: vx, vy: vy,
          age: 0, life: rand(2.25, 3.05),
          drag: rand(0.56, 0.72), gravity: rand(155, 185) * scale,
          width: rand(1.25, 2.05) * Math.max(0.8, scale),
          hue: gold + rand(-4, 4), sat: 100, light: rand(58, 68),
          spark: false, twinkle: rand(15, 28), phase: rand(0, TAU)
        });
      }
      // 少量橙色内芯，使花心更暖
      var warmCore = randInt(36, 52);
      for (i = 0; i < warmCore; i++) {
        angle = rand(0, TAU);
        speed = R * rand(0.32, 0.6);
        pushParticle({
          x: x, y: y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          age: 0, life: rand(1.0, 1.65),
          drag: rand(1.05, 1.35), gravity: rand(125, 155) * scale,
          width: rand(1.0, 1.55) * Math.max(0.8, scale),
          hue: rand(22, 36), sat: 100, light: rand(57, 64),
          spark: false, twinkle: rand(18, 32), phase: rand(0, TAU)
        });
      }
    } else if (type === 'ring') {
      // 双层光环：一层主色，一层对比色
      R = rand(235, 300) * scale;
      count = randInt(118, 146);
      for (i = 0; i < count; i++) {
        angle = (i / count) * TAU + rand(-0.02, 0.02);
        speed = R * rand(0.965, 1.045);
        pushParticle({
          x: x, y: y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          age: 0, life: rand(1.2, 1.62),
          drag: rand(1.42, 1.62), gravity: rand(82, 108) * scale,
          width: rand(1.2, 2.0) * Math.max(0.8, scale),
          hue: palette.hue + rand(-4, 4), sat: 100, light: rand(57, 65),
          spark: false, twinkle: rand(18, 36), phase: rand(0, TAU)
        });
      }
      var innerCount = randInt(62, 84);
      for (i = 0; i < innerCount; i++) {
        angle = (i / innerCount) * TAU + rand(-0.04, 0.04);
        speed = R * rand(0.56, 0.65);
        pushParticle({
          x: x, y: y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          age: 0, life: rand(1.02, 1.46),
          drag: rand(1.48, 1.72), gravity: rand(78, 102) * scale,
          width: rand(1.05, 1.65) * Math.max(0.8, scale),
          hue: palette.accent + rand(-5, 5), sat: 100, light: rand(58, 67),
          spark: false, twinkle: rand(20, 38), phase: rand(0, TAU)
        });
      }
    } else {
      // 菊花：主色外瓣 + 对比色花心，最经典的放射状线型烟花
      R = rand(330, 405) * scale;
      count = randInt(132, 170);
      for (i = 0; i < count; i++) {
        angle = (i / count) * TAU + rand(-0.028, 0.028);
        speed = R * (0.67 + 0.33 * Math.sqrt(Math.random()));
        pushParticle({
          x: x, y: y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          age: 0, life: rand(1.38, 2.02),
          drag: rand(1.16, 1.4), gravity: rand(94, 126) * scale,
          width: rand(1.2, 2.0) * Math.max(0.8, scale),
          hue: palette.hue + rand(-4, 5), sat: 100, light: rand(56, 65),
          spark: false, twinkle: rand(16, 32), phase: rand(0, TAU)
        });
      }
      var coreCount = randInt(42, 64);
      for (i = 0; i < coreCount; i++) {
        angle = rand(0, TAU);
        speed = R * rand(0.3, 0.56);
        pushParticle({
          x: x, y: y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          age: 0, life: rand(1.0, 1.55),
          drag: rand(1.42, 1.72), gravity: rand(96, 122) * scale,
          width: rand(1.05, 1.6) * Math.max(0.8, scale),
          hue: palette.accent + rand(-5, 5), sat: 100, light: rand(59, 68),
          spark: false, twinkle: rand(18, 34), phase: rand(0, TAU)
        });
      }
    }

    // 金粉火星：细碎闪烁的小光点，像烟花散落后的余烬
    var sparkCount = type === 'willow' ? 52 : type === 'ring' ? 34 : 64;
    for (i = 0; i < sparkCount; i++) {
      angle = rand(0, TAU);
      speed = R * rand(0.16, 0.9);
      hue = Math.random() < 0.68 ? rand(38, 52) : palette.accent + rand(-8, 8);
      pushParticle({
        x: x, y: y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        age: 0, life: rand(0.7, 1.45),
        drag: rand(1.6, 2.25), gravity: rand(92, 142) * scale,
        width: rand(0.7, 1.3) * Math.max(0.8, scale),
        hue: hue, sat: 100, light: rand(64, 78),
        spark: true, twinkle: rand(24, 48), phase: rand(0, TAU)
      });
    }

    // 爆点瞬间的柔和光晕
    flashes.push({
      x: x, y: y, age: 0, life: 0.42,
      radius: (type === 'willow' ? rand(120, 165) : rand(155, 215)) * scale,
      hue: type === 'willow' ? gold : palette.hue
    });
  }

  function launch(targetX, targetY) {
    var scale = scaleFactor();
    var sx = clamp(targetX + rand(-105, 105) * scale, 20, W - 20);
    var sy = H + 10;
    var tx = clamp(targetX, 18, W - 18);
    var ty = clamp(targetY, 18, H - 18);
    var distance = Math.sqrt((tx - sx) * (tx - sx) + (ty - sy) * (ty - sy));
    var typeRoll = Math.random();
    var type = typeRoll < 0.55 ? 'chrysanthemum' : typeRoll < 0.78 ? 'willow' : 'ring';
    rockets.push({
      sx: sx, sy: sy, tx: tx, ty: ty, x: sx, y: sy, px: sx, py: sy,
      age: 0, duration: clamp(0.28 + distance / 1500, 0.34, 0.88),
      type: type, palette: pick(PALETTES), scale: scale,
      width: rand(1.45, 2.1) * Math.max(0.82, scale), emit: 0,
      hue: rand(41, 49)
    });
    startLoop();
  }

  function drawFlash(f, alpha) {
    var gradient = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
    gradient.addColorStop(0, hsla(f.hue, 100, 88, alpha * 0.3));
    gradient.addColorStop(0.32, hsla(f.hue, 100, 68, alpha * 0.13));
    gradient.addColorStop(1, hsla(f.hue, 100, 58, 0));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, TAU);
    ctx.fill();
  }

  function drawRocket(r) {
    ctx.beginPath();
    ctx.moveTo(r.px, r.py);
    ctx.lineTo(r.x, r.y);

    // 外层暖色辉光
    ctx.strokeStyle = hsla(r.hue, 100, 57, 0.2);
    ctx.lineWidth = r.width * 6.2;
    ctx.stroke();

    // 内层亮金核心
    ctx.strokeStyle = hsla(r.hue + 4, 100, 70, 0.96);
    ctx.lineWidth = r.width;
    ctx.stroke();

    // 弹头亮点
    ctx.beginPath();
    ctx.fillStyle = hsla(48, 100, 90, 1);
    ctx.arc(r.x, r.y, r.width * 1.18, 0, TAU);
    ctx.fill();
  }

  function drawParticle(p, alpha) {
    if (alpha <= 0.003) return;
    var segmentVisible = Math.abs(p.x - p.px) + Math.abs(p.y - p.py) > 0.005;

    if (p.spark) {
      // 碎金火星：一条很细的短线 + 闪烁
      if (segmentVisible) {
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = hsla(p.hue, p.sat, p.light, alpha);
        ctx.lineWidth = p.width;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.fillStyle = hsla(p.hue, p.sat, p.light + 8, alpha);
      ctx.arc(p.x, p.y, p.width * 0.72, 0, TAU);
      ctx.fill();
      return;
    }

    // 主光丝：宽而淡的色晕 + 窄而亮的线芯
    if (segmentVisible) {
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = hsla(p.hue, 100, p.light - 10, alpha * 0.18);
      ctx.lineWidth = p.width * 4.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = hsla(p.hue, 100, p.light, alpha);
      ctx.lineWidth = p.width;
      ctx.stroke();
    }

    // 前端高温亮点，让光丝看起来是从明亮弹头拖出来的
    var headAlpha = alpha * (0.55 + 0.35 * (p.age / p.life < 0.7 ? 1 : 0.45));
    ctx.beginPath();
    ctx.fillStyle = hsla(p.hue + 2, 100, Math.min(88, p.light + 20), headAlpha);
    ctx.arc(p.x, p.y, p.width * 0.82, 0, TAU);
    ctx.fill();
  }

  var running = false;
  var lastTime = 0;
  var idleTime = 0;
  var rafId = 0;

  function frame(now) {
    if (!running) return;
    if (!lastTime) lastTime = now;
    var dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt <= 0) {
      rafId = requestAnimationFrame(frame);
      return;
    }
    dt = Math.min(dt, 0.045);

    // 拖尾的关键：每帧只擦掉少量旧像素，轨迹自然衰减成细长光线
    var fade = 1 - Math.pow(0.92, dt * 60);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,' + fade.toFixed(4) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    var i, p;

    // 爆炸光晕
    for (i = flashes.length - 1; i >= 0; i--) {
      var f = flashes[i];
      f.age += dt;
      if (f.age >= f.life) {
        flashes.splice(i, 1);
        continue;
      }
      var fa = 1 - f.age / f.life;
      drawFlash(f, fa * fa);
    }

    // 升空阶段
    for (i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.px = r.x;
      r.py = r.y;
      r.age += dt;
      var progress = Math.min(1, r.age / r.duration);
      var easeY = 1 - Math.pow(1 - progress, 2.35);
      r.x = r.sx + (r.tx - r.sx) * progress;
      r.y = r.sy + (r.ty - r.sy) * easeY;
      drawRocket(r);

      // 火箭尾焰不断洒下细小火星
      r.emit += dt * 155;
      while (r.emit >= 1) {
        r.emit -= 1;
        pushParticle({
          x: r.x + rand(-2.2, 2.2), y: r.y + rand(-2.2, 2.2),
          px: r.x, py: r.y,
          vx: rand(-38, 38), vy: rand(-18, 78),
          age: 0, life: rand(0.34, 0.78),
          drag: rand(1.9, 2.7), gravity: rand(110, 170),
          width: rand(0.65, 1.15), hue: rand(36, 51), sat: 100, light: rand(60, 76),
          spark: true, twinkle: rand(25, 48), phase: rand(0, TAU)
        });
      }

      if (progress >= 1) {
        createBurst(r.x, r.y, r.type, r.palette, r.scale);
        rockets.splice(i, 1);
      }
    }

    // 绽放阶段
    for (i = particles.length - 1; i >= 0; i--) {
      p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      p.px = p.x;
      p.py = p.y;
      var air = Math.exp(-p.drag * dt);
      p.vx *= air;
      p.vy = p.vy * air + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      var t = p.age / p.life;
      var alpha = Math.pow(1 - t, p.spark ? 1.15 : 1.32);
      var shimmer = 0.5 + 0.5 * Math.sin(p.age * p.twinkle + p.phase);
      if (p.spark) {
        alpha *= 0.2 + 0.8 * shimmer;
      } else if (t > 0.68) {
        alpha *= 0.8 + 0.2 * shimmer;
      }
      drawParticle(p, alpha);
    }

    if (rockets.length === 0 && particles.length === 0 && flashes.length === 0) {
      idleTime += dt;
      if (idleTime > 1.9) {
        ctx.clearRect(0, 0, W, H);
        running = false;
        lastTime = 0;
        idleTime = 0;
        return;
      }
    } else {
      idleTime = 0;
    }
    rafId = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (running) return;
    running = true;
    lastTime = 0;
    idleTime = 0;
    rafId = requestAnimationFrame(frame);
  }

  // 鼠标左键点击非交互区域时触发；不调用 preventDefault，不影响原有交互
  document.addEventListener('pointerdown', function (event) {
    if (event.button !== 0 || event.isPrimary === false) return;
    if (event.pointerType && event.pointerType !== 'mouse') return;
    var target = event.target;
    if (target && target.closest && target.closest('a, button, input, textarea, select, label, [role="button"], [contenteditable="true"], #nav-music, #sidebar')) return;
    launch(event.clientX, event.clientY);
  }, { capture: true, passive: true });

  // 供页面脚本/测试使用
  window.realFireworks = {
    launch: launch,
    burst: function (x, y, type, paletteIndex) {
      var types = ['chrysanthemum', 'willow', 'ring'];
      createBurst(x, y, type || pick(types), PALETTES[paletteIndex == null ? randInt(0, PALETTES.length - 1) : paletteIndex], scaleFactor());
      startLoop();
    },
    stats: function () { return { rockets: rockets.length, particles: particles.length, running: running }; }
  };
})();

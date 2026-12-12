import * as THREE from 'three';

export function seededRandom(seed = 7) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function canvasTexture(width, height, draw, repeat = null) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  draw(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  return texture;
}

function noiseTexture(base, fleck, seed, repeat, lines = false) {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const random = seededRandom(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 10000; i += 1) {
      const alpha = random() * 0.12;
      ctx.fillStyle = `${fleck}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`;
      const size = random() * 2 + 0.3;
      ctx.fillRect(random() * w, random() * h, size, size);
    }
    if (lines) {
      for (let y = 0; y < h; y += 9 + random() * 12) {
        ctx.strokeStyle = `rgba(20,8,2,${0.06 + random() * 0.12})`;
        ctx.lineWidth = 1 + random();
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.035 + random()) * 3);
        ctx.stroke();
      }
    }
  }, repeat);
}

function makeFloorTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const random = seededRandom(33);
    // Plain cream floor mat: one continuous woven surface, no tile joints
    // or veining, with only faint fibre speckle and tonal patches so the
    // repeat stays invisible.
    ctx.fillStyle = '#efe5cf';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i += 1) {
      const gx = random() * w, gy = random() * h, gr = 90 + random() * 180;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      g.addColorStop(0, random() > .5 ? 'rgba(214,192,150,.10)' : 'rgba(255,250,238,.10)');
      g.addColorStop(1, 'rgba(214,192,150,0)');
      ctx.fillStyle = g;
      ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    }
    ctx.strokeStyle = 'rgba(170,148,108,.05)';
    ctx.lineWidth = 1;
    for (let p = 0; p < w; p += 6) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
    }
    for (let n = 0; n < 5000; n += 1) {
      ctx.fillStyle = random() > .5
        ? `rgba(168,144,104,${0.03 + random() * 0.05})`
        : `rgba(255,252,242,${0.04 + random() * 0.05})`;
      ctx.fillRect(random() * w, random() * h, 1 + random() * 1.6, 1 + random() * 1.6);
    }
  }, [3, 3]);
}

function makeWallpaperTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e6d5b6';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(146,111,65,.17)';
    ctx.lineWidth = 2;
    for (let y = -64; y < h + 64; y += 96) {
      for (let x = -64; x < w + 64; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, y + 48);
        ctx.bezierCurveTo(x + 40, y + 10, x + 40, y + 10, x + 40, y + 48);
        ctx.bezierCurveTo(x + 40, y + 86, x, y + 86, x, y + 48);
        ctx.moveTo(x + 40, y);
        ctx.bezierCurveTo(x + 80, y + 38, x + 80, y + 58, x + 40, y + 96);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 20, y + 48);
        ctx.quadraticCurveTo(x + 40, y + 25, x + 60, y + 48);
        ctx.quadraticCurveTo(x + 40, y + 70, x + 20, y + 48);
        ctx.stroke();
      }
    }
  }, [5, 2]);
}

function makeStoneTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const random = seededRandom(78);
    ctx.fillStyle = '#9a8069';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i += 1) {
      const x = random() * w, y = random() * h, r = 12 + random() * 45;
      ctx.fillStyle = `rgba(${random() > 0.5 ? '235,214,187' : '71,51,39'},${0.025 + random() * 0.07})`;
      ctx.beginPath();
      for (let p = 0; p < 7; p += 1) {
        const a = p / 7 * Math.PI * 2;
        const px = x + Math.cos(a) * r * (0.7 + random() * 0.4);
        const py = y + Math.sin(a) * r * (0.7 + random() * 0.4);
        p ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.fill();
    }
  }, [3, 1]);
}

// Storefront nameboard, redrawn to the reference artwork at the board's true
// 8:1 aspect: white chef hat over a gold italic SK with green leaves and a
// fork swoosh, PARADISE in large white caps over a long gold underline, then
// a gold divider and the cloche over RESTAURANT. Every text run is measured
// and fitted to its zone so nothing overlaps.
// Hand-wash mirror face: a bright reflective texture with the opposite
// wall ghosted in it (cream wallpaper above, green wainscot below), a soft
// ceiling-light reflection, and diagonal sheen streaks.
export function makeMirrorTexture() {
  return canvasTexture(512, 320, (ctx, w, h) => {
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#e9e4d4');
    base.addColorStop(.45, '#d3dcd2');
    base.addColorStop(1, '#93a89c');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    // Opposite wall reflected: cream upper wall, green wainscot, counter.
    ctx.fillStyle = 'rgba(232,220,196,.55)';
    ctx.fillRect(0, 0, w, h * .42);
    ctx.fillStyle = 'rgba(125,135,62,.5)';
    ctx.fillRect(0, h * .42, w, h * .3);
    ctx.fillStyle = 'rgba(92,74,56,.55)';
    ctx.fillRect(0, h * .72, w, h * .28);
    // Ceiling light reflection, soft and bright.
    const spot = ctx.createRadialGradient(w * .5, h * .16, 4, w * .5, h * .16, 130);
    spot.addColorStop(0, 'rgba(255,253,240,.85)');
    spot.addColorStop(1, 'rgba(255,253,240,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h * .5);
    // Diagonal sheen streaks.
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-.42);
    ctx.fillStyle = 'rgba(255,255,255,.20)';
    ctx.fillRect(-w, -34, w * 2, 52);
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.fillRect(-w, 46, w * 2, 26);
    ctx.restore();
    const random = seededRandom(7);
    for (let n = 0; n < 900; n += 1) {
      ctx.fillStyle = `rgba(255,255,255,${random() * 0.05})`;
      ctx.fillRect(random() * w, random() * h, 1.4, 1.4);
    }
  });
}

// Big stacked logo for the back wall behind the cash counter: chef hat,
// gold SK with leaves, and PARADISE over a gold underline, drawn large so
// it reads across the whole wooden panel.
export function makeCashLogoTexture() {
  return canvasTexture(1024, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textBaseline = 'middle';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fff8e9';
    ctx.lineWidth = 13;
    for (const [cx, cy, r] of [[402, 112, 62], [512, 92, 78], [622, 112, 62]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(352, 116); ctx.lineTo(368, 168); ctx.lineTo(656, 168); ctx.lineTo(672, 116);
    ctx.stroke();
    ctx.fillStyle = '#f2bd45';
    ctx.textAlign = 'center';
    ctx.font = 'italic 700 235px Georgia';
    ctx.fillText('SK', 512, 305);
    ctx.strokeStyle = '#a8d86a';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(640, 365); ctx.lineTo(740, 215); ctx.stroke();
    ctx.fillStyle = '#79b93a';
    ctx.beginPath(); ctx.ellipse(716, 238, 66, 27, -.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fce4a';
    ctx.beginPath(); ctx.ellipse(748, 310, 58, 24, .5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff9ed';
    ctx.font = '700 96px Arial';
    try { ctx.letterSpacing = '10px'; } catch { /* older canvas impls */ }
    ctx.fillText('PARADISE', 512, 448);
    try { ctx.letterSpacing = '0px'; } catch { /* older canvas impls */ }
    ctx.strokeStyle = '#eeb84b';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(242, 492); ctx.quadraticCurveTo(512, 506, 782, 488); ctx.stroke();
  });
}

export function makeNameboardTexture() {
  return canvasTexture(2048, 256, (ctx, w, h) => {
    ctx.fillStyle = '#150e08';
    ctx.fillRect(0, 0, w, h);
    ctx.textBaseline = 'middle';
    ctx.lineCap = 'round';
    const fitFont = (text, maxWidth, prefix, family, spacing = '0px') => {
      ctx.letterSpacing = spacing;
      ctx.font = `${prefix} 140px ${family}`;
      const measured = ctx.measureText(text).width;
      const size = Math.floor(140 * Math.min(1, maxWidth / measured));
      ctx.font = `${prefix} ${size}px ${family}`;
      return size;
    };

    // Chef hat over the SK monogram.
    ctx.strokeStyle = '#fff8e9';
    ctx.lineWidth = 7;
    for (const [cx, cy, r] of [[258, 76, 33], [310, 62, 41], [362, 76, 33]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(226, 78); ctx.lineTo(238, 108); ctx.lineTo(382, 108); ctx.lineTo(394, 78);
    ctx.stroke();
    ctx.fillStyle = '#f2bd45';
    ctx.textAlign = 'center';
    fitFont('SK', 300, 'italic 700', 'Georgia');
    ctx.fillText('SK', 310, 174);

    // Green leaves at the upper right of the K, on a shared stem.
    ctx.strokeStyle = '#a8d86a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(408, 174); ctx.lineTo(470, 92); ctx.stroke();
    ctx.fillStyle = '#79b93a';
    ctx.beginPath(); ctx.ellipse(440, 104, 40, 16, -.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fce4a';
    ctx.beginPath(); ctx.ellipse(464, 148, 36, 15, .5, 0, Math.PI * 2); ctx.fill();

    // Fork swoosh sweeping under the SK toward PARADISE.
    ctx.strokeStyle = '#eeb84b';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(172, 228); ctx.quadraticCurveTo(335, 250, 508, 222); ctx.stroke();
    ctx.lineWidth = 5;
    for (const ty of [202, 228, 254]) {
      ctx.beginPath(); ctx.moveTo(172, 228); ctx.lineTo(130, ty); ctx.stroke();
    }

    // PARADISE with its long gold underline.
    ctx.fillStyle = '#fff9ed';
    fitFont('PARADISE', 900, '700', 'Arial', '4px');
    ctx.fillText('PARADISE', 1062, 122);
    ctx.strokeStyle = '#eeb84b';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(625, 198); ctx.quadraticCurveTo(1062, 228, 1498, 192); ctx.stroke();

    // Gold divider, then the cloche mark.
    ctx.strokeStyle = 'rgba(238,184,75,.85)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1575, 48); ctx.lineTo(1575, 208); ctx.stroke();
    ctx.strokeStyle = '#f2bd45';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(1812, 132, 60, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1748, 132); ctx.lineTo(1876, 132); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(1728, 150); ctx.lineTo(1896, 150); ctx.stroke();
    ctx.beginPath(); ctx.arc(1812, 62, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(242,189,69,.75)';
    ctx.lineWidth = 4;
    for (const dx of [-26, 0, 26]) {
      ctx.beginPath();
      ctx.moveTo(1812 + dx, 44);
      ctx.bezierCurveTo(1812 + dx - 8, 32, 1812 + dx + 8, 24, 1812 + dx, 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff8e9';
    fitFont('RESTAURANT', 420, '700', 'Arial', '3px');
    ctx.fillText('RESTAURANT', 1812, 204);
    ctx.letterSpacing = '0px';
  });
}

export function makeSignTexture({ cash = false, tea = false } = {}) {
  return canvasTexture(2048, 384, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textBaseline = 'middle';
    if (tea) {
      ctx.fillStyle = '#f5e8ce';
      ctx.font = '700 98px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('TEA &', w / 2, 118);
      ctx.fillText('COFFEE', w / 2, 230);
      ctx.strokeStyle = '#e8b85d';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(w / 2 - 180, 300); ctx.lineTo(w / 2 + 180, 300); ctx.stroke();
      return;
    }
    if (cash) {
      // Chef-hat mark above the monogram, as in the storefront logo.
      ctx.strokeStyle = '#fff8e9';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(w / 2 - 54, 82, 31, Math.PI, 0);
      ctx.arc(w / 2 - 14, 60, 36, Math.PI, 0);
      ctx.arc(w / 2 + 28, 82, 31, Math.PI, 0);
      ctx.moveTo(w / 2 - 85, 88); ctx.lineTo(w / 2 - 76, 118); ctx.lineTo(w / 2 + 76, 118); ctx.lineTo(w / 2 + 85, 88);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd66f';
      ctx.font = 'italic 700 105px Georgia';
      ctx.fillText('SK', w / 2, 172);
      ctx.fillStyle = '#84ad45';
      ctx.beginPath(); ctx.ellipse(w / 2 + 120, 138, 34, 15, -.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff8e9';
      ctx.font = '600 52px Arial';
      ctx.letterSpacing = '8px';
      ctx.fillText('PARADISE', w / 2, 266);
      return;
    }

    // Chef hat over a big gold SK monogram with a fork swoosh, leaves, then
    // PARADISE, divider, and the cloche RESTAURANT mark (storefront sign).
    ctx.strokeStyle = '#fff7e8';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(400, 108, 52, Math.PI, 0);
    ctx.arc(452, 84, 60, Math.PI, 0);
    ctx.arc(504, 108, 52, Math.PI, 0);
    ctx.moveTo(348, 112); ctx.lineTo(362, 158); ctx.lineTo(544, 158); ctx.lineTo(556, 112);
    ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'italic 700 235px Georgia';
    ctx.textAlign = 'left';
    ctx.fillText('SK', 305, 222);
    ctx.fillStyle = '#78b738';
    ctx.beginPath(); ctx.ellipse(600, 108, 58, 27, -.65, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(622, 168, 52, 24, .55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b4db69'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(568, 210); ctx.lineTo(612, 88); ctx.stroke();
    // Fork swoosh sweeping under the SK toward PARADISE.
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(262, 298); ctx.quadraticCurveTo(620, 352, 1010, 292); ctx.stroke();
    ctx.lineWidth = 8;
    for (const [tx, ty] of [[212, 262], [224, 288], [212, 316]]) {
      ctx.beginPath(); ctx.moveTo(262, 298); ctx.lineTo(tx, ty); ctx.stroke();
    }

    ctx.fillStyle = '#fff9ed';
    ctx.font = '700 158px Arial';
    ctx.fillText('PARADISE', 770, 205);
    ctx.fillRect(1515, 72, 7, 228);

    // Cloche icon.
    ctx.strokeStyle = '#ffd34f'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.arc(1720, 190, 100, Math.PI, 0); ctx.lineTo(1820, 205); ctx.lineTo(1620, 205); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1590, 229); ctx.lineTo(1850, 229); ctx.stroke();
    ctx.beginPath(); ctx.arc(1720, 79, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 9;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(1685 + i * 35, 56); ctx.bezierCurveTo(1665 + i * 35, 30, 1710 + i * 35, 20, 1690 + i * 35, 0); ctx.stroke();
    }
    ctx.fillStyle = '#fff8e9';
    ctx.font = '700 82px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('RESTAURANT', 1720, 312);
    ctx.strokeStyle = '#fff1cf'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(365, 305); ctx.quadraticCurveTo(900, 350, 1320, 300); ctx.stroke();
  });
}

export function makeCounterSignTexture() {
  return canvasTexture(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#efe2c8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1d130b';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#b98a45';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.fillStyle = '#1d130b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 82px Arial';
    ctx.fillText('CASH COUNTER', w / 2, h / 2 + 4);
  });
}

export function makeFoodTexture(kind = 0) {
  return canvasTexture(512, 400, (ctx, w, h) => {
    const random = seededRandom(91 + kind);
    // Dark bistro backdrop with a warm spotlight, as in the photo frames.
    const g = ctx.createRadialGradient(w * .5, h * .42, 10, w * .5, h * .5, 360);
    g.addColorStop(0, '#4a2410'); g.addColorStop(1, '#140a05');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const plate = (cx, cy, rx, ry, color = '#2c130c') => {
      ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    };
    const flecks = (cx, cy, rx, ry, n, colors, sMax = 8) => {
      for (let i = 0; i < n; i += 1) {
        const a = random() * Math.PI * 2, r = Math.sqrt(random());
        ctx.fillStyle = colors[Math.floor(random() * colors.length)];
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry, 2 + random() * sMax, 1.5 + random() * (sMax * .6), random() * 3, 0, Math.PI * 2); ctx.fill();
      }
    };
    if (kind % 4 === 0) {
      // Biryani bowl: copper bowl, heaped spiced rice, egg halves, herbs.
      plate(256, 228, 178, 128, '#3b170e');
      ctx.fillStyle = '#b06a28'; ctx.beginPath(); ctx.ellipse(256, 212, 168, 118, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8b64f'; ctx.beginPath(); ctx.ellipse(256, 196, 152, 104, 0, 0, Math.PI * 2); ctx.fill();
      flecks(256, 192, 140, 92, 420, ['#f3d580', '#d99a3a', '#b96a24', '#8a4d1d'], 7);
      flecks(256, 190, 130, 84, 60, ['#5d8a2e', '#7fa843'], 5);
      for (const [ex, ey] of [[196, 158], [316, 150]]) {
        ctx.fillStyle = '#f5eee0'; ctx.beginPath(); ctx.ellipse(ex, ey, 30, 20, -.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f2b83c'; ctx.beginPath(); ctx.ellipse(ex, ey, 14, 10, -.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(214,120,60,.8)'; ctx.lineWidth = 5;
      for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(210 + i * 22, 228, 13, .3, 2.6); ctx.stroke(); }
    } else if (kind % 4 === 1) {
      // Dosa plate: steel plate, rolled golden dosa, idli, chutney bowls.
      plate(256, 212, 190, 126, '#57483a');
      plate(256, 206, 182, 118, '#8d7c68');
      ctx.save(); ctx.translate(238, 192); ctx.rotate(-.5);
      const dg = ctx.createLinearGradient(0, -70, 0, 70);
      dg.addColorStop(0, '#e8b45e'); dg.addColorStop(.6, '#c9842e'); dg.addColorStop(1, '#9a5c1c');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.moveTo(-120, 34); ctx.quadraticCurveTo(-30, -64, 128, -38); ctx.quadraticCurveTo(146, -6, 92, 22); ctx.quadraticCurveTo(-10, 62, -120, 34); ctx.fill();
      ctx.fillStyle = '#a96b24';
      for (let i = 0; i < 26; i += 1) { ctx.beginPath(); ctx.ellipse(-100 + random() * 220, -30 + random() * 70, 3 + random() * 5, 2 + random() * 3, random() * 3, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#f0cd82'; ctx.beginPath(); ctx.ellipse(118, -22, 26, 15, -.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      for (const [ix, iy] of [[168, 252], [228, 266]]) {
        ctx.fillStyle = '#f7f2e6'; ctx.beginPath(); ctx.ellipse(ix, iy, 27, 19, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(120,90,60,.35)'; ctx.beginPath(); ctx.ellipse(ix, iy + 3, 27, 19, 0, 0, Math.PI); ctx.fill();
      }
      for (const [bx, by, col] of [[338, 238, '#d86c25'], [378, 262, '#b94024'], [352, 285, '#6b9d3c']]) {
        ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.ellipse(bx, by, 21, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(bx, by - 2, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind % 4 === 2) {
      // Curry bowl: red sauce, paneer/meat chunks, cream swirl, coriander.
      plate(256, 222, 172, 122, '#241812');
      ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.ellipse(256, 208, 160, 110, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a83c14'; ctx.beginPath(); ctx.ellipse(256, 198, 148, 100, 0, 0, Math.PI * 2); ctx.fill();
      flecks(256, 196, 138, 90, 120, ['#c2521e', '#8a2c0e', '#e07a2e'], 10);
      for (let i = 0; i < 9; i += 1) {
        const a = random() * Math.PI * 2, r = Math.sqrt(random()) * .62;
        ctx.fillStyle = '#e8b64f'; ctx.beginPath(); ctx.ellipse(256 + Math.cos(a) * r * 200, 196 + Math.sin(a) * r * 130, 17, 12, random() * .8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#f5e3b8'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(250, 200, 52, .4, 3.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(262, 206, 28, 3.4, 6.1); ctx.stroke();
      flecks(256, 196, 130, 84, 40, ['#5d8a2e'], 5);
    } else {
      // Grill plate: charred strips, onion rings, lemon, green chutney.
      plate(256, 212, 186, 124, '#33241a');
      plate(256, 206, 176, 116, '#4a3320');
      for (let i = 0; i < 7; i += 1) {
        const x = 168 + i * 26 + random() * 8, y = 178 + (i % 3) * 26;
        ctx.save(); ctx.translate(x, y); ctx.rotate(-.5 + random() * .4);
        ctx.fillStyle = i % 2 ? '#9a3f16' : '#b44d1b';
        ctx.beginPath(); ctx.roundRect(-13, -42, 26, 84, 12); ctx.fill();
        ctx.strokeStyle = '#3c1c0a'; ctx.lineWidth = 4;
        for (let j = -1; j < 2; j += 1) { ctx.beginPath(); ctx.moveTo(-8, j * 22); ctx.lineTo(8, j * 22 + 4); ctx.stroke(); }
        ctx.restore();
      }
      ctx.strokeStyle = '#e8d8e8'; ctx.lineWidth = 6;
      for (const [ox, oy] of [[330, 250], [302, 268], [356, 272]]) { ctx.beginPath(); ctx.ellipse(ox, oy, 17, 11, .4, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#f2d24e'; ctx.beginPath(); ctx.moveTo(150, 262); ctx.lineTo(186, 258); ctx.lineTo(168, 282); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d8a2e'; ctx.beginPath(); ctx.ellipse(360, 196, 24, 15, .3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.beginPath(); ctx.ellipse(205, 92, 95, 19, -.2, 0, Math.PI * 2); ctx.fill();
  });
}

export function makeOrnamentTexture() {
  return canvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f3e9d2'; ctx.fillRect(0, 0, w, h);
    const random = seededRandom(7);
    ctx.fillStyle = 'rgba(185,138,69,.16)';
    for (let i = 0; i < 260; i += 1) { ctx.beginPath(); ctx.ellipse(random() * w, random() * h, 3, 5, random() * 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#b98a45'; ctx.lineWidth = 5; ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.lineWidth = 2; ctx.strokeRect(28, 28, w - 56, h - 56);
    // Cartouche corner notches.
    ctx.fillStyle = '#b98a45';
    for (const [x, y] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-13, -13, 26, 26); ctx.restore();
    }
    // Central damask medallion.
    ctx.save(); ctx.translate(w / 2, h / 2);
    ctx.strokeStyle = '#b98a45'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -120); ctx.quadraticCurveTo(52, -40, 0, 0); ctx.quadraticCurveTo(-52, -40, 0, -120); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 120); ctx.quadraticCurveTo(52, 40, 0, 0); ctx.quadraticCurveTo(-52, 40, 0, 120); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-24, 34, 0, 0); ctx.quadraticCurveTo(-24, -34, -58, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(58, 0); ctx.quadraticCurveTo(24, 34, 0, 0); ctx.quadraticCurveTo(24, -34, 58, 0); ctx.stroke();
    ctx.fillStyle = '#b98a45';
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(20, 0); ctx.lineTo(0, 26); ctx.lineTo(-20, 0); ctx.closePath(); ctx.fill();
    for (const [dx, dy] of [[0, -150], [0, 150], [-72, 0], [72, 0]]) { ctx.beginPath(); ctx.ellipse(dx, dy, 7, 12, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  });
}

export function makeSignBoardTexture(text) {
  return canvasTexture(512, 144, (ctx, w, h) => {
    ctx.fillStyle = '#f3e9d2'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1d130b'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#b98a45'; ctx.lineWidth = 2; ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.fillStyle = '#1d130b';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 56px Arial';
    ctx.fillText(text, w / 2, h / 2 + 2);
  });
}

export function makeTeaBoardTexture() {
  return canvasTexture(1024, 288, (ctx, w, h) => {
    ctx.fillStyle = '#17120e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e8b85d'; ctx.lineWidth = 3; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(330, 36); ctx.lineTo(330, h - 36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(694, 36); ctx.lineTo(694, h - 36); ctx.stroke();
    // Tea glass (left): tapered glass, amber layers, foam top.
    ctx.lineWidth = 6; ctx.strokeStyle = '#f5e8ce';
    ctx.beginPath(); ctx.moveTo(105, 62); ctx.lineTo(205, 62); ctx.lineTo(190, 224); ctx.lineTo(120, 224); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#8a4d1d'; ctx.beginPath(); ctx.moveTo(116, 118); ctx.lineTo(194, 118); ctx.lineTo(190, 224); ctx.lineTo(120, 224); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c97b3a'; ctx.beginPath(); ctx.moveTo(111, 86); ctx.lineTo(199, 86); ctx.lineTo(194, 118); ctx.lineTo(116, 118); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e2c2'; ctx.beginPath(); ctx.ellipse(155, 64, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(128, 84); ctx.lineTo(138, 210); ctx.stroke();
    // Centre words with a small cup mark.
    ctx.fillStyle = '#f5e8ce'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#f5e8ce'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(486, 66); ctx.lineTo(538, 66); ctx.lineTo(530, 92); ctx.lineTo(494, 92); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(544, 78, 11, -.9, 1.4); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(512, 100, 34, 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '700 62px Arial';
    ctx.fillText('TEA &', 512, 140);
    ctx.fillText('COFFEE', 512, 212);
    // Coffee cup on saucer (right) with latte top and steam.
    ctx.strokeStyle = '#f5e8ce'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(796, 118); ctx.lineTo(928, 118); ctx.lineTo(912, 188); ctx.lineTo(812, 188); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#b07a45'; ctx.beginPath(); ctx.ellipse(862, 122, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5e8ce'; ctx.beginPath(); ctx.ellipse(862, 122, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(934, 150, 24, -.8, 1.5); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(862, 206, 88, 15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (const sx of [838, 886]) {
      ctx.beginPath(); ctx.moveTo(sx, 96);
      ctx.bezierCurveTo(sx - 12, 78, sx + 12, 66, sx, 48); ctx.stroke();
    }
  });
}

export function createMaterials() {
  const woodMap = noiseTexture('#4c2514', '#d99a58', 11, [3, 2], true);
  const honeyMap = noiseTexture('#a86b30', '#f2c67a', 17, [2, 2], true);
  const plasterMap = noiseTexture('#d9c5a3', '#72533a', 21, [4, 2]);
  const greenMap = noiseTexture('#7d873e', '#263515', 25, [5, 2]);
  const sandMap = noiseTexture('#a77d52', '#432b18', 31, [18, 18]);
  const floorMap = makeFloorTexture();
  const wallpaperMap = makeWallpaperTexture();
  const stoneMap = makeStoneTexture();
  const standard = (color, roughness = .6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  return {
    wood: standard('#ffffff', .55, 0, { map: woodMap }),
    woodDark: standard('#2a140c', .58),
    woodSlat: standard('#65351d', .5),
    honey: standard('#ffffff', .38, 0, { map: honeyMap }),
    plaster: standard('#ffffff', .82, 0, { map: plasterMap }),
    wallpaper: standard('#ffffff', .8, 0, { map: wallpaperMap }),
    green: standard('#ffffff', .83, 0, { map: greenMap }),
    greenDark: standard('#536027', .8),
    sand: standard('#ffffff', .98, 0, { map: sandMap }),
    floor: standard('#ffffff', .85, 0, { map: floorMap }),
    stone: standard('#ffffff', .58, 0, { map: stoneMap }),
    cream: standard('#ead9bc', .62),
    creamLight: standard('#f3e7d3', .64),
    black: standard('#171616', .38, .35),
    metal: standard('#b8b5ad', .25, .85),
    brass: standard('#d7a642', .28, .72),
    gold: standard('#f0bd52', .3, .55),
    yellow: standard('#ffd248', .32, .25),
    white: standard('#fff8e9', .55),
    coffee: standard('#2a130a', .3),
    leaf: standard('#3e792f', .7, 0, { side: THREE.DoubleSide }),
    leafLight: standard('#6f993b', .68, 0, { side: THREE.DoubleSide }),
    leafDark: standard('#24512a', .74, 0, { side: THREE.DoubleSide }),
    trunk: standard('#776047', .92),
    rubber: standard('#161616', .88),
    red: standard('#b94024', .45),
    glass: new THREE.MeshPhysicalMaterial({ color: '#d9f0e9', roughness: .08, metalness: 0, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }),
    window: new THREE.MeshPhysicalMaterial({ color: '#9cb7af', roughness: .16, transparent: true, opacity: .24, depthWrite: false, side: THREE.DoubleSide }),
    led: standard('#ffd070', .35, 0, { emissive: '#ffae32', emissiveIntensity: 3.5 }),
    bulb: standard('#fff2c1', .25, 0, { emissive: '#ffd37c', emissiveIntensity: 3 }),
    sign: new THREE.MeshStandardMaterial({ map: makeNameboardTexture(), roughness: .45, emissiveMap: makeNameboardTexture(), emissive: '#ffffff', emissiveIntensity: .48, side: THREE.DoubleSide }),
    cashSign: new THREE.MeshStandardMaterial({ map: makeCashLogoTexture(), transparent: true, emissiveMap: makeCashLogoTexture(), emissive: '#ffffff', emissiveIntensity: .65 }),
    teaSign: new THREE.MeshStandardMaterial({ map: makeSignTexture({ tea: true }), transparent: true, emissiveMap: makeSignTexture({ tea: true }), emissive: '#ffffff', emissiveIntensity: .7 }),
    orderSign: new THREE.MeshStandardMaterial({ map: makeCounterSignTexture(), roughness: .6, emissiveMap: makeCounterSignTexture(), emissive: '#ffffff', emissiveIntensity: .14 }),
    ornament: new THREE.MeshStandardMaterial({ map: makeOrnamentTexture(), roughness: .55, emissiveMap: makeOrnamentTexture(), emissive: '#ffffff', emissiveIntensity: .1 }),
    teaBoard: new THREE.MeshStandardMaterial({ map: makeTeaBoardTexture(), roughness: .4, emissiveMap: makeTeaBoardTexture(), emissive: '#ffffff', emissiveIntensity: .5 }),
    mirror: new THREE.MeshStandardMaterial({ map: makeMirrorTexture(), roughness: .15, metalness: .05, emissiveMap: makeMirrorTexture(), emissive: '#ffffff', emissiveIntensity: .38 }),
    handWashBoard: new THREE.MeshStandardMaterial({ map: makeSignBoardTexture('HAND WASH'), roughness: .55, emissiveMap: makeSignBoardTexture('HAND WASH'), emissive: '#ffffff', emissiveIntensity: .12 }),
    staffOnlyBoard: new THREE.MeshStandardMaterial({ map: makeSignBoardTexture('STAFF ONLY'), roughness: .55, emissiveMap: makeSignBoardTexture('STAFF ONLY'), emissive: '#ffffff', emissiveIntensity: .12 }),
    kitchenBoard: new THREE.MeshStandardMaterial({ map: makeSignBoardTexture('KITCHEN'), roughness: .55, emissiveMap: makeSignBoardTexture('KITCHEN'), emissive: '#ffffff', emissiveIntensity: .12 }),
    storeBoard: new THREE.MeshStandardMaterial({ map: makeSignBoardTexture('STORE ROOM'), roughness: .55, emissiveMap: makeSignBoardTexture('STORE ROOM'), emissive: '#ffffff', emissiveIntensity: .12 }),
    foods: [0, 1, 2, 3].map((kind) => new THREE.MeshStandardMaterial({ map: makeFoodTexture(kind), roughness: .5, emissiveMap: makeFoodTexture(kind), emissive: '#ffffff', emissiveIntensity: .16 })),
    bottles: ['#d94525', '#f29e23', '#76a934', '#e8cc42', '#bd3629', '#40a79b', '#e97f28'].map((color) => standard(color, .27, .05)),
    pastries: ['#e5ac3f', '#f2cf63', '#c66e2c', '#f2dd9b', '#b94d31'].map((color) => standard(color, .68)),
  };
}

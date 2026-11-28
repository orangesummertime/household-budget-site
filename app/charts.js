// HomeLedger charts: small canvas charts drawn with the platform only —
// no chart library, no network. Each chart redraws on resize.

// Shorten a label with an ellipsis until it fits its slot, so bar labels
// never collide on a phone-width canvas (8 category bars in ~330px).
function fitLabel(ctx, label, maxW) {
  if (ctx.measureText(label).width <= maxW) return label;
  let s = label;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
  return s + '…';
}
function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = heightCss;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;
  if (!total) {
    ctx.fillStyle = '#e3e0d8';
    ctx.beginPath(); ctx.arc(cx, cy, outer, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b6f6a';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.fillStyle = slice.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath(); ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#20241f';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 10);
  ctx.fillStyle = '#6b6f6a';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 12);
}

export function drawBars(canvas, bars) {
  const { ctx, width, height } = setupCanvas(canvas, 210);
  const max = Math.max(...bars.map(b => b.value), 1);
  const padLeft = 8;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 24;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const slot = innerW / bars.length;
  const barW = Math.min(46, slot * 0.62);
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  bars.forEach((bar, i) => {
    const x = padLeft + slot * i + (slot - barW) / 2;
    const h = Math.max(2, (bar.value / max) * innerH);
    const y = padTop + (innerH - h);
    ctx.fillStyle = bar.color ?? '#2f6f4f';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, h, [5, 5, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#20241f';
    ctx.fillText('$' + Math.round(bar.value).toLocaleString('en-US'), x + barW / 2, y - 8);
    ctx.fillStyle = '#6b6f6a';
    ctx.fillText(fitLabel(ctx, bar.label, slot - 2), x + barW / 2, height - 8);
  });
}

export function drawTrend(canvas, points) {
  const { ctx, width, height } = setupCanvas(canvas, 180);
  const max = Math.max(...points.map(p => p.value), 1);
  const padLeft = 34;
  const padRight = 12;
  const padTop = 18;
  const padBottom = 26;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  ctx.strokeStyle = '#e3e0d8';
  ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const y = padTop + (innerH * g) / 4;
    ctx.beginPath(); ctx.moveTo(padLeft, y); ctx.lineTo(width - padRight, y); ctx.stroke();
    ctx.fillStyle = '#8a8f88';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('$' + Math.round((max * (4 - g)) / 4), padLeft - 6, y + 3);
  }
  const step = innerW / (points.length - 1);
  ctx.strokeStyle = '#2f6f4f';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = padLeft + step * i;
    const y = padTop + innerH * (1 - p.value / max);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = '#2f6f4f';
  points.forEach((p, i) => {
    const x = padLeft + step * i;
    const y = padTop + innerH * (1 - p.value / max);
    ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#6b6f6a';
  ctx.font = '11px system-ui, sans-serif';
  points.forEach((p, i) => {
    const x = padLeft + step * i;
    ctx.textAlign = i === 0 ? 'left' : i === points.length - 1 ? 'right' : 'center';
    ctx.fillText(p.label, x, height - 8);
  });
}

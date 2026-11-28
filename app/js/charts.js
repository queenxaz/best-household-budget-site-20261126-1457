// RumahBudget — hand-rolled canvas charts (no library, small first load).
// One job: draw a bar chart and a donut chart on <canvas> elements.

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 600;
  const height = canvas.clientHeight || 260;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

function shortRp(amount) {
  if (amount >= 1000000) return 'Rp ' + (amount / 1000000).toFixed(1).replace(/\.0$/, '') + ' jt';
  if (amount >= 1000) return 'Rp ' + Math.round(amount / 1000) + ' rb';
  return 'Rp ' + amount;
}

export function drawBarChart(canvas, rows) {
  const { ctx, width, height } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const padLeft = 8;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 30;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const slot = plotW / rows.length;
  const barW = Math.min(46, slot * 0.6);
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  rows.forEach((row, i) => {
    const x = padLeft + slot * i + slot / 2;
    const barH = (row.value / max) * plotH;
    const y = padTop + (plotH - barH);
    ctx.fillStyle = row.color || '#1d6b4a';
    ctx.beginPath();
    ctx.roundRect(x - barW / 2, y, barW, barH, 4);
    ctx.fill();
    ctx.fillStyle = '#22312a';
    ctx.fillText(shortRp(row.value), x, padTop - 8);
    ctx.fillStyle = '#5f6f66';
    ctx.fillText(row.label, x, height - 10);
  });
  ctx.strokeStyle = '#dfe7e1';
  ctx.beginPath();
  ctx.moveTo(padLeft, padTop + plotH);
  ctx.lineTo(width - padRight, padTop + plotH);
  ctx.stroke();
}

export function drawDonut(canvas, rows) {
  const { ctx, width, height } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const total = rows.reduce((sum, r) => sum + r.value, 0) || 1;
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 14;
  const inner = outer * 0.58;
  let angle = -Math.PI / 2;
  rows.forEach((row) => {
    const sweep = (row.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = row.color || '#1d6b4a';
    ctx.fill();
    angle += sweep;
  });
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#22312a';
  ctx.font = 'bold 17px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Total', cx, cy - 6);
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(shortRp(total), cx, cy + 16);
}

const $ = id => document.getElementById(id);
const ctx = $('canvas').getContext('2d');
const FONT = '700 15px "Baloo 2", "Segoe UI", sans-serif';

// Dữ liệu ngẫu nhiên cố định
const tao = (n, f) => Array.from({ length: n }, f);
const vetGi = tao(90, () => ({ x: Math.random() * 2 - 1, y: Math.random(), nguong: Math.random(), r: 7 + Math.random() * 10 }));
const hatMuoi = tao(40, () => ({ x: Math.random(), y: Math.random() }));
const oxy = tao(9, () => ({ x: Math.random(), y: Math.random() }));
let S = {};

function duongDinh() {   // hình chiếc đinh
  ctx.beginPath();
  ctx.moveTo(234, 92); ctx.lineTo(286, 92); ctx.lineTo(286, 110); ctx.lineTo(274, 110);
  ctx.lineTo(274, 390); ctx.lineTo(260, 424); ctx.lineTo(246, 390); ctx.lineTo(246, 110);
  ctx.lineTo(234, 110); ctx.closePath();
}

function tinhToan() {
  const o2 = $('o2').checked, h2o = $('h2o').checked;
  const salt = +$('salt').value, temp = +$('temp').value, day = +$('day').value;

  // Chỉ gỉ khi có đủ O2 và H2O
  const rate = (o2 && h2o) ? 2 * (1 + 0.08 * salt) * Math.pow(2, (temp - 25) / 10) : 0;
  const mass = rate * day;
  const pct = 100 * (1 - Math.exp(-mass / 60));
  const lvl = rate === 0 ? 'Không gỉ' : rate < 2 ? 'Chậm' : rate < 6 ? 'Trung bình' : 'Nhanh';

  let kl;
  if (!o2 && !h2o) kl = 'Thiếu cả oxy và nước: sắt không bị ăn mòn.';
  else if (!o2) kl = 'Thiếu oxy: không có phản ứng khử O₂ nên sắt không gỉ.';
  else if (!h2o) kl = 'Thiếu nước: không có chất điện li để ion di chuyển nên sắt không gỉ.';
  else {
    kl = 'Đủ O₂ và H₂O nên sắt bị ăn mòn điện hóa.';
    if (salt > 0) kl += ' Muối làm dung dịch dẫn điện tốt hơn nên gỉ nhanh hơn.';
    if (temp > 25) kl += ' Nhiệt độ cao làm phản ứng nhanh hơn.';
    else if (temp < 25) kl += ' Nhiệt độ thấp làm phản ứng chậm hơn.';
  }

  S = { o2, h2o, salt, temp, pct };
  $('saltVal').textContent = salt;
  $('tempVal').textContent = temp;
  $('dayVal').textContent = day;
  $('rate').textContent = rate.toFixed(2);
  $('mass').textContent = mass.toFixed(1);
  $('pct').textContent = pct.toFixed(0);
  $('lvl').textContent = lvl;
  $('conclusion').textContent = kl;
  ve();
}

function ve() {
  const { o2, h2o, salt, temp, pct } = S;
  ctx.fillStyle = '#141a26'; ctx.fillRect(0, 0, 520, 520);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.font = FONT;

  // Cốc
  ctx.strokeStyle = 'rgba(230,235,240,.8)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(100, 60); ctx.lineTo(100, 480); ctx.lineTo(420, 480); ctx.lineTo(420, 60); ctx.stroke();

  // Nước (đổi màu theo nhiệt độ), hạt muối
  const yNuoc = 210;
  if (h2o) {
    const t = (temp - 5) / 55;
    const r = Math.round(127 + 103 * t), g = Math.round(179 - 39 * t), b = Math.round(213 - 103 * t);
    ctx.fillStyle = `rgba(${r},${g},${b},.45)`; ctx.fillRect(102, yNuoc, 316, 268);
    ctx.strokeStyle = `rgba(${r},${g},${b},.95)`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(102, yNuoc); ctx.lineTo(418, yNuoc); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < Math.round(salt / 35 * 40); i++)
      ctx.fillRect(112 + hatMuoi[i].x * 296, yNuoc + 14 + hatMuoi[i].y * 246, 5, 5);
  }

  // Phân tử O2
  if (o2) {
    ctx.fillStyle = 'rgba(244,239,230,.85)'; ctx.font = '700 14px "Baloo 2", sans-serif';
    oxy.forEach((o, i) => {
      let x = 112 + o.x * 296; if (Math.abs(x - 260) < 36) x += x < 260 ? -40 : 40;
      const y = h2o ? (i < 5 ? 80 + o.y * 115 : 230 + o.y * 240) : 80 + o.y * 390;
      ctx.fillText('O₂', x, y);
    });
    ctx.font = FONT;
  }

  // Đinh sắt
  duongDinh();
  const gr = ctx.createLinearGradient(234, 0, 286, 0);
  gr.addColorStop(0, '#aeb6be'); gr.addColorStop(.45, '#eef1f4'); gr.addColorStop(1, '#98a1aa');
  ctx.fillStyle = gr; ctx.fill();

  // Vết gỉ (cắt theo hình đinh)
  ctx.save(); duongDinh(); ctx.clip();
  const f = pct / 100;
  vetGi.forEach(v => {
    if (v.nguong < f) {
      const k = Math.min(1, (f - v.nguong) * 4);
      const cx = 260 + v.x * 14, cy = 96 + v.y * 322, r = v.r * k;
      if (r < 0.5) return;
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, '#6b2a0c'); rg.addColorStop(.65, '#a8421a'); rg.addColorStop(1, 'rgba(168,66,26,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    }
  });
  ctx.restore();
  duongDinh(); ctx.lineWidth = 3; ctx.strokeStyle = '#0f1720'; ctx.stroke();

  // Chú thích
  ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  ctx.fillText('Bề mặt kim loại', 260, 30);
  ctx.beginPath(); ctx.moveTo(260, 44); ctx.lineTo(260, 84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(254, 76); ctx.lineTo(260, 86); ctx.lineTo(266, 76); ctx.stroke();

  ctx.fillStyle = 'rgba(244,239,230,.9)';
  ctx.fillText(`O₂: ${o2 ? 'có' : 'không'}  |  H₂O: ${h2o ? 'có' : 'không'}  |  Muối: ${salt} g/L  |  ${temp} °C`, 260, 502);
}

['o2', 'h2o', 'salt', 'temp', 'day'].forEach(id => $(id).addEventListener('input', tinhToan));
$('btnReset').onclick = () => {
  dungChay();
  $('o2').checked = true; $('h2o').checked = true;
  $('salt').value = 0; $('temp').value = 25; $('day').value = 15;
  tinhToan();
};
$('btnHD').onclick = () => $('guide').classList.toggle('show');

// Nút Chạy: tự tăng thời gian
const SL = 'day', BUOC = 1;
let timer = null;
function dungChay() { clearInterval(timer); timer = null; $('btnPlay').textContent = '▶ Chạy'; }
$('btnPlay').onclick = () => {
  const s = $(SL);
  if (timer) return dungChay();
  if (+s.value >= +s.max) s.value = s.min;
  $('btnPlay').textContent = '⏸ Dừng';
  timer = setInterval(() => {
    if (+s.value >= +s.max) return dungChay();
    s.value = Math.min(+s.max, +s.value + BUOC);
    s.dispatchEvent(new Event('input'));
  }, 250);
};

tinhToan();
if (document.fonts) document.fonts.ready.then(ve);
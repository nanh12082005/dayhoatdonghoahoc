const $ = id => document.getElementById(id);
const ctx = $('canvas').getContext('2d');
const FONT = '700 15px "Baloo 2", "Segoe UI", sans-serif';
const heSo = { none: 0, son: 0.9, dau: 0.8, kem: 0.95 };
const mauPhu = { son: '#2a6f97', dau: '#d9b84a', kem: '#a9c6e0' };
const tenPhu = { none: 'Không có lớp phủ', son: 'Sơn', dau: 'Dầu mỡ', kem: 'Mạ kẽm' };
const vetGi = Array.from({ length: 90 }, () => ({ x: Math.random() * 2 - 1, y: Math.random(), nguong: Math.random(), r: 7 + Math.random() * 10 }));
let S = {};

function duongDinh() {
  ctx.beginPath();
  ctx.moveTo(234, 92); ctx.lineTo(286, 92); ctx.lineTo(286, 110); ctx.lineTo(274, 110);
  ctx.lineTo(274, 390); ctx.lineTo(260, 424); ctx.lineTo(246, 390); ctx.lineTo(246, 110);
  ctx.lineTo(234, 110); ctx.closePath();
}

function tinhToan() {
  const bp = $('bienPhap').value, dayPhu = +$('dayPhu').value, xuoc = +$('xuoc').value, ngay = +$('ngay').value;

  // Lớp phủ càng dày càng bảo vệ tốt (tăng dần rồi bão hòa)
  let baoVe = heSo[bp] * (1 - Math.exp(-dayPhu / 30));
  // Sơn, dầu mỡ chỉ che chắn nên xước làm mất bảo vệ.
  // Kẽm bảo vệ điện hóa nên vẫn bảo vệ sắt dù bị xước.
  if (bp === 'son' || bp === 'dau') baoVe *= Math.max(0, 1 - 0.25 * xuoc);

  const tocDo = 2 * (1 - baoVe);
  const khoiLuong = tocDo * ngay;
  const pct = 100 * (1 - Math.exp(-khoiLuong / 60));

  let kl;
  if (bp === 'none') kl = 'Không có lớp phủ: sắt tiếp xúc trực tiếp với O₂ và H₂O nên gỉ nhanh.';
  else if (dayPhu === 0) kl = 'Lớp phủ dày 0 µm nên chưa bảo vệ được sắt.';
  else if (bp === 'kem') kl = 'Kẽm hoạt động hơn sắt nên bị ăn mòn thay sắt, vẫn bảo vệ được khi bị xước.';
  else if (xuoc > 0) kl = 'Vết xước làm lộ sắt ra ngoài nên lớp phủ giảm tác dụng, gỉ bắt đầu từ chỗ xước.';
  else kl = 'Lớp phủ ngăn sắt tiếp xúc với O₂ và H₂O nên gỉ chậm.';

  S = { bp, dayPhu, xuoc, pct };
  $('dayVal').textContent = dayPhu;
  $('xuocVal').textContent = xuoc;
  $('ngayVal').textContent = ngay;
  $('bv').textContent = (baoVe * 100).toFixed(0);
  $('rate').textContent = tocDo.toFixed(2);
  $('mass').textContent = khoiLuong.toFixed(1);
  $('pct').textContent = pct.toFixed(0);
  $('conclusion').textContent = kl;
  ve();
}

function veGi(f, vitri) {
  vetGi.forEach((v, i) => {
    if (v.nguong >= f) return;
    const k = Math.min(1, (f - v.nguong) * 4);
    const [cx, cy, r0] = vitri(v, i), r = r0 * k;
    if (r < 0.5) return;
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, '#6b2a0c'); rg.addColorStop(.65, '#a8421a'); rg.addColorStop(1, 'rgba(168,66,26,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  });
}

function ve() {
  const { bp, dayPhu, xuoc, pct } = S;
  ctx.fillStyle = '#141a26'; ctx.fillRect(0, 0, 520, 520);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.font = FONT; ctx.lineJoin = 'round';

  const co = bp !== 'none' && dayPhu > 0;
  const th = 3 + dayPhu / 100 * 12;                       // độ dày lớp phủ trên hình

  if (co) { duongDinh(); ctx.lineWidth = th * 2; ctx.strokeStyle = mauPhu[bp]; ctx.stroke(); }

  duongDinh();
  const gr = ctx.createLinearGradient(234, 0, 286, 0);
  gr.addColorStop(0, '#aeb6be'); gr.addColorStop(.45, '#eef1f4'); gr.addColorStop(1, '#98a1aa');
  ctx.fillStyle = gr; ctx.fill();
  if (co) { duongDinh(); ctx.globalAlpha = .55; ctx.fillStyle = mauPhu[bp]; ctx.fill(); ctx.globalAlpha = 1; }

  const f = pct / 100;
  const ys = Array.from({ length: xuoc }, (_, i) => 150 + i * 58);
  const taiXuoc = (bp === 'son' || bp === 'dau') && xuoc > 0;

  if (!taiXuoc) {                                          // gỉ lan trên thân đinh
    ctx.save(); duongDinh(); ctx.clip();
    veGi(f, v => [260 + v.x * 14, 96 + v.y * 322, v.r]);
    ctx.restore();
  }
  duongDinh(); ctx.lineWidth = 3; ctx.strokeStyle = '#0f1720'; ctx.stroke();

  ys.forEach(y => {                                        // vết xước: lộ kim loại ra ngoài
    ctx.save(); ctx.translate(260, y); ctx.rotate(-0.12);
    const w = 14 + (co ? th : 0);
    ctx.fillStyle = '#eef1f4'; ctx.fillRect(-w, -5, 2 * w, 10);
    ctx.strokeStyle = '#0f1720'; ctx.lineWidth = 2; ctx.strokeRect(-w, -5, 2 * w, 10);
    ctx.restore();
  });
  if (taiXuoc) veGi(f, (v, i) => [260 + v.x * (14 + th * .6), ys[i % ys.length] + (v.y - .5) * 10, v.r * .8]);

  // Chú thích
  ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
  ctx.fillText('Bề mặt kim loại', 260, 30);
  ctx.beginPath(); ctx.moveTo(260, 44); ctx.lineTo(260, 78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(254, 70); ctx.lineTo(260, 80); ctx.lineTo(266, 70); ctx.stroke();

  if (co) {
    ctx.fillStyle = mauPhu[bp]; ctx.strokeStyle = mauPhu[bp]; ctx.textAlign = 'left';
    ctx.fillText('Lớp phủ: ' + tenPhu[bp], 28, 250);
    ctx.beginPath(); ctx.moveTo(165, 250); ctx.lineTo(246 - th, 250); ctx.stroke();
  }
  if (xuoc > 0) {
    ctx.fillStyle = '#ff9b9b'; ctx.strokeStyle = '#ff9b9b'; ctx.textAlign = 'left';
    ctx.fillText('Vết xước', 390, 150);
    ctx.beginPath(); ctx.moveTo(386, 150); ctx.lineTo(274 + th + 2, 150); ctx.stroke();
  }
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(244,239,230,.9)';
  ctx.fillText(`${tenPhu[bp]}${bp !== 'none' ? ', dày ' + dayPhu + ' µm' : ''}  |  ${xuoc} vết xước`, 260, 502);
}

['bienPhap', 'dayPhu', 'xuoc', 'ngay'].forEach(id => $(id).addEventListener('input', tinhToan));
$('btnReset').onclick = () => {
  dungChay();
  $('bienPhap').value = 'none'; $('dayPhu').value = 50; $('xuoc').value = 0; $('ngay').value = 15;
  tinhToan();
};
$('btnHD').onclick = () => $('guide').classList.toggle('show');

// Nút Chạy: tự tăng thời gian
const SL = 'ngay', BUOC = 1;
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
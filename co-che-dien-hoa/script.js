const $ = id => document.getElementById(id);
const ctx = $('canvas').getContext('2d');
const FONT = '700 15px "Baloo 2", "Segoe UI", sans-serif';

// E: thế điện cực chuẩn (V), M: khối lượng mol (g/mol), n: số electron nhường
const KL = {
  Mg: { E: -2.37, M: 24.3,  n: 2, mau: '#d3d7da' },
  Al: { E: -1.66, M: 27.0,  n: 3, mau: '#dde2e6' },
  Zn: { E: -0.76, M: 65.4,  n: 2, mau: '#a9b4c2' },
  Fe: { E: -0.44, M: 55.8,  n: 2, mau: '#8f959b' },
  Cu: { E:  0.34, M: 63.5,  n: 2, mau: '#c77b4a' },
  Ag: { E:  0.80, M: 107.9, n: 1, mau: '#e9ecef' }
};
const SUP = ['', '⁺', '²⁺', '³⁺'];
let kq = { a: 'Fe', c: 'Zn', k1: 'Fe', k2: 'Zn', I: 0, m: 0, ok: true };

function tinhToan() {
  const k1 = $('kl1').value, k2 = $('kl2').value, muoi = +$('muoi').value, gio = +$('gio').value;
  $('muoiVal').textContent = muoi; $('gioVal').textContent = gio;
  if (k1 === k2) {
    kq = { a: k1, c: k2, k1, k2, I: 0, m: 0, ok: false };
    ['anot', 'catot', 'cuongDo', 'khoiLuong'].forEach(id => $(id).textContent = '–');
    $('conclusion').textContent = 'Hãy chọn hai kim loại khác nhau.';
    return;
  }
  // Kim loại hoạt động hơn (E nhỏ hơn) là anot
  const a = KL[k1].E < KL[k2].E ? k1 : k2, c = a === k1 ? k2 : k1;
  const I = 20 * Math.abs(KL[k1].E - KL[k2].E) * (0.2 + 0.8 * muoi / 35);     // mA
  const m = KL[a].M * I * gio * 3600 / (KL[a].n * 96500);                      // mg (Faraday)

  let kl = a + ' đứng trước ' + c + ' trong dãy hoạt động hóa học nên ' + a + ' hoạt động hơn: ' +
           a + ' là anot và bị ăn mòn, ' + c + ' là catot và được bảo vệ.';
  if (c === 'Fe') kl += ' Sắt được bảo vệ khi nối với ' + a + '.';
  if (a === 'Fe') kl += ' Sắt bị ăn mòn nhanh hơn khi tiếp xúc với ' + c + '.';

  $('anot').textContent = a; $('catot').textContent = c;
  $('cuongDo').textContent = I.toFixed(1); $('khoiLuong').textContent = m.toFixed(1);
  $('conclusion').textContent = kl;
  kq = { a, c, k1, k2, I, m, ok: true };
}

const XA = 150, XC = 370, WIRE = 116, TOP = 210, EH = 180, SOL = 240, EW = 48;
let t = 0;

function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function viTriDay(s, x1, x2) {          // điểm trên dây: đi lên, đi ngang, đi xuống
  const L1 = TOP - WIRE, L2 = Math.abs(x2 - x1), L3 = L1, h = x2 > x1 ? 1 : -1;
  s = s % (L1 + L2 + L3);
  if (s < L1) return [x1, TOP - s];
  if (s < L1 + L2) return [x1 + h * (s - L1), WIRE];
  return [x2, WIRE + (s - L1 - L2)];
}
function pill(cx, cy, text, color) {
  ctx.font = '800 15px "Baloo 2", sans-serif';
  const w = ctx.measureText(text).width + 22;
  rr(cx - w / 2, cy - 13, w, 26, 13);
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0f1720'; ctx.stroke();
  ctx.fillStyle = '#10181f'; ctx.textAlign = 'center'; ctx.fillText(text, cx, cy + 1);
}
function dienCuc(x, ten, laAnot, er) {
  let w = EW;
  if (laAnot) {                          // anot nhỏ dần khi bị ăn mòn
    w = EW * (1 - 0.45 * er);
    ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(244,239,230,.55)'; ctx.lineWidth = 2;
    ctx.strokeRect(x - EW / 2, TOP, EW, EH); ctx.setLineDash([]);
  }
  ctx.fillStyle = KL[ten].mau; ctx.fillRect(x - w / 2, TOP, w, EH);
  ctx.strokeStyle = '#0f1720'; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, TOP, w, EH);
  ctx.font = '800 24px "Baloo 2", sans-serif'; ctx.fillStyle = '#10181f'; ctx.textAlign = 'center';
  ctx.fillText(ten, x, TOP + 90);
}

function ve() {
  ctx.fillStyle = '#141a26'; ctx.fillRect(0, 0, 520, 510);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';

  // Thanh dãy hoạt động hóa học (anot sáng vàng, catot sáng xanh)
  ['Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag'].forEach((k, i) => {
    const x = 12 + i * 83, laA = kq.ok && k === kq.a, laC = kq.ok && k === kq.c;
    rr(x, 14, 76, 34, 12);
    ctx.fillStyle = laA ? '#ffd166' : laC ? '#7bc4ff' : '#2b3d52';
    ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0f1720'; ctx.stroke();
    ctx.fillStyle = (laA || laC) ? '#10181f' : '#e6ebf0';
    ctx.font = '800 16px "Baloo 2", sans-serif'; ctx.fillText(k, x + 38, 32);
  });
  ctx.strokeStyle = 'rgba(244,239,230,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(12, 64); ctx.lineTo(505, 64);
  ctx.moveTo(497, 58); ctx.lineTo(505, 64); ctx.lineTo(497, 70); ctx.stroke();
  ctx.fillStyle = 'rgba(244,239,230,.85)'; ctx.font = '600 13px "Baloo 2", sans-serif';
  ctx.fillText('Mức độ hoạt động hóa học giảm dần', 260, 80);

  // Dung dịch muối
  ctx.fillStyle = 'rgba(127,179,213,.38)'; ctx.fillRect(30, SOL, 460, 170);
  ctx.strokeStyle = 'rgba(127,179,213,.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(30, SOL); ctx.lineTo(490, SOL); ctx.stroke();
  ctx.font = '600 14px "Baloo 2", sans-serif'; ctx.fillStyle = 'rgba(244,239,230,.8)'; ctx.textAlign = 'right';
  ctx.fillText('Dung dịch muối NaCl', 484, 398);
  ctx.textAlign = 'center';

  if (!kq.ok) {
    dienCuc(XA, kq.k1, false, 0); dienCuc(XC, kq.k2, false, 0);
    ctx.font = FONT; ctx.fillStyle = '#ffd166'; ctx.fillText('Hãy chọn hai kim loại khác nhau', 260, 150);
    return;
  }
  const xA = kq.a === kq.k1 ? XA : XC, xC = kq.a === kq.k1 ? XC : XA;
  const er = Math.min(1, Math.sqrt(kq.m / 1500));

  // Dây dẫn
  ctx.strokeStyle = '#e6ebf0'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(XA, TOP); ctx.lineTo(XA, WIRE); ctx.lineTo(XC, WIRE); ctx.lineTo(XC, TOP); ctx.stroke();
  ctx.font = '600 14px "Baloo 2", sans-serif'; ctx.fillStyle = '#e6ebf0';
  ctx.fillText('Dây dẫn (e⁻ chạy từ anot sang catot)', 260, 98);

  // Điện cực: kim loại thứ nhất bên trái, thứ hai bên phải
  dienCuc(XA, kq.k1, kq.a === kq.k1, er);
  dienCuc(XC, kq.k2, kq.a === kq.k2, er);
  pill(xA, TOP - 34, 'ANOT', '#ff9b9b');
  pill(xC, TOP - 34, 'CATOT', '#7bc4ff');

  // Electron chạy trong dây (nhiều và nhanh hơn khi dòng lớn)
  const soE = Math.min(14, Math.round(kq.I / 3) + 2);
  for (let i = 0; i < soE; i++) {
    const s = t * (1 + kq.I / 20) + i * (420 / soE);
    const [x, y] = viTriDay(s, xA, xC);
    ctx.fillStyle = '#8fd0ff'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#0f1720'; ctx.stroke();
  }

  // Ion kim loại tan ra từ anot
  const dir = xC > xA ? 1 : -1, nIon = Math.min(8, Math.round(kq.I / 4) + 1);
  ctx.fillStyle = '#e8a13d';
  for (let i = 0; i < nIon; i++) {
    const p = (t * 0.01 + i / 8) % 1;
    ctx.globalAlpha = 1 - p;
    ctx.beginPath(); ctx.arc(xA + dir * (EW / 2 + 8 + p * 70), SOL + 30 + (i * 22) % 130, 6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const sup = SUP[KL[kq.a].n];
  ctx.font = '700 14px "Baloo 2", sans-serif'; ctx.fillStyle = '#ffc46b'; ctx.textAlign = dir > 0 ? 'left' : 'right';
  ctx.fillText(kq.a + sup + ' tan ra', xA + dir * (EW / 2 + 12), SOL + 14);

  // Phương trình
  ctx.textAlign = 'left'; ctx.font = '700 15px "Baloo 2", sans-serif';
  ctx.fillStyle = '#ff9b9b'; ctx.fillText('Anot (oxi hóa):  ' + kq.a + ' → ' + kq.a + sup + ' + ' + KL[kq.a].n + 'e⁻', 30, 440);
  ctx.fillStyle = '#8fd0ff'; ctx.fillText('Catot (khử):  O₂ + 2H₂O + 4e⁻ → 4OH⁻', 30, 468);
}
function chay() { t += 1.5; ve(); requestAnimationFrame(chay); }

['kl1', 'kl2', 'muoi', 'gio'].forEach(id => $(id).addEventListener('input', tinhToan));
$('btnReset').onclick = () => { dungChay(); $('kl1').value = 'Fe'; $('kl2').value = 'Zn'; $('muoi').value = 10; $('gio').value = 10; tinhToan(); };
$('btnHD').onclick = () => $('guide').classList.toggle('show');

// Nút Chạy: tự tăng thời gian
const SL = 'gio', BUOC = 2;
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
chay();
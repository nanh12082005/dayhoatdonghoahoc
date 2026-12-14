const $ = id => document.getElementById(id);
const ctx = $('canvas').getContext('2d');
const FONT = '700 15px "Baloo 2", "Segoe UI", sans-serif';

// ---------- Dữ liệu ----------
const DAY  = ['Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag'];          // hoạt động giảm dần (không tính H)
const FULL = ['Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'H', 'Cu', 'Ag'];     // dãy đầy đủ, có H
const KIEM = ['Na', 'Ca'];                                                // phản ứng với nước ở điều kiện thường
const HT  = { Na: 1, Ca: 2, Mg: 2, Al: 3, Zn: 2, Fe: 2, Cu: 2, Ag: 1 };   // hóa trị trong muối tạo thành
const HD  = { Na: 2, Ca: 1.2, Mg: 1, Al: 0.8, Zn: 0.55, Fe: 0.3, Cu: 0.15, Ag: 0.1 };   // độ hoạt động tương đối
const MAU = { Na: '#e6e9ec', Ca: '#cfd3d6', Mg: '#d3d7da', Al: '#dde2e6', Zn: '#a9b4c2', Fe: '#8f959b', Cu: '#c77b4a', Ag: '#e9ecef' };
const BAM = { Al: '#cfd6dc', Zn: '#a9b4c2', Fe: '#5d6165', Cu: '#b8602e', Ag: '#dfe3e6' };
const MAUCHU = { Al: 'trắng bạc', Zn: 'xám', Fe: 'xám đen', Cu: 'đỏ', Ag: 'trắng xám' };
const DD = {
  H2O:     { ten: 'Nước', mau: '170,200,224', a: 0.22 },
  HCl:     { ten: 'Axit HCl loãng', mau: '170,200,224', a: 0.25 },
  Al2SO43: { ten: 'Dung dịch Al₂(SO₄)₃', M: 'Al', an: 'SO4', mau: '170,200,224', a: 0.25 },
  ZnSO4:   { ten: 'Dung dịch ZnSO₄', M: 'Zn', an: 'SO4', mau: '170,200,224', a: 0.25 },
  FeSO4:   { ten: 'Dung dịch FeSO₄', M: 'Fe', an: 'SO4', mau: '150,205,150', a: 0.4 },
  CuSO4:   { ten: 'Dung dịch CuSO₄', M: 'Cu', an: 'SO4', mau: '60,150,220', a: 0.55 },
  AgNO3:   { ten: 'Dung dịch AgNO₃', M: 'Ag', an: 'NO3', mau: '170,200,224', a: 0.25 }
};
const PT_NUOC = { Na: '2Na + 2H₂O → 2NaOH + H₂↑', Ca: 'Ca + 2H₂O → Ca(OH)₂ + H₂↑' };
const PT_AXIT = { Na: '2Na + 2HCl → 2NaCl + H₂↑', Ca: 'Ca + 2HCl → CaCl₂ + H₂↑', Mg: 'Mg + 2HCl → MgCl₂ + H₂↑',
                  Al: '2Al + 6HCl → 2AlCl₃ + 3H₂↑', Zn: 'Zn + 2HCl → ZnCl₂ + H₂↑', Fe: 'Fe + 2HCl → FeCl₂ + H₂↑' };
let S = { x: 'Zn', id: 'HCl', loai: 'axit', xay: true, p: 0, toc: 0, nd: 10 }, bong = [];

// ---------- Quy tắc phản ứng ----------
function xayRa(x, id) {                          // trả về 'nuoc' | 'axit' | 'muoi' | null
  const d = DD[id], ix = DAY.indexOf(x);
  if (id === 'H2O') return KIEM.includes(x) ? 'nuoc' : null;
  if (id === 'HCl') return ix <= DAY.indexOf('Fe') ? 'axit' : null;          // đứng trước H
  if (KIEM.includes(x)) return 'nuoc';                                       // Na, Ca phản ứng với nước trong dung dịch trước
  if (x === d.M) return null;
  return ix < DAY.indexOf(d.M) ? 'muoi' : null;                              // đứng trước thì đẩy được kim loại đứng sau
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
function muoi(k, an) {                           // công thức muối của kim loại k
  const a = HT[k];
  if (an === 'SO4') return a === 2 ? k + 'SO₄' : a === 1 ? k + '₂SO₄' : k + '₂(SO₄)₃';
  return a === 1 ? k + 'NO₃' : k + '(NO₃)' + SUB[a];
}
const ucln = (a, b) => b ? ucln(b, a % b) : a;
function phuongTrinh(x, id, loai) {
  if (loai === 'nuoc') return PT_NUOC[x];
  if (loai === 'axit') return PT_AXIT[x];
  const d = DD[id], a = HT[x], b = HT[d.M], L = a * b / ucln(a, b);
  const kx = (x === 'Al' && d.an === 'SO4') ? 2 : 1, km = (d.M === 'Al' && d.an === 'SO4') ? 2 : 1;
  const c = n => n === 1 ? '' : n;
  return c(L / a) + x + ' + ' + c(L / b / km) + muoi(d.M, d.an) + ' → ' +
         c(L / a / kx) + muoi(x, d.an) + ' + ' + c(L / b) + d.M;
}

// ---------- Tính toán ----------
function tinhToan() {
  const x = $('kl').value, id = $('dd').value, nd = +$('nd').value, ph = +$('ph').value, d = DD[id];
  $('nd').disabled = id === 'H2O';
  const loai = xayRa(x, id), xay = !!loai;
  const toc = xay ? HD[x] * (id === 'H2O' ? 1.3 : 0.3 + nd / 10) : 0;
  const p = 1 - Math.exp(-toc * ph / 6);

  let nx;
  if (id === 'H2O')
    nx = xay ? x + ' hoạt động rất mạnh nên phản ứng với nước ở điều kiện thường, giải phóng khí H₂.'
             : x + ' không phản ứng với nước ở điều kiện thường.';
  else if (id === 'HCl')
    nx = xay ? x + ' đứng trước H trong dãy hoạt động hóa học nên phản ứng với axit, giải phóng khí H₂.'
             : x + ' đứng sau H nên không phản ứng với dung dịch axit HCl.';
  else if (KIEM.includes(x))
    nx = x + ' hoạt động rất mạnh nên phản ứng với nước trong dung dịch trước, giải phóng khí H₂ và không đẩy được ' + d.M + ' ra khỏi dung dịch muối.';
  else if (x === d.M) nx = 'Thanh kim loại và muối cùng là ' + x + ' nên không có phản ứng.';
  else nx = xay ? x + ' đứng trước ' + d.M + ' trong dãy hoạt động hóa học nên đẩy được ' + d.M + ' ra khỏi dung dịch muối.'
                : x + ' đứng sau ' + d.M + ' nên không đẩy được ' + d.M + ' ra khỏi dung dịch muối.';

  let hien;
  if (!xay) hien = 'Không có hiện tượng. ';
  else if (loai === 'muoi') hien = 'Có lớp ' + d.M + ' màu ' + MAUCHU[d.M] + ' bám vào thanh ' + x + ', thanh tan dần' +
                                   (id === 'CuSO4' ? '; màu xanh của dung dịch nhạt dần. ' : '. ');
  else hien = 'Có bọt khí H₂ thoát ra, thanh ' + x + ' tan dần' + (KIEM.includes(x) ? ' rất nhanh' : '') + '. ';

  S = { x, id, loai, xay, p, toc, nd };
  $('ndVal').textContent = nd; $('phVal').textContent = ph;
  $('xay').textContent = xay ? 'Có' : 'Không';
  $('tienDo').textContent = (p * 100).toFixed(0);
  $('tan').textContent = (100 * p).toFixed(1);          // giả sử thanh nặng 100 mg
  $('toc').textContent = toc.toFixed(2);
  $('conclusion').textContent = hien + nx;
  $('eq').textContent = xay ? phuongTrinh(x, id, loai) : 'Không xảy ra phản ứng';
}

// ---------- Vẽ ----------
function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function ve() {
  const d = DD[S.id];
  ctx.fillStyle = '#141a26'; ctx.fillRect(0, 0, 520, 500);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

  // Thanh dãy hoạt động hóa học (kim loại đang chọn sáng vàng, kim loại trong muối hoặc H sáng xanh)
  FULL.forEach((k, i) => {
    const x = 8 + i * 57.5, laThanh = k === S.x, laMuoi = k === d.M || (k === 'H' && S.id === 'HCl');
    rr(x, 14, 52, 34, 11);
    ctx.fillStyle = laThanh ? '#ffd166' : laMuoi ? '#7bc4ff' : k === 'H' ? '#3a4a5c' : '#2b3d52';
    ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0f1720'; ctx.stroke();
    ctx.fillStyle = (laThanh || laMuoi) ? '#10181f' : '#e6ebf0';
    ctx.font = '800 16px "Baloo 2", sans-serif'; ctx.fillText(k, x + 26, 32);
  });
  ctx.strokeStyle = 'rgba(244,239,230,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(8, 66); ctx.lineTo(510, 66);
  ctx.moveTo(502, 60); ctx.lineTo(510, 66); ctx.lineTo(502, 72); ctx.stroke();
  ctx.fillStyle = 'rgba(244,239,230,.85)'; ctx.font = '600 13px "Baloo 2", sans-serif';
  ctx.fillText('Mức độ hoạt động hóa học giảm dần', 260, 84);

  // Cốc và dung dịch
  const L = 130, R = 390, B = 450, LQ = 215;
  const alpha = S.id === 'CuSO4' ? d.a * (1 - 0.75 * (S.xay ? S.p : 0)) : d.a;
  ctx.fillStyle = `rgba(${d.mau},${alpha})`; ctx.fillRect(L + 2, LQ, R - L - 4, B - LQ - 2);
  ctx.strokeStyle = `rgba(${d.mau},.9)`; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(L + 2, LQ); ctx.lineTo(R - 2, LQ); ctx.stroke();
  ctx.strokeStyle = 'rgba(230,235,240,.85)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(L, 120); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.lineTo(R, 120); ctx.stroke();

  // Thanh kim loại: nhỏ dần khi tan, có lớp kim loại bám khi đẩy kim loại khỏi muối
  const sx = 260, w = 34 * (1 - 0.7 * S.p);
  ctx.fillStyle = MAU[S.x]; ctx.fillRect(sx - w / 2, 150, w, 250);
  if (S.xay && S.loai === 'muoi') {
    ctx.globalAlpha = Math.min(1, S.p * 1.4); ctx.fillStyle = BAM[d.M];
    ctx.fillRect(sx - w / 2 - 4, LQ, w + 8, 400 - LQ); ctx.globalAlpha = 1;
  }
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#0f1720'; ctx.strokeRect(sx - w / 2, 150, w, 250);

  // Bọt khí H₂ (nhiều hơn khi tốc độ lớn)
  const khi = S.xay && (S.loai === 'axit' || S.loai === 'nuoc');
  if (khi && S.p > 0.01 && Math.random() < Math.min(0.8, S.toc * 0.3))
    bong.push({ x: sx + (Math.random() - 0.5) * w, y: 395, r: 2.5 + Math.random() * 3 });
  bong.forEach(b => { b.y -= 1.4 + b.r * 0.2; b.x += Math.sin(b.y / 9) * 0.6; });
  bong = bong.filter(b => b.y > LQ);
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.85)';
  bong.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.stroke(); });
  ctx.font = FONT;
  if (bong.length) { ctx.fillStyle = '#fff'; ctx.fillText('H₂↑', 335, 195); }

  ctx.fillStyle = '#ffd166'; ctx.fillText('Thanh ' + S.x, sx, 132);
  ctx.fillStyle = 'rgba(244,239,230,.9)';
  ctx.fillText(d.ten + (S.id === 'H2O' ? '' : ', ' + S.nd + '%'), 260, 478);
}
function chay() { ve(); requestAnimationFrame(chay); }

// ---------- Dự đoán trước, kiểm chứng sau ----------
let dung = 0, tong = 0;
function duDoan(co) {
  const ok = co === S.xay; tong++; if (ok) dung++;
  $('duKq').textContent = (ok ? 'Đúng rồi! ' : 'Chưa đúng. ') + 'Hãy đọc kết quả bên dưới và giải thích vì sao. (Đã đoán đúng ' + dung + '/' + tong + ' lần)';
}
$('duCo').onclick = () => duDoan(true);
$('duKhong').onclick = () => duDoan(false);
['kl', 'dd'].forEach(i => $(i).addEventListener('input', () => { $('duKq').textContent = ''; }));

// ---------- Bước 2: xếp dãy ----------
const GOIY = [
  'Kim loại phản ứng mạnh nhất với nước: hãy so sánh tốc độ phản ứng của Na và Ca với nước.',
  'So sánh Na và Ca: cho từng kim loại vào nước và xem tốc độ phản ứng.',
  'Ca phản ứng với nước, còn Mg thì không.',
  'Cho Mg vào dung dịch Al₂(SO₄)₃ và xem có phản ứng không.',
  'Cho Al vào dung dịch ZnSO₄.',
  'Cho Zn vào dung dịch FeSO₄.',
  'Cho Fe vào dung dịch HCl: kim loại nào phản ứng với axit thì đứng trước H.',
  'Cho Cu vào dung dịch HCl: Cu có phản ứng không?',
  'Cho Cu vào dung dịch AgNO₃.'
];
let pool = FULL.slice().sort(() => Math.random() - 0.5), picks = [], kiemTra = false;

function renderXep() {
  $('pool').innerHTML = '';
  pool.forEach(k => {
    const b = document.createElement('button');
    b.className = 'chip' + (k === 'H' ? ' h' : '') + (picks.includes(k) ? ' used' : '');
    b.textContent = k;
    b.onclick = () => { picks.push(k); kiemTra = false; renderXep(); };
    $('pool').appendChild(b);
  });
  const sl = $('slots'); sl.innerHTML = '';
  if (!picks.length) sl.innerHTML = '<span class="hint">Bấm các kim loại ở trên, từ mạnh nhất đến yếu nhất…</span>';
  picks.forEach((k, i) => {
    if (i) { const g = document.createElement('span'); g.className = 'gt'; g.textContent = '>'; sl.appendChild(g); }
    const b = document.createElement('button');
    b.className = 'chip' + (kiemTra ? (k === FULL[i] ? ' ok' : ' bad') : '');
    b.textContent = k;
    b.onclick = () => { picks.splice(i, 1); kiemTra = false; $('xepFb').textContent = ''; renderXep(); };
    sl.appendChild(b);
  });
}
$('xepKT').onclick = () => {
  if (picks.length < FULL.length) { $('xepFb').textContent = 'Hãy xếp đủ ' + FULL.length + ' phần tử (đã xếp ' + picks.length + '/' + FULL.length + ').'; return; }
  kiemTra = true;
  const dungVT = picks.filter((k, i) => k === FULL[i]).length;
  $('xepFb').textContent = dungVT === FULL.length
    ? 'Chính xác! Dãy hoạt động hóa học: ' + FULL.join(' > ') + '. Kim loại đứng trước đẩy được kim loại đứng sau ra khỏi dung dịch muối; đứng trước H thì phản ứng với axit.'
    : 'Đúng ' + dungVT + '/' + FULL.length + ' vị trí. Hãy xem lại các ô màu đỏ và làm thêm thí nghiệm ở Bước 1 (bấm “Gợi ý” nếu cần).';
  renderXep();
};
$('xepGY').onclick = () => {
  let i = picks.findIndex((k, j) => k !== FULL[j]);
  if (i < 0) i = picks.length;
  $('xepFb').textContent = i >= FULL.length ? 'Bạn đã xếp đúng hết, hãy bấm Kiểm tra.' : 'Gợi ý: ' + GOIY[i];
};
$('xepXoa').onclick = () => { picks = []; kiemTra = false; $('xepFb').textContent = ''; pool = FULL.slice().sort(() => Math.random() - 0.5); renderXep(); };

// ---------- Điều khiển ----------
['kl', 'dd', 'nd', 'ph'].forEach(id => $(id).addEventListener('input', tinhToan));
$('btnReset').onclick = () => { dungChay(); $('kl').value = 'Zn'; $('dd').value = 'HCl'; $('nd').value = 10; $('ph').value = 10; $('duKq').textContent = ''; tinhToan(); };
$('btnHD').onclick = () => $('guide').classList.toggle('show');

// Nút Chạy: tự tăng thời gian
const SL = 'ph', BUOC = 1;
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
renderXep();
chay();
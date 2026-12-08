/* =====================================================================
 * Escáner de documentos profesional (estilo CamScanner / Adobe Scan):
 * cámara en vivo con detección de la hoja y captura automática →
 * ajuste de esquinas con lupa → perspectiva con proporción real →
 * enderezado del texto → quitar sombras → filtros (Color mágico, etc.) →
 * nitidez → varias páginas → PDF con texto buscable (OCR) → subir.
 * Todo se procesa en el celular; no usa servidores externos.
 * ===================================================================== */

document.head.insertAdjacentHTML('beforeend', `<style>
#scan{position:fixed;inset:0;z-index:90;background:#0b0d10;color:#f3f4f6;display:flex;flex-direction:column;animation:fade .2s}
#scan .sc-top{display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;border-bottom:1px solid #1f242c}
#scan .sc-top h3{flex:1;font-size:16px;font-weight:600;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#scan .sc-side{width:88px;display:flex;gap:6px;align-items:center}
#scan .sc-side.r{justify-content:flex-end}
#scan .sc-x{width:40px;height:40px;border-radius:10px;border:0;background:#1a1f27;color:#e5e7eb;display:grid;place-items:center;flex-shrink:0}
#scan .sc-x.on{background:#facc15;color:#1a1305}
#scan .sc-x .ti{font-size:20px}
#scan .sc-main{flex:1;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:16px}
#scan .sc-bar{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;padding:14px 14px calc(14px + env(safe-area-inset-bottom));border-top:1px solid #1f242c;background:#0f1217}
#scan .sc-btn{display:inline-flex;align-items:center;gap:7px;border:1px solid #2a313b;background:#161b22;color:#e5e7eb;border-radius:12px;padding:11px 15px;font-size:14px;font-weight:500}
#scan .sc-btn .ti{font-size:19px}
#scan .sc-btn.p{background:#2563eb;border-color:#2563eb;color:#fff}
#scan .sc-btn.g{background:linear-gradient(135deg,#d4af5f,#b8892f);border-color:transparent;color:#1a1305}
#scan .sc-hint{color:#9aa3af;font-size:13px;text-align:center;max-width:320px;line-height:1.6}
#scan .sc-pill{display:inline-flex;align-items:center;gap:5px;border:1px solid #2a313b;background:#161b22;color:#9aa3af;border-radius:999px;padding:8px 12px;font-size:12.5px;font-weight:600;white-space:nowrap}
#scan .sc-pill .ti{font-size:16px}
#scan .sc-pill.on{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
.sc-shutter{position:relative;width:84px;height:84px;border-radius:50%;border:4px solid #fff;background:transparent;display:grid;place-items:center;transition:transform .15s}
.sc-shutter:active{transform:scale(.93)}
.sc-shutter span{width:66px;height:66px;border-radius:50%;background:#fff}
.sc-ring{position:absolute;inset:-9px;width:calc(100% + 18px);height:calc(100% + 18px);transform:rotate(-90deg);pointer-events:none}
.sc-ring circle{fill:none;stroke:#22c55e;stroke-width:5;stroke-linecap:round;stroke-dasharray:295.3;stroke-dashoffset:295.3;transition:stroke-dashoffset .12s linear}
.sc-cam{position:relative}
.sc-cam video{display:block;border-radius:12px;background:#000}
.sc-cam svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.sc-flash{position:absolute;inset:0;border-radius:12px;background:#fff;opacity:0;pointer-events:none}
.sc-flash.on{animation:scFlash .4s ease-out}
@keyframes scFlash{0%{opacity:.85}100%{opacity:0}}
.sc-tip{position:absolute;left:50%;top:26px;transform:translateX(-50%);z-index:3;background:rgba(0,0,0,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;font-size:13.5px;font-weight:500;padding:8px 15px;border-radius:999px;white-space:nowrap;transition:background .25s}
.sc-tip.ok{background:rgba(22,163,74,.9)}
.sc-stage{position:relative;touch-action:none;user-select:none;-webkit-user-select:none}
.sc-stage canvas{display:block;border-radius:6px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
.sc-stage svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.sc-loupe{position:absolute;width:112px;height:112px;border-radius:50%;border:3px solid #fff;box-shadow:0 8px 30px rgba(0,0,0,.6);pointer-events:none;display:none;overflow:hidden;background:#000}
.sc-loupe canvas{width:100%;height:100%;box-shadow:none;border-radius:0}
.sc-filtros{display:flex;gap:10px;overflow-x:auto;padding:2px;max-width:100%}
.sc-f{flex:0 0 auto;width:62px;text-align:center;font-size:11.5px;color:#9aa3af;border:0;background:none}
.sc-f img{width:62px;height:82px;object-fit:cover;border-radius:9px;border:2px solid transparent;display:block;margin-bottom:5px;background:#1a1f27}
.sc-f.on{color:#fff;font-weight:600}.sc-f.on img{border-color:#3b82f6}
.sc-pages{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:14px;width:100%;max-width:720px;align-self:flex-start;overflow-y:auto;max-height:100%;padding:4px}
.sc-pg{position:relative;background:#161b22;border-radius:12px;padding:8px;animation:calUp .35s both}
.sc-pg img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:7px;display:block;background:#fff}
.sc-pg .n{position:absolute;top:12px;left:12px;background:rgba(0,0,0,.7);color:#fff;font-size:11px;font-weight:600;border-radius:8px;padding:2px 8px}
.sc-pg .acc{display:flex;justify-content:space-between;margin-top:6px}
.sc-pg .acc button{border:0;background:#222832;color:#d1d5db;border-radius:8px;width:32px;height:30px;display:grid;place-items:center}
.sc-pg .acc button.del{color:#f87171}
.sc-busy{position:absolute;inset:0;background:rgba(11,13,16,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:5;font-size:14px;color:#d1d5db;text-align:center;padding:20px}
.sc-spin{width:42px;height:42px;border-radius:50%;border:3px solid #2a313b;border-top-color:#3b82f6;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.sc-name{background:#161b22;border:1px solid #2a313b;color:#f3f4f6;border-radius:10px;padding:10px 12px;font-size:14px;min-width:0;flex:1;max-width:320px}
</style>`);

const ESC = { sol: null, pages: [], src: null, quad: null, plano: null, stream: null, loop: 0, live: null, crudo: null, estable: 0, fallos: 0 };
(function () {
  let p = {}; try { p = JSON.parse(localStorage.getItem('escPrefs') || '{}'); } catch (e) {}
  ESC.filtro = p.filtro || 'magico'; ESC.auto = p.auto !== false; ESC.ocr = p.ocr !== false;
})();
function escPrefs() { try { localStorage.setItem('escPrefs', JSON.stringify({ filtro: ESC.filtro, auto: ESC.auto, ocr: ESC.ocr })); } catch (e) {} }

function escHTML(titulo, main, bar, izq, der) {
  let el = $('scan');
  if (!el) { el = document.createElement('div'); el.id = 'scan'; document.body.appendChild(el); }
  el.innerHTML = `<div class="sc-top"><div class="sc-side">${izq || `<button class="sc-x" onclick="cerrarEscaner()" aria-label="Cerrar"><i class="ti ti-x"></i></button>`}</div>
    <h3>${titulo}</h3><div class="sc-side r">${der || ''}</div></div>
    <div class="sc-main" id="scMain">${main}</div><div class="sc-bar">${bar}</div>`;
}
function escOcupado(txt) {
  const m = $('scMain'); if (!m) return;
  escLibre();
  const d = document.createElement('div'); d.className = 'sc-busy'; d.id = 'scBusy';
  d.innerHTML = `<div class="sc-spin"></div><div>${txt}</div>`; m.appendChild(d);
}
function escAviso(txt) { const b = $('scBusy'); if (b) b.lastChild.textContent = txt; }
function escLibre() { const b = $('scBusy'); if (b) b.remove(); }
const escEspera = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)));

function abrirEscaner(solId) { ESC.sol = solId; ESC.pages = []; escCaptura(); }
function cerrarEscaner() {
  if (ESC.pages.length && !confirm('¿Salir del escáner? Se perderán las páginas escaneadas.')) return;
  escParar(); ESC.pages = []; const el = $('scan'); if (el) el.remove();
}

/* =====================================================================
 * 1. Cámara en vivo con detección y captura automática
 * ===================================================================== */
const ESC_ESPERA = 1100;      // ms que el documento debe estar quieto para la captura automática

async function escCaptura() {
  escParar();
  const n = ESC.pages.length;
  escHTML('Escanear', `
    <div class="sc-cam" id="scCamBox" style="display:none"><video id="scVideo" playsinline muted autoplay></video><svg id="scLive"></svg><div class="sc-flash" id="scFlash"></div></div>
    <div class="sc-tip" id="scTip">Iniciando cámara…</div>
    <input type="file" id="scCam" accept="image/*" capture="environment" style="display:none" onchange="escArchivo(this.files[0]);this.value=''">
    <input type="file" id="scGal" accept="image/*" style="display:none" onchange="escArchivo(this.files[0]);this.value=''">`,
    `<button class="sc-btn" onclick="$('scGal').click()"><i class="ti ti-photo"></i>Galería</button>
     <button class="sc-shutter" onclick="escDisparar()" aria-label="Tomar foto"><svg class="sc-ring" viewBox="0 0 100 100"><circle id="scRing" cx="50" cy="50" r="47"/></svg><span></span></button>
     ${n ? `<button class="sc-btn p" onclick="escParar();escPaginas()"><i class="ti ti-files"></i>Listo (${n})</button>`
         : `<button class="sc-btn" onclick="$('scCam').click()" aria-label="Cámara del sistema (máxima resolución)"><i class="ti ti-camera"></i>Cámara</button>`}`,
    '', `<button class="sc-x" id="scTorch" style="display:none" onclick="escLinterna()" aria-label="Linterna"><i class="ti ti-bolt"></i></button>
     <button class="sc-pill ${ESC.auto ? 'on' : ''}" id="scAuto" onclick="escAutoToggle()" aria-label="Captura automática"><i class="ti ti-wand"></i>Auto</button>`);

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return escSinCamara();
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } } });
  } catch (e) { return escSinCamara(); }
  const v = $('scVideo');
  if (!v) { stream.getTracks().forEach(t => t.stop()); return; }
  ESC.stream = stream; ESC.live = ESC.crudo = null; ESC.estable = 0; ESC.fallos = 0; ESC.capturando = false; ESC.tAnt = 0;
  v.srcObject = stream;
  try { await v.play(); } catch (e) {}
  if (v.readyState < 2) await new Promise(r => { v.onloadeddata = r; setTimeout(r, 3000); });
  if (!$('scVideo') || ESC.stream !== stream) return;
  if (!v.videoWidth) { escParar(); return escSinCamara(); }
  const track = stream.getVideoTracks()[0];
  try { await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) {}
  try { const caps = track.getCapabilities && track.getCapabilities(); if (caps && caps.torch) $('scTorch').style.display = ''; } catch (e) {}
  $('scCamBox').style.display = ''; escTamCamara();
  escBucle();
}

/** Si el navegador no permite la cámara en vivo, se usa la cámara del sistema. */
function escSinCamara() {
  const m = $('scMain'); if (!m) return;
  const n = ESC.pages.length;
  const tip = $('scTip'); if (tip) tip.remove();
  const box = $('scCamBox'); if (box) box.remove();
  const a = $('scAuto'); if (a) a.style.display = 'none';
  m.insertAdjacentHTML('afterbegin', `<div style="display:flex;flex-direction:column;align-items:center;gap:22px">
      <div style="width:120px;height:150px;border:2px dashed #3b4452;border-radius:14px;display:grid;place-items:center;color:#4b5563"><i class="ti ti-file-text" style="font-size:54px"></i></div>
      <div class="sc-hint">Coloca el documento sobre una superficie <b>oscura</b>, con buena luz. La app detecta la hoja, quita las sombras y la endereza sola.</div>
      ${n ? `<div class="sc-hint" style="color:#93c5fd">${n} página${n > 1 ? 's' : ''} escaneada${n > 1 ? 's' : ''}</div>` : ''}</div>`);
}

function escTamCamara() {
  const v = $('scVideo'), m = $('scMain'); if (!v || !m || !v.videoWidth) return;
  const vw = v.videoWidth, vh = v.videoHeight, k = Math.min((m.clientWidth - 8) / vw, (m.clientHeight - 8) / vh);
  v.style.width = Math.round(vw * k) + 'px'; v.style.height = Math.round(vh * k) + 'px';
  $('scLive').setAttribute('viewBox', `0 0 ${vw} ${vh}`); ESC.camK = k;
}
window.addEventListener('resize', () => { if (ESC.stream) escTamCamara(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (ESC.stream) { escParar(); ESC.pausada = true; } }
  else if (ESC.pausada) { ESC.pausada = false; if ($('scVideo')) escCaptura(); }
});

function escParar() {
  clearTimeout(ESC.loop); ESC.loop = 0;
  if (ESC.stream) { ESC.stream.getTracks().forEach(t => t.stop()); ESC.stream = null; }
  ESC.live = ESC.crudo = null; ESC.estable = 0; ESC.linterna = false;
}
function escLinterna() {
  if (!ESC.stream) return;
  ESC.linterna = !ESC.linterna;
  ESC.stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: ESC.linterna }] }).catch(() => {});
  const b = $('scTorch'); if (b) b.classList.toggle('on', ESC.linterna);
}
function escAutoToggle() {
  ESC.auto = !ESC.auto; escPrefs(); ESC.estable = 0;
  const b = $('scAuto'); if (b) b.classList.toggle('on', ESC.auto);
  toast(ESC.auto ? 'Captura automática activada' : 'Captura automática desactivada');
}

function escBucle() {
  const v = $('scVideo'); if (!v || !ESC.stream) return;
  if (!ESC.capturando && v.readyState >= 2 && v.videoWidth) {
    const t = performance.now(), dt = ESC.tAnt ? Math.min(300, t - ESC.tAnt) : 0; ESC.tAnt = t;
    escLive(escDetectar(v, v.videoWidth, v.videoHeight, 200), dt, v.videoWidth, v.videoHeight);
  }
  ESC.loop = setTimeout(escBucle, 80);
}

function escLive(r, dt, vw, vh) {
  const diag = Math.hypot(vw, vh), tip = $('scTip'), svg = $('scLive'); if (!svg) return;
  let chico = false;
  if (r.ok) {
    ESC.fallos = 0;
    const mov = ESC.crudo ? Math.max(...r.q.map((p, i) => Math.hypot(p[0] - ESC.crudo[i][0], p[1] - ESC.crudo[i][1]))) / diag : 1;
    ESC.crudo = r.q;
    ESC.live = ESC.live ? ESC.live.map((p, i) => [p[0] * .4 + r.q[i][0] * .6, p[1] * .4 + r.q[i][1] * .6]) : r.q;
    chico = r.frac < .2;
    ESC.estable = (mov < .02 && !chico) ? ESC.estable + dt : 0;
  } else {
    if (++ESC.fallos > 4) ESC.live = ESC.crudo = null;
    ESC.estable = 0;
  }
  const prog = ESC.auto ? Math.min(1, ESC.estable / ESC_ESPERA) : 0;
  const ring = $('scRing'); if (ring) ring.style.strokeDashoffset = (295.3 * (1 - prog)).toFixed(1);
  if (tip) {
    let t = 'Buscando el documento…', ok = false;
    if (ESC.live) {
      if (chico) t = 'Acércate un poco más';
      else if (!ESC.auto) { t = 'Documento detectado · toca el botón'; ok = true; }
      else if (prog > 0) { t = 'No te muevas…'; ok = true; }
      else t = 'Mantén el celular quieto';
    }
    if (tip.textContent !== t) tip.textContent = t;
    tip.classList.toggle('ok', ok);
  }
  if (!ESC.live) { svg.innerHTML = ''; return; }
  const q = ESC.live, k = ESC.camK || 1, col = (prog > 0 || (!ESC.auto && !chico)) ? '#22c55e' : '#3b82f6';
  svg.innerHTML = `<polygon points="${q.map(p => p.join(',')).join(' ')}" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="${(3 / k).toFixed(1)}" stroke-linejoin="round"/>
    ${q.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${(7 / k).toFixed(1)}" fill="#fff" stroke="${col}" stroke-width="${(3 / k).toFixed(1)}"/>`).join('')}`;
  if (ESC.auto && prog >= 1) escDisparar();
}

async function escDisparar() {
  const v = $('scVideo');
  if (!ESC.stream || !v || !v.videoWidth) { const c = $('scCam'); if (c) c.click(); return; }
  if (ESC.capturando) return; ESC.capturando = true;
  const f = $('scFlash'); if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  try { navigator.vibrate && navigator.vibrate(25); } catch (e) {}
  const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext('2d').drawImage(v, 0, 0);
  const vivo = ESC.live && ESC.live.map(p => p.slice());
  escParar();
  await new Promise(r => setTimeout(r, 160));
  escOcupado('Detectando el documento…'); await escEspera();
  const r = escDetectar(c, c.width, c.height, 360);
  ESC.src = c; ESC.quad = r.ok ? r.q : (vivo || r.q); ESC.capturando = false;
  escAjustar();
}

async function escArchivo(file) {
  if (!file) return;
  escParar();
  escOcupado('Detectando el documento…'); await escEspera();
  try {
    const img = await escCargarImagen(file);
    const MAX = 3000, k = Math.min(1, MAX / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    ESC.src = c; ESC.quad = escDetectar(c, c.width, c.height, 360).q;
    escAjustar();
  } catch (e) { escLibre(); toast('No se pudo leer la imagen', true); }
}
function escCargarImagen(file) {
  return new Promise((ok, ko) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = ko; i.src = u; });
}

/* =====================================================================
 * Utilidades de imagen
 * ===================================================================== */
/** Desenfoque de caja rápido (separable, con sumas acumuladas). */
function escBlur(a, W, H, r) {
  if (r < 1) return a;
  const t = new Float32Array(W * H), o = new Float32Array(W * H), d = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    const f = y * W; let s = 0;
    for (let x = -r; x <= r; x++) s += a[f + Math.min(W - 1, Math.max(0, x))];
    for (let x = 0; x < W; x++) { t[f + x] = s / d; s += a[f + Math.min(W - 1, x + r + 1)] - a[f + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < W; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[Math.min(H - 1, Math.max(0, y)) * W + x];
    for (let y = 0; y < H; y++) { o[y * W + x] = s / d; s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x]; }
  }
  return o;
}
/** Máximo local (dilatación): borra el texto oscuro para quedarse con el papel. */
function escMax(a, W, H, r) {
  const t = new Float32Array(W * H), o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let m = 0; for (let k = Math.max(0, x - r), e = Math.min(W - 1, x + r); k <= e; k++) if (a[y * W + k] > m) m = a[y * W + k];
    t[y * W + x] = m;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let m = 0; for (let k = Math.max(0, y - r), e = Math.min(H - 1, y + r); k <= e; k++) if (t[k * W + x] > m) m = t[k * W + x];
    o[y * W + x] = m;
  }
  return o;
}
function escPercentil(L, p) {
  const h = new Uint32Array(256), n = L.length; for (let i = 0; i < n; i++) h[Math.max(0, Math.min(255, L[i] | 0))]++;
  let acc = 0; const lim = n * p; for (let i = 0; i < 256; i++) { acc += h[i]; if (acc >= lim) return i; } return 255;
}

/* =====================================================================
 * Detección de la hoja
 * Busca la zona clara más grande, toma su contorno y ajusta una recta a
 * cada lado para obtener esquinas precisas. Devuelve {ok, q:[TL,TR,BR,BL], frac}.
 * ===================================================================== */
function escDetectar(fuente, sw, sh, W) {
  W = W || 320; if (sw === undefined) { sw = fuente.width; sh = fuente.height; }
  const k = W / sw, H = Math.max(8, Math.round(sh * k)), n = W * H;
  const t = escDetectar.c || (escDetectar.c = document.createElement('canvas'));
  t.width = W; t.height = H;
  const tx = t.getContext('2d', { willReadFrequently: true }); tx.drawImage(fuente, 0, 0, W, H);
  const d = tx.getImageData(0, 0, W, H).data;
  let g = new Float32Array(n);
  for (let i = 0; i < n; i++) g[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114;
  g = escBlur(escBlur(g, W, H, 2), W, H, 2);
  const defecto = { ok: false, q: escCuadroDefecto({ width: sw, height: sh }), frac: 0 };

  // Umbral de Otsu
  const hist = new Array(256).fill(0); for (let i = 0; i < n; i++) hist[Math.min(255, g[i] | 0)]++;
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, thr = 128;
  for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = n - wB; if (!wF) break;
    sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > best) { best = v; thr = i; } }

  // Componente clara más grande
  const lab = new Int32Array(n), pila = new Int32Array(n);
  let mejor = -1, mejorArea = 0, id = 0;
  for (let i = 0; i < n; i++) {
    if (lab[i] || g[i] <= thr) continue;
    id++; let top = 0, area = 0; pila[top++] = i; lab[i] = id;
    while (top) { const p = pila[--top]; area++; const x = p % W, y = (p / W) | 0;
      if (x > 0 && !lab[p - 1] && g[p - 1] > thr) { lab[p - 1] = id; pila[top++] = p - 1; }
      if (x < W - 1 && !lab[p + 1] && g[p + 1] > thr) { lab[p + 1] = id; pila[top++] = p + 1; }
      if (y > 0 && !lab[p - W] && g[p - W] > thr) { lab[p - W] = id; pila[top++] = p - W; }
      if (y < H - 1 && !lab[p + W] && g[p + W] > thr) { lab[p + W] = id; pila[top++] = p + W; } }
    if (area > mejorArea) { mejorArea = area; mejor = id; }
  }
  if (mejor < 0 || mejorArea / n < .08 || mejorArea / n > .98) return defecto;

  // Contorno y esquinas iniciales
  const bx = [], by = [];
  let tl, tr, br, bl, vtl = 1e9, vtr = -1e9, vbr = -1e9, vbl = 1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (lab[i] !== mejor) continue;
    if (x === 0 || y === 0 || x === W - 1 || y === H - 1 || lab[i - 1] !== mejor || lab[i + 1] !== mejor || lab[i - W] !== mejor || lab[i + W] !== mejor) {
      const px = x + .5, py = y + .5; bx.push(px); by.push(py);
      if (px + py < vtl) { vtl = px + py; tl = [px, py]; } if (px + py > vbr) { vbr = px + py; br = [px, py]; }
      if (px - py > vtr) { vtr = px - py; tr = [px, py]; } if (px - py < vbl) { vbl = px - py; bl = [px, py]; }
    }
  }
  const q0 = [tl, tr, br, bl], diag = Math.hypot(W, H), tol = diag * .035, lineas = [];
  // Ajuste de una recta por lado (mínimos cuadrados totales)
  for (let s = 0; s < 4; s++) {
    const a = q0[s], b = q0[(s + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, c = 0;
    for (let j = 0; j < bx.length; j++) {
      const px = bx[j] - a[0], py = by[j] - a[1], tt = (px * ux + py * uy) / L;
      if (tt < .1 || tt > .9 || Math.abs(px * uy - py * ux) > tol) continue;
      sx += bx[j]; sy += by[j]; sxx += bx[j] * bx[j]; syy += by[j] * by[j]; sxy += bx[j] * by[j]; c++;
    }
    if (c < 6) { lineas.push({ px: a[0], py: a[1], dx: ux, dy: uy }); continue; }
    const mx = sx / c, my = sy / c, cxx = sxx / c - mx * mx, cyy = syy / c - my * my, cxy = sxy / c - mx * my;
    const ang = .5 * Math.atan2(2 * cxy, cxx - cyy);
    lineas.push({ px: mx, py: my, dx: Math.cos(ang), dy: Math.sin(ang) });
  }
  let q = q0.map((p, i) => {
    const A = lineas[(i + 3) % 4], B = lineas[i], den = A.dx * B.dy - A.dy * B.dx;
    if (Math.abs(den) < 1e-6) return p;
    const tt = ((B.px - A.px) * B.dy - (B.py - A.py) * B.dx) / den, x = A.px + tt * A.dx, y = A.py + tt * A.dy;
    return Math.hypot(x - p[0], y - p[1]) > diag * .08 ? p : [Math.min(W, Math.max(0, x)), Math.min(H, Math.max(0, y))];
  });
  // Refinamiento por bordes: en cada lado busca el salto de brillo hoja → fondo (funciona aunque haya sombra)
  const gx = new Float32Array(n), gy = new Float32Array(n);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    gx[i] = (g[i - W + 1] + 2 * g[i + 1] + g[i + W + 1]) - (g[i - W - 1] + 2 * g[i - 1] + g[i + W - 1]);
    gy[i] = (g[i + W - 1] + 2 * g[i + W] + g[i + W + 1]) - (g[i - W - 1] + 2 * g[i - W] + g[i - W + 1]);
  }
  let apoyo = 1;
  for (let ronda = 0; ronda < 2; ronda++) {
    const nuevas = [], rango = diag * (ronda ? .025 : .06);
    apoyo = 1;
    for (let s = 0; s < 4; s++) {
      const a = q[s], b = q[(s + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      const nx = uy, ny = -ux, ptsx = [], ptsy = [], M = 32;
      for (let m = 1; m < M; m++) {
        const tt = .06 + .88 * m / M, cx = a[0] + (b[0] - a[0]) * tt, cy = a[1] + (b[1] - a[1]) * tt;
        let mejorS = -1, mejorV = 0;
        for (let st = -rango; st <= rango; st += .5) {
          const x = Math.round(cx + nx * st), y = Math.round(cy + ny * st);
          if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
          const i = y * W + x, v = -(gx[i] * nx + gy[i] * ny);
          if (v > mejorV) { mejorV = v; mejorS = st; }
        }
        if (mejorV > 40) { ptsx.push(cx + nx * mejorS); ptsy.push(cy + ny * mejorS); }
      }
      apoyo = Math.min(apoyo, ptsx.length / (M - 1));
      let lin = lineas[s];
      for (let it = 0; it < 3 && ptsx.length >= 6; it++) {
        let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0; const c = ptsx.length;
        for (let j = 0; j < c; j++) { sx += ptsx[j]; sy += ptsy[j]; sxx += ptsx[j] ** 2; syy += ptsy[j] ** 2; sxy += ptsx[j] * ptsy[j]; }
        const mx = sx / c, my = sy / c, ang = .5 * Math.atan2(2 * (sxy / c - mx * my), (sxx / c - mx * mx) - (syy / c - my * my));
        lin = { px: mx, py: my, dx: Math.cos(ang), dy: Math.sin(ang) };
        const res = ptsx.map((x, j) => Math.abs((x - lin.px) * lin.dy - (ptsy[j] - lin.py) * lin.dx));
        const lim = Math.max(1, [...res].sort((p, q2) => p - q2)[Math.floor(res.length * .7)] * 2);
        const kx = [], ky = []; res.forEach((r, j) => { if (r <= lim) { kx.push(ptsx[j]); ky.push(ptsy[j]); } });
        if (kx.length === ptsx.length || kx.length < 6) break;
        ptsx.length = 0; ptsy.length = 0; ptsx.push(...kx); ptsy.push(...ky);
      }
      nuevas.push(lin);
    }
    const q2 = q.map((p, i) => {
      const A = nuevas[(i + 3) % 4], B = nuevas[i], den = A.dx * B.dy - A.dy * B.dx;
      if (Math.abs(den) < 1e-6) return p;
      const tt = ((B.px - A.px) * B.dy - (B.py - A.py) * B.dx) / den, x = A.px + tt * A.dx, y = A.py + tt * A.dy;
      return Math.hypot(x - p[0], y - p[1]) > diag * .1 ? p : [Math.min(W, Math.max(0, x)), Math.min(H, Math.max(0, y))];
    });
    if (escConvexo(q2)) q = q2;
  }
  const area = escArea(q), frac = area / n, convexo = escConvexo(q);
  if (!convexo || frac < .08) return defecto;
  const relleno = mejorArea / Math.max(1, area);
  const ok = frac >= .12 && frac <= .97 && apoyo >= .5 && relleno > .7 && relleno < 1.15;
  q = q.map(p => [Math.min(sw, Math.max(0, p[0] / k)), Math.min(sh, Math.max(0, p[1] / k))]);
  return { ok, q, frac };
}
function escCuadroDefecto(c) { const mx = c.width * .07, my = c.height * .07; return [[mx, my], [c.width - mx, my], [c.width - mx, c.height - my], [mx, c.height - my]]; }
function escArea(q) { let a = 0; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; a += q[i][0] * q[j][1] - q[j][0] * q[i][1]; } return Math.abs(a) / 2; }
function escConvexo(q) {
  let s = 0;
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4];
    const z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(z) < 1e-6) return false;
    const sg = Math.sign(z); if (!s) s = sg; else if (sg !== s) return false; }
  return true;
}

/* =====================================================================
 * 2. Ajustar esquinas
 * ===================================================================== */
function escAjustar() {
  escHTML('Ajusta los bordes', `
    <div class="sc-stage" id="scStage"><canvas id="scCanvas"></canvas><svg id="scSvg"></svg><div class="sc-loupe" id="scLoupe"><canvas id="scLoupeC" width="224" height="224"></canvas></div></div>`,
    `<button class="sc-btn" onclick="escRotar()"><i class="ti ti-rotate-clockwise"></i>Girar</button>
     <button class="sc-btn" onclick="escAutoBordes()"><i class="ti ti-scan"></i>Auto</button>
     <button class="sc-btn" onclick="ESC.quad=[[0,0],[ESC.src.width,0],[ESC.src.width,ESC.src.height],[0,ESC.src.height]];escDibujarQuad()"><i class="ti ti-maximize"></i>Todo</button>
     <button class="sc-btn p" onclick="escRecortar()">Siguiente<i class="ti ti-arrow-right"></i></button>`,
    `<button class="sc-x" onclick="escCaptura()" aria-label="Volver"><i class="ti ti-arrow-left"></i></button>`);
  const main = $('scMain'), c = $('scCanvas'), src = ESC.src;
  const k = Math.min((main.clientWidth - 32) / src.width, (main.clientHeight - 32) / src.height);
  c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
  c.style.width = Math.round(src.width * k) + 'px'; c.style.height = Math.round(src.height * k) + 'px';
  ESC.plano = k;
  $('scSvg').setAttribute('viewBox', `0 0 ${src.width} ${src.height}`);
  escDibujarQuad(); escArrastre();
}
function escAutoBordes() {
  const r = escDetectar(ESC.src, ESC.src.width, ESC.src.height, 360);
  ESC.quad = r.q; escDibujarQuad();
  if (!r.ok) toast('No se encontró la hoja con claridad. Ajusta las esquinas a mano.', true);
}
function escDibujarQuad() {
  const q = ESC.quad, r = 15 / ESC.plano, sw = 2.5 / ESC.plano, pts = q.map(p => p.join(',')).join(' ');
  const W = ESC.src.width, H = ESC.src.height;
  $('scSvg').innerHTML = `
    <path d="M0 0H${W}V${H}H0Z M${q.map(p => p.join(' ')).join(' L')}Z" fill="rgba(0,0,0,.45)" fill-rule="evenodd"/>
    <polygon points="${pts}" fill="rgba(59,130,246,.12)" stroke="#3b82f6" stroke-width="${sw}" stroke-linejoin="round"/>
    ${q.map((p, i) => `<circle data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#fff" stroke="#3b82f6" stroke-width="${sw * 1.6}" style="cursor:grab"/>`).join('')}`;
}
function escArrastre() {
  const svg = $('scSvg'), loupe = $('scLoupe'), lc = $('scLoupeC').getContext('2d');
  let activo = -1;
  const pos = e => { const b = svg.getBoundingClientRect();
    return [Math.min(ESC.src.width, Math.max(0, (e.clientX - b.left) / ESC.plano)), Math.min(ESC.src.height, Math.max(0, (e.clientY - b.top) / ESC.plano))]; };
  const lupa = (p, e) => {
    const b = svg.getBoundingClientRect(); loupe.style.display = 'block';
    const lx = e.clientX - b.left, ly = e.clientY - b.top;
    loupe.style.left = (lx - 56) + 'px'; loupe.style.top = (ly - 150 < -40 ? ly + 40 : ly - 150) + 'px';
    const z = 64 / ESC.plano / 2.4;
    lc.fillStyle = '#000'; lc.fillRect(0, 0, 224, 224);
    lc.drawImage(ESC.src, p[0] - z, p[1] - z, z * 2, z * 2, 0, 0, 224, 224);
    lc.strokeStyle = '#3b82f6'; lc.lineWidth = 3; lc.beginPath(); lc.moveTo(112, 92); lc.lineTo(112, 132); lc.moveTo(92, 112); lc.lineTo(132, 112); lc.stroke();
  };
  svg.addEventListener('pointerdown', e => {
    const p = pos(e); let min = 1e9;
    ESC.quad.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < min) { min = d; activo = i; } });
    if (min > 60 / ESC.plano) { activo = -1; return; }
    svg.setPointerCapture(e.pointerId); e.preventDefault(); lupa(ESC.quad[activo], e);
  });
  svg.addEventListener('pointermove', e => { if (activo < 0) return; const p = pos(e); ESC.quad[activo] = p; escDibujarQuad(); lupa(p, e); });
  const fin = () => { activo = -1; loupe.style.display = 'none'; };
  svg.addEventListener('pointerup', fin); svg.addEventListener('pointercancel', fin);
}
function escRotar() {
  const s = ESC.src, c = document.createElement('canvas'); c.width = s.height; c.height = s.width;
  const x = c.getContext('2d'); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(s, 0, 0);
  ESC.quad = ESC.quad.map(p => [s.height - p[1], p[0]]);
  ESC.quad = [ESC.quad[3], ESC.quad[0], ESC.quad[1], ESC.quad[2]];   // mantener el orden TL, TR, BR, BL
  ESC.src = c; escAjustar();
}

/* =====================================================================
 * Perspectiva con proporción real de la hoja
 * ===================================================================== */
function escHomografia(src, dst) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [u, v] = dst[i], [x, y] = src[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y);
  }
  for (let c = 0; c < 8; c++) {
    let piv = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]]; [b[c], b[piv]] = [b[piv], b[c]];
    for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  return b.map((v, i) => v / A[i][i]);
}
/** Calcula la proporción real (ancho/alto) de la hoja a partir de la perspectiva (Zhang y He). */
function escProporcion(q, sw, sh) {
  const u0 = sw / 2, v0 = sh / 2;
  const [m1, m2, m3, m4] = [q[0], q[1], q[3], q[2]].map(p => [p[0] - u0, p[1] - v0, 1]);
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const k2 = dot(cr(m1, m4), m3) / dot(cr(m2, m4), m3), k3 = dot(cr(m1, m4), m2) / dot(cr(m3, m4), m2);
  const n2 = m2.map((v, i) => k2 * v - m1[i]), n3 = m3.map((v, i) => k3 * v - m1[i]);
  const den = n2[2] * n3[2]; if (!isFinite(den) || Math.abs(den) < 1e-7) return null;
  const f2 = -(n2[0] * n3[0] + n2[1] * n3[1]) / den, f = Math.sqrt(f2), M = Math.max(sw, sh);
  if (!isFinite(f) || f < M * .3 || f > M * 5) return null;
  const a = (n2[0] ** 2 + n2[1] ** 2) / f2 + n2[2] ** 2, b = (n3[0] ** 2 + n3[1] ** 2) / f2 + n3[2] ** 2;
  const r = Math.sqrt(a / b); return isFinite(r) && r > 0 ? r : null;
}
/** Si la proporción se parece a un tamaño de hoja conocido, la ajusta exactamente. */
function escHojaEstandar(r) {
  const tam = [8.5 / 11, 210 / 297, 8.5 / 13.4, 8.5 / 14, 5.5 / 8.5];   // carta, A4, oficio MX, legal, media carta
  for (const t of tam) for (const s of [t, 1 / t]) if (Math.abs(r / s - 1) < .03) return s;
  return r;
}
function escEnderezar(src, q) {
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const W0 = Math.max(dist(q[0], q[1]), dist(q[3], q[2])), H0 = Math.max(dist(q[0], q[3]), dist(q[1], q[2])), rm = W0 / H0;
  let r = escProporcion(q, src.width, src.height);
  if (!r || r / rm > 1.4 || rm / r > 1.4) r = rm;
  r = escHojaEstandar(r);
  const base = Math.max(W0, H0);
  let W = r >= 1 ? base : base * r, H = r >= 1 ? base / r : base;
  const k = Math.min(1, 2000 / Math.max(W, H)); W = Math.max(10, Math.round(W * k)); H = Math.max(10, Math.round(H * k));
  const h = escHomografia(q, [[0, 0], [W, 0], [W, H], [0, H]]);
  const sd = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, sw = src.width, sh = src.height;
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const oc = out.getContext('2d'), od = oc.createImageData(W, H), o = od.data;
  for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
    const den = h[6] * u + h[7] * v + 1, x = (h[0] * u + h[1] * v + h[2]) / den, y = (h[3] * u + h[4] * v + h[5]) / den;
    const x0 = Math.max(0, Math.min(sw - 2, x | 0)), y0 = Math.max(0, Math.min(sh - 2, y | 0)), fx = Math.min(1, Math.max(0, x - x0)), fy = Math.min(1, Math.max(0, y - y0));
    const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4, j = (v * W + u) * 4;
    for (let c = 0; c < 3; c++) o[j + c] = (sd[i00 + c] * (1 - fx) + sd[i10 + c] * fx) * (1 - fy) + (sd[i01 + c] * (1 - fx) + sd[i11 + c] * fx) * fy;
    o[j + 3] = 255;
  }
  oc.putImageData(od, 0, 0); return out;
}

/* =====================================================================
 * Enderezar el texto (corrige inclinaciones pequeñas)
 * ===================================================================== */
function escAnguloTexto(cv) {
  const w = Math.min(640, cv.width), k = w / cv.width, h = Math.max(8, Math.round(cv.height * k)), n = w * h;
  const t = document.createElement('canvas'); t.width = w; t.height = h;
  const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114;
  const fondo = escBlur(L, w, h, 12), px = [], py = [], mx = w * .05, my = h * .05;
  for (let y = my | 0; y < h - my; y++) for (let xx = mx | 0; xx < w - mx; xx++) { const i = y * w + xx; if (L[i] < fondo[i] * .72) { px.push(xx - w / 2); py.push(y - h / 2); } }
  if (px.length < n * .004) return 0;
  const paso = Math.max(1, Math.floor(px.length / 40000)), nb = Math.ceil(Math.hypot(w, h)) + 4, off = nb / 2;
  const puntaje = gr => {
    const a = gr * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), bins = new Float32Array(nb);
    for (let j = 0; j < px.length; j += paso) bins[(px[j] * s + py[j] * c + off) | 0]++;
    let t2 = 0; for (let i = 0; i < nb; i++) t2 += bins[i] * bins[i]; return t2;
  };
  let mejor = 0, mp = -1;
  for (let a = -4; a <= 4.001; a += .25) { const p = puntaje(a); if (p > mp) { mp = p; mejor = a; } }
  const c0 = mejor; for (let a = c0 - .25; a <= c0 + .25; a += .05) { const p = puntaje(a); if (p > mp) { mp = p; mejor = a; } }
  return Math.abs(mejor) < .35 || Math.abs(mejor) > 4 ? 0 : mejor;
}
function escGirarFino(cv, grados) {
  const W = cv.width, H = cv.height, a = grados * Math.PI / 180, ca = Math.cos(Math.abs(a)), sa = Math.sin(Math.abs(a));
  const s = Math.max(ca + sa * H / W, ca + sa * W / H);
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const x = out.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.translate(W / 2, H / 2); x.rotate(a); x.scale(s, s); x.imageSmoothingQuality = 'high'; x.drawImage(cv, -W / 2, -H / 2);
  return out;
}

/* =====================================================================
 * Limpiar orillas: borra la franja de mesa/fondo que se cuela en los bordes.
 * Desde cada orilla busca dónde empieza el papel (máx. 2.5 %) y pinta lo de antes del color del papel.
 * ===================================================================== */
function escLimpiarBordes(cv) {
  const W = cv.width, H = cv.height, x = cv.getContext('2d', { willReadFrequently: true });
  const img = x.getImageData(0, 0, W, H), d = img.data, n = W * H, L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114;
  // El papel se mide localmente (la luz puede variar de un lado a otro)
  const loc = escBlur(L, W, H, Math.max(8, Math.round(Math.max(W, H) / 25)));
  const papel = escPercentil(L, .6);
  const limX = Math.max(4, Math.round(W * .025)), limY = Math.max(4, Math.round(H * .025));
  const esPapel = i => L[i] >= Math.min(papel, loc[i] * 1.05) * .8;
  const lado = (lineas, largo, lim, idx) => {     // idx(linea, k): píxel a k pasos de la orilla
    for (let a = 0; a < lineas; a++) {
      let k = 0;
      while (k < lim && !(esPapel(idx(a, k)) && esPapel(idx(a, k + 1)) && esPapel(idx(a, k + 2)) && esPapel(idx(a, k + 3)))) k++;
      if (k === 0 || k >= lim) continue;           // ya es papel, o es contenido que llega a la orilla
      const fuente = idx(a, k + 5);                  // +2 px de margen: borra también la transición mesa → papel
      for (let j = 0; j < k + 2; j++) { const p = idx(a, j) * 4, f = fuente * 4; d[p] = d[f]; d[p + 1] = d[f + 1]; d[p + 2] = d[f + 2]; }
    }
  };
  lado(H, W, limX, (y, k) => y * W + k);                 // izquierda
  lado(H, W, limX, (y, k) => y * W + (W - 1 - k));       // derecha
  lado(W, H, limY, (xx, k) => k * W + xx);               // arriba
  lado(W, H, limY, (xx, k) => (H - 1 - k) * W + xx);     // abajo
  x.putImageData(img, 0, 0); return cv;
}

/* =====================================================================
 * Quitar sombras e iluminación dispareja + filtros + nitidez
 * ===================================================================== */
/** Estima cómo cae la luz sobre el papel y la empareja (también corrige el tono amarillento). */
function escPreparar(cv) {
  const W = cv.width, H = cv.height, n = W * H;
  const orig = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const bw = Math.max(24, Math.min(220, Math.round(W / 9))), bh = Math.max(24, Math.round(H * bw / W)), m = bw * bh;
  const sc = document.createElement('canvas'); sc.width = bw; sc.height = bh;
  const sx = sc.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingQuality = 'high'; sx.drawImage(cv, 0, 0, bw, bh);
  const sd = sx.getImageData(0, 0, bw, bh), s = sd.data, rad = Math.max(2, Math.round(bw / 55));
  for (let c = 0; c < 3; c++) {
    let ch = new Float32Array(m); for (let i = 0; i < m; i++) ch[i] = s[i * 4 + c];
    // Fondo cercano (sigue la sombra) y fondo amplio (ignora logos o fotos grandes oscuras):
    // una zona oscura rodeada de papel claro es un objeto, no una sombra.
    const cerca = escBlur(escMax(ch, bw, bh, rad), bw, bh, rad * 2), lejos = escBlur(escMax(ch, bw, bh, rad * 5), bw, bh, rad * 3);
    for (let i = 0; i < m; i++) s[i * 4 + c] = Math.max(cerca[i], lejos[i] * .52);
  }
  sx.putImageData(sd, 0, 0);
  const bc = document.createElement('canvas'); bc.width = W; bc.height = H;
  const bx = bc.getContext('2d', { willReadFrequently: true }); bx.imageSmoothingQuality = 'high'; bx.drawImage(sc, 0, 0, W, H);
  const bg = bx.getImageData(0, 0, W, H).data, norm = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n * 4; i += 4) {
    norm[i] = orig[i] * 255 / Math.max(40, bg[i]); norm[i + 1] = orig[i + 1] * 255 / Math.max(40, bg[i + 1]);
    norm[i + 2] = orig[i + 2] * 255 / Math.max(40, bg[i + 2]); norm[i + 3] = 255;
  }
  return { W, H, orig, norm };
}

const ESC_FILTROS = { magico: 'Color mágico', original: 'Original', mejorado: 'Mejorado', gris: 'Gris', bn: 'Blanco y negro' };
const ESC_AJUSTES = {   // gamma (>1 oscurece el texto), saturación, nitidez
  mejorado: { g: 1.05, sat: 1.15, nit: .5, blanco: .95 },
  magico: { g: 1.25, sat: 1.45, nit: .85, blanco: .93 },
  gris: { g: 1.2, sat: 0, nit: .85, blanco: .93 },
};
function escAplicar(P, f) {
  const { W, H } = P, n = W * H, out = document.createElement('canvas'); out.width = W; out.height = H;
  const x = out.getContext('2d'), img = x.createImageData(W, H), d = img.data;
  if (f === 'original' || !ESC_FILTROS[f]) { d.set(P.orig); x.putImageData(img, 0, 0); return out; }
  const N = P.norm, L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = N[i * 4] * .299 + N[i * 4 + 1] * .587 + N[i * 4 + 2] * .114;
  const papel = Math.max(180, escPercentil(L, .55));

  if (f === 'bn') {
    // Texto negro nítido con bordes suaves (sin dientes de sierra), fondo blanco puro
    const lo = escPercentil(L, .01), hi = papel * .96, e = 255 / Math.max(40, hi - lo);
    for (let i = 0; i < n; i++) L[i] = Math.max(0, Math.min(255, (L[i] - lo) * e));
    const loc = escBlur(L, W, H, Math.max(6, Math.round(Math.max(W, H) / 45)));
    for (let i = 0; i < n; i++) {
      const r = L[i] / Math.max(1, loc[i]);
      let v = r >= .9 ? 255 : r <= .74 ? 0 : (r - .74) / .16 * 255;
      if (L[i] > 228) v = 255; else if (L[i] < 95) v = 0;   // zonas oscuras grandes (logos) quedan negras
      v = Math.max(12, v); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0); return out;
  }

  const A = ESC_AJUSTES[f], lo = Math.min(escPercentil(L, .012), papel - 70), hi = papel * A.blanco, e = 1 / Math.max(30, hi - lo);
  const nivel = v => 255 * Math.pow(Math.max(0, Math.min(1, (v - lo) * e)), A.g);
  for (let i = 0; i < n; i++) {
    const j = i * 4;
    if (f === 'gris') { const v = nivel(L[i]); d[j] = d[j + 1] = d[j + 2] = v; L[i] = v; }
    else {
      let r = nivel(N[j]), g = nivel(N[j + 1]), b = nivel(N[j + 2]);
      const l = r * .299 + g * .587 + b * .114;
      r = l + (r - l) * A.sat; g = l + (g - l) * A.sat; b = l + (b - l) * A.sat;
      d[j] = r; d[j + 1] = g; d[j + 2] = b; L[i] = l;
    }
    d[j + 3] = 255;
  }
  // Limpieza del papel (quita el grano en zonas blancas) + nitidez del texto
  const bl = escBlur(L, W, H, 1), k = A.nit, ini = papel * .8, fin = papel * .92;
  for (let i = 0; i < n; i++) {
    const j = i * 4, w = Math.max(0, Math.min(1, (bl[i] - ini) / Math.max(1, fin - ini))), blanco = w * w * (3 - 2 * w);
    const delta = (L[i] - bl[i]) * k * (1 - blanco);
    for (let c = 0; c < 3; c++) { const v = d[j + c] + delta; d[j + c] = v + (255 - v) * blanco; }
  }
  x.putImageData(img, 0, 0); return out;
}
function escMini(canvas, w) { const k = w / canvas.width, c = document.createElement('canvas'); c.width = w; c.height = Math.round(canvas.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, 0, c.width, c.height); return c; }

/* =====================================================================
 * 3. Filtro y guardar página
 * ===================================================================== */
async function escRecortar() {
  escOcupado('Enderezando el documento…'); await escEspera();
  let plano = escEnderezar(ESC.src, ESC.quad);
  escAviso('Alineando el texto…'); await escEspera();
  const ang = escAnguloTexto(plano); if (ang) plano = escGirarFino(plano, ang);
  plano = escLimpiarBordes(plano);
  escAviso('Quitando sombras…'); await escEspera();
  ESC.plano2 = plano; ESC.prep = escPreparar(plano);
  const pm = escPreparar(escMini(plano, 150));
  ESC.minis = {}; Object.keys(ESC_FILTROS).forEach(f => ESC.minis[f] = escAplicar(pm, f).toDataURL('image/jpeg', .85));
  if (!ESC_FILTROS[ESC.filtro]) ESC.filtro = 'magico';
  escFiltroVista();
}
async function escFiltroVista() {
  escHTML('Elige un filtro', `<canvas id="scRes" style="max-width:100%;max-height:100%;border-radius:6px;box-shadow:0 10px 40px rgba(0,0,0,.5);background:#fff"></canvas>`,
    `<div style="width:100%;display:grid;gap:12px;justify-items:center">
      <div class="sc-filtros">${Object.keys(ESC_FILTROS).map(f => `<button class="sc-f ${ESC.filtro === f ? 'on' : ''}" onclick="ESC.filtro='${f}';escPrefs();escFiltroVista()"><img src="${ESC.minis[f]}" alt="">${ESC_FILTROS[f]}</button>`).join('')}</div>
      <div style="display:flex;gap:10px"><button class="sc-btn" onclick="escAjustar()"><i class="ti ti-crop"></i>Recortar</button><button class="sc-btn p" onclick="escGuardarPagina()"><i class="ti ti-check"></i>Guardar página</button></div>
    </div>`,
    `<button class="sc-x" onclick="escAjustar()" aria-label="Volver"><i class="ti ti-arrow-left"></i></button>`);
  escOcupado('Aplicando filtro…'); await escEspera();
  ESC.final = escAplicar(ESC.prep, ESC.filtro);
  const c = $('scRes'); if (!c) return;
  c.width = ESC.final.width; c.height = ESC.final.height; c.getContext('2d').drawImage(ESC.final, 0, 0);
  const m = $('scMain'), k = Math.min((m.clientWidth - 32) / c.width, (m.clientHeight - 32) / c.height);
  c.style.width = Math.round(c.width * k) + 'px'; c.style.height = Math.round(c.height * k) + 'px';
  escLibre();
}
async function escGuardarPagina() {
  escOcupado('Guardando página…'); await escEspera();
  const calidad = ESC.filtro === 'bn' || ESC.filtro === 'gris' ? .8 : .84;
  const blob = await new Promise(r => ESC.final.toBlob(r, 'image/jpeg', calidad));
  ESC.pages.push({ blob, w: ESC.final.width, h: ESC.final.height, thumb: escMini(ESC.final, 240).toDataURL('image/jpeg', .75) });
  ESC.src = ESC.plano2 = ESC.final = ESC.prep = null;
  escPaginas();
}

/* =====================================================================
 * 4. Páginas, texto buscable (OCR) y PDF
 * ===================================================================== */
function escPaginas() {
  escParar();
  const hoy = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
  const nombre = ESC.nombre || ('Escaneo ' + hoy);
  escHTML(`${ESC.pages.length} página${ESC.pages.length !== 1 ? 's' : ''}`, `
    <div class="sc-pages">${ESC.pages.map((p, i) => `<div class="sc-pg" style="animation-delay:${i * 50}ms"><img src="${p.thumb}" alt=""><span class="n">${i + 1}</span>
      <div class="acc"><button onclick="escMoverPag(${i},-1)" aria-label="Mover a la izquierda"><i class="ti ti-chevron-left"></i></button>
      <button class="del" onclick="escBorrarPag(${i})" aria-label="Borrar"><i class="ti ti-trash"></i></button>
      <button onclick="escMoverPag(${i},1)" aria-label="Mover a la derecha"><i class="ti ti-chevron-right"></i></button></div></div>`).join('')}
      <button class="sc-pg" onclick="escCaptura()" style="border:2px dashed #2a313b;background:transparent;color:#9aa3af;display:grid;place-items:center;min-height:180px"><div><i class="ti ti-camera-plus" style="font-size:30px"></i><div style="margin-top:6px;font-size:13px">Agregar página</div></div></button>
    </div>`,
    `<input class="sc-name" id="scNombre" style="flex-basis:100%;max-width:420px" value="${esc(nombre)}" oninput="ESC.nombre=this.value" aria-label="Nombre del archivo">
     <button class="sc-pill ${ESC.ocr ? 'on' : ''}" onclick="ESC.ocr=!ESC.ocr;escPrefs();this.classList.toggle('on',ESC.ocr)" aria-label="Texto buscable"><i class="ti ti-text-recognition"></i>Texto buscable</button>
     <button class="sc-btn g" onclick="escSubir()" ${ESC.pages.length ? '' : 'disabled'}><i class="ti ti-file-type-pdf"></i>Crear PDF y subir</button>`);
}
function escMoverPag(i, d) { const j = i + d; if (j < 0 || j >= ESC.pages.length) return; [ESC.pages[i], ESC.pages[j]] = [ESC.pages[j], ESC.pages[i]]; escPaginas(); }
function escBorrarPag(i) { ESC.pages.splice(i, 1); ESC.pages.length ? escPaginas() : escCaptura(); }

/** Reconoce el texto de cada página (Tesseract, en español). Se descarga solo la primera vez. */
async function escOCR(pages) {
  if (!window.Tesseract) await new Promise((ok, ko) => {
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    s.onload = ok; s.onerror = ko; document.head.appendChild(s);
  });
  let actual = 0;
  escAviso('Preparando el reconocimiento de texto… (la primera vez tarda un poco más)');
  const worker = await Tesseract.createWorker('spa', 1, { logger: m => {
    if (m.status === 'recognizing text') escAviso(`Reconociendo texto · página ${actual + 1} de ${pages.length} (${Math.round(m.progress * 100)}%)`);
  } });
  try {
    for (actual = 0; actual < pages.length; actual++) {
      const p = pages[actual];
      if (p.palabras) continue;
      const { data } = await worker.recognize(p.blob);
      p.palabras = (data.words || []).filter(w => w.confidence > 35 && w.text && w.text.trim())
        .map(w => ({ t: w.text.trim(), x0: w.bbox.x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1 }));
    }
  } finally { try { await worker.terminate(); } catch (e) {} }
}
/** Texto en Windows-1252 como cadena hexadecimal de PDF. */
function escHexPDF(t) {
  const esp = { '“': 147, '”': 148, '‘': 145, '’': 146, '–': 150, '—': 151, '…': 133, '€': 128 };
  let h = '<'; for (const ch of t) { const c = ch.codePointAt(0); const v = c < 256 ? c : (esp[ch] || 63); h += v.toString(16).padStart(2, '0'); }
  return h + '>';
}
/** Capa de texto invisible encima de la imagen: permite buscar, seleccionar y copiar. */
function escCapaTexto(p, k, dx, dy) {
  if (!p.palabras || !p.palabras.length) return '';
  let s = ' BT 3 Tr';
  for (const w of p.palabras) {
    const hh = (w.y1 - w.y0) * k, ww = (w.x1 - w.x0) * k; if (hh < 1 || ww < 1) continue;
    const fs = hh, n = [...w.t].length, tz = Math.max(10, Math.min(400, 100 * ww / Math.max(.1, n * fs * .5)));
    const x = dx + w.x0 * k, y = dy + (p.h - w.y1) * k + hh * .18;
    s += ` /F1 ${fs.toFixed(2)} Tf ${tz.toFixed(1)} Tz 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm ${escHexPDF(w.t + ' ')} Tj`;
  }
  return s + ' ET';
}

/** Crea el PDF (sin librerías): una página carta por imagen y, si hay OCR, su capa de texto. */
async function escCrearPDF(pages, titulo) {
  const enc = new TextEncoder(), partes = [], offs = [];
  let largo = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); largo += b.length; };
  const obj = (num, cuerpo, stream) => { offs[num] = largo; put(`${num} 0 obj\n${cuerpo}\n`); if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); } put('endobj\n'); };
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const n = pages.length, kids = [], B = 5;
  for (let i = 0; i < n; i++) kids.push(`${B + i * 3} 0 R`);
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${n} >>`);
  const t = String(titulo || 'Escaneo').replace(/[()\\]/g, '');
  obj(3, `<< /Title (${t.replace(/[^\x20-\x7E]/g, '')}) /Producer (Validaciones DGDC) >>`);
  obj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  for (let i = 0; i < n; i++) {
    const p = pages[i], bytes = new Uint8Array(await p.blob.arrayBuffer());
    const horizontal = p.w > p.h, PW = horizontal ? 792 : 612, PH = horizontal ? 612 : 792;   // carta, en puntos
    const k = Math.min(PW / p.w, PH / p.h), dw = p.w * k, dh = p.h * k, dx = (PW - dw) / 2, dy = (PH - dh) / 2;
    const base = B + i * 3;
    const cont = enc.encode(`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /Im0 Do Q${escCapaTexto(p, k, dx, dy)}`);
    obj(base, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${base + 1} 0 R >> /Font << /F1 4 0 R >> >> /Contents ${base + 2} 0 R >>`);
    obj(base + 1, `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>`, bytes);
    obj(base + 2, `<< /Length ${cont.length} >>`, cont);
  }
  const total = B + n * 3, xref = largo;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  put(x); put(`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(largo); let o = 0; partes.forEach(b => { out.set(b, o); o += b.length; });
  return out;
}
function escBase64(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }

async function escSubir() {
  if (!ESC.pages.length) return;
  const nombre = (($('scNombre') && $('scNombre').value.trim()) || 'Escaneo').replace(/[\\/:*?"<>|]/g, '-');
  escOcupado('Creando PDF…'); await escEspera();
  if (ESC.ocr) {
    if (navigator.onLine === false && !window.Tesseract) toast('Sin internet: el PDF se crea sin texto buscable.', true);
    else try { await escOCR(ESC.pages); }
    catch (e) { toast('No se pudo reconocer el texto; el PDF se crea sin texto buscable.', true); }
    escAviso('Creando PDF…'); await escEspera();
  }
  try {
    const pdf = await escCrearPDF(ESC.pages, nombre);
    if (pdf.length > 25 * 1024 * 1024) { escLibre(); return toast('El PDF pesa más de 25 MB. Quita algunas páginas.', true); }
    escAviso('Subiendo PDF (' + kb(pdf.length) + ')…');
    await api('subirArchivo', ESC.sol, nombre + '.pdf', 'application/pdf', escBase64(pdf));
    ESC.pages = []; ESC.nombre = ''; const el = $('scan'); if (el) el.remove();
    toast('PDF guardado: ' + nombre + '.pdf');
    await cargar(); S.tab = 'arch'; vDetalle();
  } catch (e) { escLibre(); }
}

/* =====================================================================
 * Visor de archivos dentro de la app (imágenes y PDF) + reporte mensual.
 * Los PDF se dibujan con PDF.js, que se descarga solo la primera vez.
 * ===================================================================== */

document.head.insertAdjacentHTML('beforeend', `<style>
#visor{position:fixed;inset:0;z-index:85;background:var(--bg);display:flex;flex-direction:column;animation:up .22s}
#visor .vs-top{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:var(--card);border-bottom:1px solid var(--bd)}
#visor .vs-top .t{flex:1;min-width:0}
#visor .vs-top b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#visor .vs-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px;display:flex;flex-direction:column;align-items:center;gap:14px}
#visor .vs-body canvas,#visor .vs-body img{background:#fff;border-radius:6px;box-shadow:0 6px 24px rgba(16,24,40,.18);max-width:none;transition:width .2s}
#visor .vs-zoom{font-size:12px;color:var(--tx2);min-width:42px;text-align:center}
.vs-cargando{margin:auto;display:flex;flex-direction:column;align-items:center;gap:12px;color:var(--tx2)}
.vs-cargando .sc-spin{border-color:var(--bd);border-top-color:var(--brand)}
</style>`);

const VISOR = { zoom: 1, doc: null, archivo: null, url: '' };

function cargarScript(src) {
  return new Promise((ok, ko) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); ko(new Error('sin conexión')); };
    document.head.appendChild(s);
  });
}
const b64aBytes = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };

function visorMarco(nombre, sub) {
  let el = $('visor');
  if (!el) { el = document.createElement('div'); el.id = 'visor'; document.body.appendChild(el); }
  el.innerHTML = `
    <div class="vs-top">
      <button class="icon-btn" onclick="cerrarVisor()" aria-label="Cerrar"><i class="ti ti-arrow-left"></i></button>
      <div class="t"><b>${esc(nombre)}</b><div class="muted" id="vsSub">${sub || ''}</div></div>
      <button class="icon-btn" onclick="visorZoom(-1)" aria-label="Alejar"><i class="ti ti-zoom-out"></i></button>
      <span class="vs-zoom" id="vsZoom">100%</span>
      <button class="icon-btn" onclick="visorZoom(1)" aria-label="Acercar"><i class="ti ti-zoom-in"></i></button>
      <button class="icon-btn" onclick="visorCompartir()" aria-label="Compartir o descargar"><i class="ti ti-share"></i></button>
    </div>
    <div class="vs-body" id="vsBody"><div class="vs-cargando"><div class="sc-spin"></div>Abriendo archivo…</div></div>`;
}
function cerrarVisor() { const el = $('visor'); if (el) el.remove(); if (VISOR.blobUrl) URL.revokeObjectURL(VISOR.blobUrl); VISOR.doc = null; VISOR.archivo = null; }

/** Abre un archivo de una solicitud (lo pide al servidor). */
async function verArchivo(id, url) {
  visorMarco('Cargando…');
  VISOR.url = url || '';
  try {
    const a = await api('getArchivo', id);
    mostrarVisor({ nombre: a.nombre, mime: a.mime, bytes: b64aBytes(a.base64), url });
  } catch (e) {
    $('vsBody').innerHTML = `<div class="vs-cargando"><i class="ti ti-file-off" style="font-size:40px"></i>No se pudo abrir el archivo.${url ? `<a class="btn btn-s" href="${url}" target="_blank"><i class="ti ti-external-link"></i>Abrir en Drive</a>` : ''}</div>`;
  }
}

async function mostrarVisor(a) {
  visorMarco(a.nombre, (a.bytes.length > 1048576 ? (a.bytes.length / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(a.bytes.length / 1024)) + ' KB'));
  VISOR.archivo = a; VISOR.zoom = 1; VISOR.url = a.url || '';
  const body = $('vsBody');
  if (/^image\//.test(a.mime)) {
    VISOR.blobUrl = URL.createObjectURL(new Blob([a.bytes], { type: a.mime }));
    body.innerHTML = `<img id="vsImg" src="${VISOR.blobUrl}" alt="" style="width:${visorAncho()}px" ondblclick="visorZoom(VISOR.zoom>1?-9:1)">`;
  } else if (a.mime === 'application/pdf') {
    try {
      await cargarScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js');
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      VISOR.doc = await pdfjsLib.getDocument({ data: a.bytes.slice() }).promise;
      $('vsSub').textContent += ' · ' + VISOR.doc.numPages + ' página' + (VISOR.doc.numPages > 1 ? 's' : '');
      visorPintarPDF();
    } catch (e) {
      body.innerHTML = `<div class="vs-cargando"><i class="ti ti-wifi-off" style="font-size:40px"></i>No se pudo mostrar el PDF${navigator.onLine ? '' : ' sin conexión'}.<button class="btn btn-s" onclick="visorCompartir()"><i class="ti ti-download"></i>Descargar</button></div>`;
    }
  } else if (/^text\//.test(a.mime)) {
    body.innerHTML = `<pre style="white-space:pre-wrap;background:var(--card);padding:16px;border-radius:10px;max-width:800px;width:100%">${esc(new TextDecoder().decode(a.bytes))}</pre>`;
  } else {
    body.innerHTML = `<div class="vs-cargando"><i class="ti ti-file" style="font-size:44px"></i>Este tipo de archivo no tiene vista previa.
      <button class="btn btn-p" onclick="visorCompartir()"><i class="ti ti-download"></i>Descargar</button>
      ${VISOR.url ? `<a class="btn btn-s" href="${VISOR.url}" target="_blank"><i class="ti ti-external-link"></i>Abrir en Drive</a>` : ''}</div>`;
  }
}
function visorAncho() { const b = $('vsBody'); return Math.round(Math.min(b.clientWidth - 32, 900) * VISOR.zoom); }

async function visorPintarPDF() {
  const body = $('vsBody'), doc = VISOR.doc; if (!doc) return;
  body.innerHTML = '';
  const ancho = visorAncho(), dpr = Math.min(2.5, window.devicePixelRatio || 1);
  for (let i = 1; i <= doc.numPages; i++) {
    if (VISOR.doc !== doc || !$('vsBody')) return;
    const pag = await doc.getPage(i), v1 = pag.getViewport({ scale: 1 }), esc = ancho / v1.width;
    const vp = pag.getViewport({ scale: esc * dpr }), c = document.createElement('canvas');
    c.width = Math.round(vp.width); c.height = Math.round(vp.height); c.style.width = ancho + 'px';
    body.appendChild(c);
    await pag.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  }
}
function visorZoom(d) {
  const niveles = [.5, .75, 1, 1.5, 2, 3];
  let i = niveles.indexOf(VISOR.zoom); i = d === -9 ? 2 : Math.max(0, Math.min(niveles.length - 1, i + d));
  VISOR.zoom = niveles[i]; $('vsZoom').textContent = Math.round(VISOR.zoom * 100) + '%';
  const img = $('vsImg'); if (img) img.style.width = visorAncho() + 'px'; else visorPintarPDF();
}
async function visorCompartir() {
  const a = VISOR.archivo; if (!a) return;
  const file = new File([a.bytes], a.nombre, { type: a.mime });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: a.nombre }); return; } }
  catch (e) { if (e.name === 'AbortError') return; }
  const u = URL.createObjectURL(file), l = document.createElement('a'); l.href = u; l.download = a.nombre;
  document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}

/* ---------- Reporte mensual en PDF ---------- */
function tarjetaReportePDF() {
  const hoy = new Date(), op = [];
  for (let i = 0; i < 12; i++) { const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
    const t = d.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
    op.push(`<option value="${d.getFullYear()}-${d.getMonth() + 1}">${t.charAt(0).toUpperCase() + t.slice(1)}</option>`); }
  return `<div class="card" style="margin-bottom:16px;padding:18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,var(--brand-soft),var(--card))">
    <div style="width:46px;height:46px;border-radius:12px;background:var(--brand);color:#fff;display:grid;place-items:center"><i class="ti ti-file-type-pdf" style="font-size:24px"></i></div>
    <div class="grow" style="min-width:200px"><div style="font-weight:600;font-size:15px">Reporte mensual en PDF</div><div class="muted">Listo para entregar. Cada día 1 se manda solo a tu correo.</div></div>
    <select id="repMes" style="width:auto">${op.join('')}</select>
    <button class="btn btn-p" onclick="generarReportePDF()"><i class="ti ti-sparkles"></i>Generar</button></div>`;
}
async function generarReportePDF() {
  const [y, m] = $('repMes').value.split('-');
  visorMarco('Generando reporte…');
  try {
    const r = await api('generarReporte', y, m);
    mostrarVisor({ nombre: r.nombre, mime: 'application/pdf', bytes: b64aBytes(r.base64), url: r.url });
  } catch (e) { cerrarVisor(); }
}

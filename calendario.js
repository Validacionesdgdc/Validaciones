/* =====================================================================
 * Calendario interactivo: vista de mes y agenda, con animaciones.
 * Usa las funciones globales de index.html: $, esc, S, ir, badge, iso10.
 * ===================================================================== */

document.head.insertAdjacentHTML('beforeend', `<style>
:root{--ev-rec:#1e3a5f;--ev-env:#2563eb;--ev-res:#d97706;--ev-ent:#16a34a;--ev-lim:#b8892f;--ev-ven:#dc2626}
[data-theme=dark]{--ev-rec:#7ea7e0;--ev-lim:#e0b85c}
.cal-top{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px}
.cal-mes{font-size:30px;font-weight:700;letter-spacing:-.02em;line-height:1.1;animation:calFade .45s cubic-bezier(.2,.8,.2,1)}
.cal-mes span{color:var(--mu);font-weight:500}
.cal-ctrl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cal-chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.cal-chip{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--bd);background:var(--card);color:var(--tx2);border-radius:20px;padding:6px 12px;font-size:12.5px;font-weight:500;transition:all .2s}
.cal-chip i{width:9px;height:9px;border-radius:50%;background:var(--c);transition:transform .2s}
.cal-chip.off{opacity:.45}.cal-chip.off i{transform:scale(.5)}
.cal-chip:hover{border-color:var(--c)}
.cal-body{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:16px;align-items:start}
.cal-card{padding:14px;overflow:hidden}
.cal-wd{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-bottom:6px}
.cal-wd div{text-align:center;font-size:11px;font-weight:600;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;padding:6px 0}
.cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;touch-action:pan-y}
.cal-grid.anim{animation:calSlide .42s cubic-bezier(.2,.8,.2,1)}
.cal-cell{position:relative;min-width:0;min-height:92px;border-radius:12px;padding:8px;background:var(--bg);border:1px solid transparent;cursor:pointer;
  transition:transform .18s, background .18s, border-color .18s, box-shadow .18s;animation:calPop .42s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 9ms)}
.cal-cell:hover{transform:translateY(-2px);border-color:var(--bd);box-shadow:0 6px 16px rgba(16,24,40,.08)}
.cal-cell.fuera{opacity:.35}
.cal-cell.heat1{background:color-mix(in srgb,var(--brand) 6%,var(--bg))}
.cal-cell.heat2{background:color-mix(in srgb,var(--brand) 11%,var(--bg))}
.cal-cell.heat3{background:color-mix(in srgb,var(--brand) 17%,var(--bg))}
.cal-cell.vencida{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--ev-ven) 55%,transparent)}
.cal-num{font-size:13px;font-weight:600;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;transition:all .2s}
.cal-cell.hoy .cal-num{background:linear-gradient(135deg,#3b82f6,#1e3a5f);color:#fff;box-shadow:0 4px 12px rgba(37,99,235,.35)}
.cal-cell.sel{background:var(--card);border-color:var(--brand);box-shadow:0 8px 22px rgba(30,58,95,.18);transform:translateY(-2px) scale(1.02)}
.cal-cell.sel .cal-num{color:var(--brand)}
.cal-cell.hoy.sel .cal-num{color:#fff}
.cal-evs{display:flex;flex-direction:column;gap:3px;margin-top:5px}
.cal-ev{font-size:10.5px;font-weight:500;line-height:1.2;padding:2px 6px;border-radius:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);border-left:2.5px solid var(--c)}
.cal-mas{font-size:10px;color:var(--mu);font-weight:600;padding-left:4px}
.cal-dots{display:none;gap:3px;justify-content:center;margin-top:4px;flex-wrap:wrap}
.cal-dots i{width:6px;height:6px;border-radius:50%;background:var(--c)}
.cal-panel{position:sticky;top:84px;padding:18px}
.cal-panel h3{font-size:17px;font-weight:600}
.cal-item{display:flex;gap:12px;align-items:center;padding:12px;border-radius:12px;border:1px solid var(--bd);background:var(--card);margin-top:10px;cursor:pointer;
  position:relative;overflow:hidden;animation:calUp .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 55ms);transition:transform .18s, box-shadow .18s}
.cal-item::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c)}
.cal-item:hover{transform:translateX(3px);box-shadow:0 6px 18px rgba(16,24,40,.08)}
.cal-ic{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex-shrink:0;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c)}
.cal-ic .ti{font-size:19px}
.cal-tag{font-size:11px;font-weight:600;color:var(--c);text-transform:uppercase;letter-spacing:.05em}
.cal-stats{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}
.cal-stat{font-size:12px;color:var(--tx2)}.cal-stat b{color:var(--tx)}
.ag-dia{position:sticky;top:70px;z-index:2;background:var(--bg);padding:14px 2px 4px;font-size:13px;font-weight:700;color:var(--tx2);display:flex;gap:8px;align-items:center}
.ag-dia .pill{font-size:11px;padding:2px 8px;border-radius:10px;background:var(--brand-soft);color:var(--brand);text-transform:none}
.ag-venc{border:1px solid color-mix(in srgb,var(--ev-ven) 35%,transparent);background:color-mix(in srgb,var(--ev-ven) 6%,var(--card));border-radius:14px;padding:4px 14px 14px;margin-bottom:8px}
@keyframes calSlide{from{opacity:0;transform:translateX(var(--dx,0px))}to{opacity:1;transform:none}}
@keyframes calPop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
@keyframes calUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes calFade{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@media(max-width:900px){.cal-body{grid-template-columns:minmax(0,1fr)}.cal-panel{position:static}}
@media(max-width:620px){
  .cal-mes{font-size:24px}.cal-card{padding:10px}
  .cal-wd,.cal-grid{gap:3px}
  .cal-cell{min-height:52px;padding:5px 2px;border-radius:10px;text-align:center}
  .cal-num{margin:0 auto;width:26px;height:26px;font-size:12.5px}
  .cal-evs{display:none}.cal-dots{display:flex}
}
@media (prefers-reduced-motion: reduce){.cal-cell,.cal-item,.cal-grid.anim,.cal-mes{animation:none}}
</style>`);

const CAL_TIPOS = {
  rec: { lb: 'Recepción', c: 'var(--ev-rec)', ic: 'ti-inbox' },
  env: { lb: 'Envío a validación', c: 'var(--ev-env)', ic: 'ti-send' },
  res: { lb: 'Respuesta', c: 'var(--ev-res)', ic: 'ti-message-2' },
  ent: { lb: 'Entrega final', c: 'var(--ev-ent)', ic: 'ti-circle-check' },
  lim: { lb: 'Fecha límite', c: 'var(--ev-lim)', ic: 'ti-flag' },
  ven: { lb: 'Vencida', c: 'var(--ev-ven)', ic: 'ti-alert-triangle' }
};
const CAL = { y: new Date().getFullYear(), m: new Date().getMonth(), sel: iso10(new Date().toISOString()), vista: 'mes', off: {}, dx: 0 };

const calMay = t => t.charAt(0).toUpperCase() + t.slice(1);
function calHoy() { return iso10(new Date().toISOString()); }

/** Todas las fechas de todas las solicitudes, como eventos {k, tipo, s}. */
function calEventos() {
  const hoy = calHoy(), ev = [];
  S.sols.forEach(s => {
    const add = (campo, tipo) => { if (s[campo]) ev.push({ k: iso10(s[campo]), tipo, s }); };
    add('FechaRecepcion', 'rec'); add('FechaEnvio', 'env'); add('FechaRespuesta', 'res'); add('FechaEntrega', 'ent');
    if (s.FechaLimite) {
      const k = iso10(s.FechaLimite);
      ev.push({ k, tipo: (s.Estatus !== 'Validado' && k < hoy) ? 'ven' : 'lim', s });
    }
  });
  return ev.filter(e => !CAL.off[e.tipo === 'ven' ? 'lim' : e.tipo]);
}

function vCalendario() {
  const chips = ['rec', 'env', 'res', 'ent', 'lim'].map(t =>
    `<button class="cal-chip ${CAL.off[t] ? 'off' : ''}" style="--c:${CAL_TIPOS[t].c}" onclick="calFiltro('${t}')"><i></i>${CAL_TIPOS[t].lb}</button>`).join('');
  $('view').innerHTML = `
  <div class="cal-top">
    <div><div class="cal-mes" id="calMes"></div><div class="cal-stats" id="calStats"></div></div>
    <div class="cal-ctrl">
      <div class="seg"><button class="${CAL.vista === 'mes' ? 'on' : ''}" onclick="calVista('mes')"><i class="ti ti-calendar-month"></i> Mes</button><button class="${CAL.vista === 'agenda' ? 'on' : ''}" onclick="calVista('agenda')"><i class="ti ti-list-details"></i> Agenda</button></div>
      ${CAL.vista === 'mes' ? `<button class="btn btn-s btn-sm" onclick="calHoyIr()">Hoy</button>
      <button class="icon-btn" onclick="calMover(-1)" aria-label="Mes anterior"><i class="ti ti-chevron-left"></i></button>
      <button class="icon-btn" onclick="calMover(1)" aria-label="Mes siguiente"><i class="ti ti-chevron-right"></i></button>` : ''}
    </div>
  </div>
  <div class="cal-chips">${chips}</div>
  <div id="calCont"></div>`;
  CAL.vista === 'mes' ? calPintarMes() : calPintarAgenda();
}

function calFiltro(t) { CAL.off[t] = !CAL.off[t]; vCalendario(); }
function calVista(v) { CAL.vista = v; CAL.dx = 0; vCalendario(); }
function calHoyIr() { const d = new Date(); CAL.dx = (d.getFullYear() * 12 + d.getMonth()) > (CAL.y * 12 + CAL.m) ? 40 : -40; CAL.y = d.getFullYear(); CAL.m = d.getMonth(); CAL.sel = calHoy(); calPintarMes(); }
function calMover(n) { const d = new Date(CAL.y, CAL.m + n, 1); CAL.y = d.getFullYear(); CAL.m = d.getMonth(); CAL.dx = n * 40; calPintarMes(); }

function calPintarMes() {
  const nombreMes = new Date(CAL.y, CAL.m, 1).toLocaleDateString('es-MX', { month: 'long' });
  $('calMes').innerHTML = `${calMay(nombreMes)} <span>${CAL.y}</span>`;
  $('calMes').style.animation = 'none'; void $('calMes').offsetWidth; $('calMes').style.animation = '';

  const ev = calEventos(), porDia = {};
  ev.forEach(e => (porDia[e.k] = porDia[e.k] || []).push(e));
  const ini = new Date(CAL.y, CAL.m, 1), desfase = (ini.getDay() + 6) % 7;   // semana inicia en lunes
  const hoy = calHoy(), mesKey = `${CAL.y}-${String(CAL.m + 1).padStart(2, '0')}`;
  const delMes = ev.filter(e => e.k.startsWith(mesKey));
  const cuenta = t => delMes.filter(e => e.tipo === t).length;
  const semana = ev.filter(e => (e.tipo === 'lim') && e.k >= hoy && e.k <= iso10(new Date(Date.now() + 7 * 864e5).toISOString())).length;
  $('calStats').innerHTML =
    `<span class="cal-stat"><b>${cuenta('rec')}</b> recepciones</span><span class="cal-stat"><b>${cuenta('ent')}</b> entregas</span>` +
    (semana ? `<span class="cal-stat" style="color:var(--ev-lim)"><b style="color:inherit">${semana}</b> vence${semana > 1 ? 'n' : ''} esta semana</span>` : '') +
    (ev.some(e => e.tipo === 'ven') ? `<span class="cal-stat" style="color:var(--ev-ven)"><b style="color:inherit">${ev.filter(e => e.tipo === 'ven').length}</b> vencida${ev.filter(e => e.tipo === 'ven').length > 1 ? 's' : ''}</span>` : '');

  let celdas = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(CAL.y, CAL.m, 1 - desfase + i), k = iso10(d.toISOString());
    if (i >= 35 && d.getMonth() !== CAL.m) break;              // no mostrar una 6.ª semana vacía
    const lista = porDia[k] || [], n = lista.length;
    const cls = ['cal-cell', d.getMonth() !== CAL.m ? 'fuera' : '', k === hoy ? 'hoy' : '', k === CAL.sel ? 'sel' : '',
      n ? 'heat' + Math.min(3, n) : '', lista.some(e => e.tipo === 'ven') ? 'vencida' : ''].join(' ');
    const chips = lista.slice(0, 2).map(e => `<div class="cal-ev" style="--c:${CAL_TIPOS[e.tipo].c}">${esc(e.s.Nombre)}</div>`).join('') + (n > 2 ? `<div class="cal-mas">+${n - 2} más</div>` : '');
    const dots = lista.slice(0, 4).map(e => `<i style="--c:${CAL_TIPOS[e.tipo].c}"></i>`).join('');
    celdas += `<div class="${cls}" style="--i:${i}" onclick="calElegir('${k}')"><div class="cal-num">${d.getDate()}</div><div class="cal-evs">${chips}</div><div class="cal-dots">${dots}</div></div>`;
  }
  $('calCont').innerHTML = `
  <div class="cal-body">
    <div class="card cal-card">
      <div class="cal-wd">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(x => `<div>${x}</div>`).join('')}</div>
      <div class="cal-grid ${CAL.dx ? 'anim' : ''}" id="calGrid" style="--dx:${CAL.dx}px">${celdas}</div>
    </div>
    <div class="card cal-panel" id="calDia"></div>
  </div>`;
  CAL.dx = 0;
  calPintarDia(porDia[CAL.sel] || []);

  // Deslizar con el dedo para cambiar de mes
  const g = $('calGrid'); let x0 = null, y0 = null;
  g.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  g.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) calMover(dx < 0 ? 1 : -1);
  }, { passive: true });
}

function calElegir(k) {
  CAL.sel = k;
  document.querySelectorAll('.cal-cell.sel').forEach(c => c.classList.remove('sel'));
  const celdas = document.querySelectorAll('.cal-cell');
  celdas.forEach(c => { if (c.getAttribute('onclick') === `calElegir('${k}')`) c.classList.add('sel'); });
  calPintarDia(calEventos().filter(e => e.k === k));
  if (window.innerWidth <= 900) setTimeout(() => $('calDia').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
}

function calItem(e, i) {
  const t = CAL_TIPOS[e.tipo];
  return `<div class="cal-item" style="--c:${t.c};--i:${i}" onclick="ir('detalle','${e.s.ID}')">
    <div class="cal-ic"><i class="ti ${t.ic}"></i></div>
    <div class="grow"><div class="cal-tag">${t.lb}</div><div class="ell" style="font-weight:600;margin-top:2px">${esc(e.s.Nombre)}</div>
      <div class="muted ell">${esc(e.s.Tipo)} · ${esc(e.s.Area) || 'Sin área'}</div></div>
    ${badge(e.s.Estatus)}</div>`;
}

function calPintarDia(lista) {
  const d = new Date(CAL.sel + 'T12:00:00'), hoy = CAL.sel === calHoy();
  const titulo = calMay(d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }));
  const orden = ['ven', 'lim', 'rec', 'env', 'res', 'ent'];
  lista.sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo));
  $('calDia').innerHTML = `
    <div style="display:flex;align-items:center;gap:8px"><h3>${titulo}</h3>${hoy ? '<span class="badge s-En" style="text-transform:none">Hoy</span>' : ''}</div>
    <div class="muted">${lista.length ? lista.length + ' fecha' + (lista.length > 1 ? 's' : '') + ' este día' : 'Sin fechas registradas'}</div>
    ${lista.length ? lista.map(calItem).join('') :
      `<div class="empty" style="padding:30px 10px"><i class="ti ti-calendar-smile"></i>Día libre. Nada pendiente para esta fecha.</div>`}`;
}

function calPintarAgenda() {
  const hoy = calHoy(), limite = iso10(new Date(Date.now() + 60 * 864e5).toISOString());
  const ev = calEventos();
  const vencidas = ev.filter(e => e.tipo === 'ven').sort((a, b) => a.k < b.k ? -1 : 1);
  const prox = ev.filter(e => e.tipo !== 'ven' && e.k >= hoy && e.k <= limite).sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : 0);
  const grupos = {}; prox.forEach(e => (grupos[e.k] = grupos[e.k] || []).push(e));
  const manana = iso10(new Date(Date.now() + 864e5).toISOString());
  const etiqueta = k => k === hoy ? 'Hoy' : k === manana ? 'Mañana' : calMay(new Date(k + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'short' }));
  $('calMes').innerHTML = 'Agenda <span>· próximos 60 días</span>';
  $('calStats').innerHTML = `<span class="cal-stat"><b>${prox.length}</b> fechas próximas</span>` + (vencidas.length ? `<span class="cal-stat" style="color:var(--ev-ven)"><b style="color:inherit">${vencidas.length}</b> vencida${vencidas.length > 1 ? 's' : ''}</span>` : '');
  let i = 0, html = '';
  if (vencidas.length) html += `<div class="ag-venc"><div class="ag-dia" style="background:transparent;color:var(--ev-ven);position:static"><i class="ti ti-alert-triangle"></i> Fechas límite vencidas</div>${vencidas.map(e => calItem(e, i++)).join('')}</div>`;
  Object.keys(grupos).forEach(k => {
    html += `<div class="ag-dia">${etiqueta(k)}</div>` + grupos[k].map(e => calItem(e, i++)).join('');
  });
  if (!html) html = `<div class="card">${vacio('ti-calendar-check', 'No hay fechas en los próximos 60 días.')}</div>`;
  $('calCont').innerHTML = `<div style="max-width:760px">${html}</div>`;
}

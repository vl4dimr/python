/* Utilidades, estado guardado y avance. */
'use strict';
(function () {
  const C = window.CURSO, X = window.CURSO_EXTRA;
  const CLAVE = 'una-python-v2';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = s => { const v = parseFloat(String(s).trim().replace(/\s/g, '').replace(',', '.')); return Number.isFinite(v) ? v : NaN; };
  const fmt = (v, d) => Number(v).toLocaleString('es-PE', { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d }).replace(/ /g, ' ');

  const VACIO = { hecho: {}, tutor: {}, codigo: {}, prep: {}, ficha: {}, rubrica: {}, lista: {}, quiz: {}, acceso: {}, letra: 1, tema: '' };
  let S = Object.assign({}, VACIO), guarda = true;
  try { const g = JSON.parse(localStorage.getItem(CLAVE) || '{}'); S = Object.assign({}, VACIO, g); for (const k in VACIO) if (typeof VACIO[k] === 'object' && (typeof S[k] !== 'object' || !S[k])) S[k] = {}; } catch (e) { guarda = false; }
  function persiste() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { guarda = false; } }

  const ICON = {
    check: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg>',
    copy: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><rect x="7" y="7" width="9" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13 7V4.5A1.5 1.5 0 0011.5 3h-6A1.5 1.5 0 004 4.5v8A1.5 1.5 0 005.5 14H7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    up: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><path d="M5 12l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><path d="M8 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    left: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><path d="M12 5l-5 5 5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down2: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><path d="M10 3v10m0 0l-4-4m4 4l4-4M4 16h12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ext: '<svg viewBox="0 0 20 20" width="1em" height="1em" aria-hidden="true"><path d="M11 4h5v5M16 4l-7 7M14 11v4.5a.5.5 0 01-.5.5h-9a.5.5 0 01-.5-.5v-9a.5.5 0 01.5-.5H9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  let tToast = 0;
  function aviso(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tToast); tToast = setTimeout(() => el.classList.remove('on'), 3600); }

  async function copia(texto, mensaje) {
    try { await navigator.clipboard.writeText(texto); aviso(mensaje || 'Copiado. Pégalo con Ctrl+V.'); return true; }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = texto; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-999px;top:0';
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} ta.remove();
      aviso(ok ? (mensaje || 'Copiado. Pégalo con Ctrl+V.') : 'No se pudo copiar. Selecciona el texto y usa Ctrl+C.'); return ok;
    }
  }

  function descarga(nombre, contenido, tipo) {
    const blob = contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo || 'text/plain;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------- avance ---------- */
  function itemsDia(n) {
    return [
      { id: 'd' + n + '-video', est: 1, t: 'Vi la guía en video' },
      { id: 'd' + n + '-sim', est: 2, t: 'Exploré el simulador' },
      ...X.celdas[n].map(c => ({ id: c.id, est: 3, t: 'Celda: ' + c.titulo })),
      { id: 'd' + n + '-tutor', est: 4, t: 'Recorrí los nueve pasos con el chatbot' },
      ...X.retos[n].map(r => ({ id: r.id, est: 5, t: 'Reto: ' + r.titulo })),
      { id: 'd' + n + '-quiz', est: 5, t: 'Respondí bien las preguntas' },
      { id: 'd' + n + '-entrega', est: 6, t: 'Guardé mi evidencia' }
    ];
  }
  const hecho = id => !!S.hecho[id];
  function avanceDia(n) { const it = itemsDia(n), k = it.filter(i => hecho(i.id)).length; return { k, total: it.length, pct: Math.round(100 * k / it.length) }; }
  function avanceEst(n, est) { const it = itemsDia(n).filter(i => i.est === est), k = it.filter(i => hecho(i.id)).length; return { k, total: it.length, listo: k === it.length }; }
  function avanceTotal() { let k = 0, t = 0; for (let n = 1; n <= 5; n++) { const a = avanceDia(n); k += a.k; t += a.total; } return { k, total: t, pct: Math.round(100 * k / t) }; }
  const oyentes = new Set();
  function marca(id, valor) {
    const v = valor !== false;
    if (!!S.hecho[id] === v) return false;
    if (v) S.hecho[id] = Date.now(); else delete S.hecho[id];
    persiste(); oyentes.forEach(f => f(id, v)); return true;
  }

  function anillo(pct, tam) {
    const r = 15.5, c = 2 * Math.PI * r, s = tam || 36;
    return '<svg class="ring' + (pct >= 100 ? ' full' : '') + '" viewBox="0 0 40 40" width="' + s + '" height="' + s + '" aria-hidden="true"><circle cx="20" cy="20" r="' + r + '" class="ring-bg"/><circle cx="20" cy="20" r="' + r + '" class="ring-fg" stroke-dasharray="' + (c * pct / 100).toFixed(2) + ' ' + c.toFixed(2) + '" transform="rotate(-90 20 20)"/>' +
      (pct >= 100 ? '<path d="M13.5 20.5l4.5 4.5 8.5-9.5" class="ring-ok"/>' : '') + '</svg>';
  }

  /* fecha del curso en hora de Lima */
  function hoyLima() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function diaDeHoy() { const i = X.fechas.indexOf(hoyLima()); return i < 0 ? 0 : i + 1; }

  window.A = { C, X, $, $$, esc, num, fmt, ICON, aviso, copia, descarga, itemsDia, hecho, marca, avanceDia, avanceEst, avanceTotal, anillo, hoyLima, diaDeHoy, persiste,
    get S() { return S; }, reinicia() { S = JSON.parse(JSON.stringify(VACIO)); persiste(); }, alMarcar: f => oyentes.add(f), puedeGuardar: () => guarda };
})();

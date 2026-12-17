/* Navegación y páginas: inicio, sesiones (seis estaciones), glosario y avance. */
'use strict';
(function () {
  const A = window.A, W = window.W, { C, X, $, $$, esc, ICON, aviso, copia, descarga, hecho, marca, persiste } = A;
  const S = () => A.S;
  const app = $('#app');
  const EST = [['Mira', 'La guía en video'], ['Explora', 'El simulador'], ['Programa', 'Python en vivo'], ['Con IA', 'Tu chatbot tutor'], ['Retos', 'Practica y mide'], ['Entrega', 'Tu evidencia']];
  const BOTS = [['ChatGPT', 'https://chatgpt.com/'], ['Gemini', 'https://gemini.google.com/'], ['Claude', X.claudeUrl]];
  const SIM = {
    1: ['¿Cuánto cobre hay?', 'Mueve el tonelaje y la ley. Mira cómo cambia el cobre contenido y qué pasa si olvidas dividir entre 100.'],
    2: ['La ley de corte, a la vista', 'Mueve el corte y cambia la regla. Cuenta cuántas muestras cumplen antes de mirar el número.'],
    3: ['¿Media simple o media ponderada?', 'Cambia los tonelajes y observa cuál de las dos medias se mueve.'],
    4: ['Leer un histograma y un perfil', 'Cambia los intervalos del histograma y mueve la ley de corte sobre el perfil del sondaje.'],
    5: ['Planifica tu proyecto', 'Elige una ruta y completa tu ficha. Es lo que entregarás hoy.']
  };
  let limpiar = [], actual = { v: 'inicio' };
  const RF = window.REFUERZO || null;

  /* ---------- rutas ---------- */
  function primeraPendiente(n) { for (let k = 1; k <= 6; k++) if (!A.avanceEst(n, k).listo) return k; return 1; }
  function ruta() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (p[0] === 'dia') { const n = +p[1]; if (n >= 1 && n <= 5) { let k = +p[2]; if (!(k >= 1 && k <= 6)) k = primeraPendiente(n); return { v: 'dia', n, k }; } }
    if (p[0] === 'glosario' || p[0] === 'avance' || (p[0] === 'refuerzo' && RF)) return { v: p[0] };
    return { v: 'inicio' };
  }
  function pinta() {
    limpiar.forEach(f => { try { f(); } catch (_) {} }); limpiar = []; W.limpiaEditores();
    $$('video', app).forEach(v => { try { v.pause(); } catch (_) {} });
    if (!tieneAcceso()) { document.body.classList.add('cerrado'); actual = { v: 'puerta' }; puerta(); window.scrollTo(0, 0); return; }
    document.body.classList.remove('cerrado');
    actual = ruta();
    if (actual.v === 'dia') dia(actual.n, actual.k); else if (actual.v === 'glosario') glosario(); else if (actual.v === 'avance') avance(); else if (actual.v === 'refuerzo') refuerzo(); else inicio();
    cromo();
    window.scrollTo(0, 0);
    try { app.focus({ preventScroll: true }); } catch (_) {}
    W.refrescaEditores();
    if (irA) { const o = irA; irA = null; const gq = o.g && $('#gq'); if (gq) { gq.value = o.g; gq.dispatchEvent(new Event('input')); } const el = o.id && document.getElementById(o.id); if (el) el.scrollIntoView({ block: 'start' }); }
  }

  /* ---------- barra superior ---------- */
  function cromo() {
    const t = A.avanceTotal();
    $('#pill').innerHTML = A.anillo(t.pct, 22) + '<span class="pl">Mi avance</span><span>' + t.pct + ' %</span>';
    $('#pill').setAttribute('aria-label', 'Mi avance: ' + t.pct + ' por ciento');
    const clave = actual.v === 'dia' ? 'd' + actual.n : actual.v;
    $$('[data-nav]').forEach(a => { if (a.dataset.nav === clave) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-nav^=d]').forEach(a => a.classList.toggle('full', A.avanceDia(+a.dataset.nav.slice(1)).pct === 100));
    $$('[data-nav^=d]').forEach(a => a.classList.toggle('cerr', !puede(+a.dataset.nav.slice(1))));
    if (actual.v !== 'dia') return;
    const n = actual.n, av = A.avanceDia(n), r = $('#dia-ring');
    if (r) r.innerHTML = A.anillo(av.pct, 64) + '<span><b>' + av.pct + ' %</b>' + av.k + ' de ' + av.total + '</span>';
    $$('.steps a').forEach(a => { const e = A.avanceEst(n, +a.dataset.est); a.classList.toggle('done', e.listo); $('.st-n', a).innerHTML = e.listo ? ICON.check : a.dataset.est; });
    const sig = $('#sig'); if (sig) sig.classList.toggle('ghost', !A.avanceEst(n, actual.k).listo);
  }
  A.alMarcar((id, v) => {
    cromo(); rfAnillo();
    const m = /^d(\d)/.exec(id);
    if (v && m && A.avanceDia(+m[1]).pct === 100) aviso('Sesión del ' + C.days[+m[1] - 1].day.toLowerCase() + ' completa. Buen trabajo.');
  });

  /* ---------- piezas comunes ---------- */
  const DICT = [[/colab punto research punto google punto com/gi, 'colab.research.google.com'], [/punto i pe i griega ene be/gi, '.ipynb'], [/punto equis ele ese equis/gi, '.xlsx'], [/punto pe ene ge/gi, '.png'], [/punto ce ese uve/gi, '.csv']];
  function transcripcion(v) {
    let t = v.captions.split('\n').filter(l => l.trim() && !/^WEBVTT/.test(l) && !/-->/.test(l) && !/^\d+$/.test(l.trim())).join(' ').replace(/\s+/g, ' ');
    DICT.forEach(([a, b]) => { t = t.replace(a, b); });
    return t;
  }
  function videoBox(v) { // MP4 primero (lo reproduce cualquier navegador) y WebM de respaldo; los subtítulos van dentro del video
    const b = 'videos/' + v.file.replace(/\.webm$/, '');
    return '<div class="video-box"><video controls playsinline preload="metadata" poster="assets/poster_' + v.id + '.png?v=9"><source src="' + b + '.mp4?v=9" type="video/mp4"><source src="' + b + '.webm?v=9" type="video/webm">Tu navegador no reproduce este video. Lee la transcripción.</video></div>';
  }
  function videoHTML(v, visto) {
    return '<div class="video-grid">' + videoBox(v) +
      '<aside class="video-side"><p class="over">Mientras miras</p><p class="task">' + esc(v.task) + '</p>' +
      (visto != null ? '<button type="button" class="btn' + (visto ? ' ghost' : '') + '" data-visto>' + (visto ? ICON.check + ' Video visto' : 'Ya vi el video') + '</button>' : '') +
      '<details><summary>Leer la transcripción</summary><p>' + esc(transcripcion(v)) + '</p></details>' +
      (v.external ? '<p class="cap"><a href="' + esc(v.external) + '" target="_blank" rel="noopener">Video de apoyo en YouTube ' + ICON.ext + '</a><br>' + esc(v.source) + '</p>' : '') +
      '</aside></div>';
  }
  function bindVideo(root, id) {
    const v = $('video', root), b = $('[data-visto]', root);
    const listo = () => { if (marca(id) && b) { b.classList.add('ghost'); b.innerHTML = ICON.check + ' Video visto'; } };
    if (b) b.onclick = () => { if (hecho(id)) aviso('Ya estaba marcado como visto.'); else listo(); };
    if (v) { v.addEventListener('ended', listo); v.addEventListener('timeupdate', () => { if (v.duration && v.currentTime / v.duration > 0.9) listo(); }); }
  }
  const bloque = (t, extra) => '<div class="codeblock"><pre>' + esc(t) + '</pre><button type="button" class="btn ghost sm" data-copia="' + esc(t) + '"' + (extra || '') + '>' + ICON.copy + ' Copiar</button></div>';
  function bindCopias(root) { $$('[data-copia]', root).forEach(b => b.onclick = () => copia(b.dataset.copia, b.dataset.msg || 'Copiado. Pégalo con Ctrl+V.')); }

  const LOGO = '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5.5 40 14.75v18.5L24 42.5 8 33.25v-18.5z" fill="var(--cta)" stroke="var(--cta)" stroke-width="5" stroke-linejoin="round"/><path d="M16.5 17.5 24 24l-7.5 6.5M27 31h6.5" fill="none" stroke="var(--cta-ink)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* ---------- iconos, sesión en curso y temario ---------- */
  const K = window.IK || {}, ik = n => K[n] || '';
  const ICO = { nivel: ik('chart-no-axes-column'), cal: ik('calendar-days'), reloj: ik('clock'), code: ik('code'), reto: ik('target'), cu: ik('flask-conical') };
  const EICO = ['circle-play', 'sliders-horizontal', 'terminal', 'sparkles', 'target', 'file-check'].map(ik);
  const h2 = (i, t) => '<h2 class="hi"><span class="hi-i">' + ik(i) + '</span><span>' + t + '</span></h2>';
  const h3 = (i, t) => '<h3 class="hi3">' + ik(i) + '<span>' + t + '</span></h3>';
  const COLAB = '<img class="lg" src="assets/logos/colab.svg?v=7" alt="" width="18" height="18">';
  const MARCAS = [['python', 'Python', 'El lenguaje del taller. Lo escribes y lo ejecutas desde el lunes.'], ['colab', 'Google Colab', 'El cuaderno en el navegador donde guardas tu trabajo.'], ['pandas', 'pandas', 'Lee tus tablas de Excel y CSV y calcula promedios.'], ['matplotlib', 'Matplotlib', 'Dibuja histogramas y perfiles de sondaje.'], ['excel', 'Excel', 'Tus datos de siempre: los abres desde Python.']];
  const mins = s => Math.max(1, Math.round(s / 60)) + ' min';
  function metaEst(d, k) {
    const n = d.n;
    if (k === 1) { const v = C.videos.find(x => x.id === d.video); return [v.title, 'Video · ' + mins(v.duration)]; }
    if (k === 2) return [SIM[n][0], 'Simulador interactivo'];
    if (k === 3) return ['Python en vivo', X.celdas[n].length + ' celdas que se ejecutan aquí'];
    if (k === 4) return ['El chatbot como tutor', d.tutorSteps.length + ' pasos con ChatGPT, Gemini o Claude'];
    if (k === 5) return ['Retos y preguntas', X.retos[n].length + ' retos y ' + (X.preguntas[n].length + 1) + ' preguntas'];
    return ['Tu evidencia', X.entregables[n].length + ' comprobaciones de entrega'];
  }
  function sesion() {
    const now = Date.now();
    for (let i = 0; i < 5; i++) { const ini = Date.parse(X.fechas[i] + 'T' + (RF && RF.inicio && i + 1 === RF.dia ? RF.inicio : '15:00') + ':00-05:00'), fin = ini + 2 * 3600e3; if (now < ini) return { e: 'antes', n: i + 1, ms: ini - now }; if (now < fin) return { e: 'vivo', n: i + 1, ms: fin - now }; }
    return { e: 'fin', n: 0, ms: 0 };
  }
  function cdHTML(ms) { const t = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60, p = v => String(v).padStart(2, '0'); return (d ? '<span><b>' + p(d) + '</b>d</span><i>:</i>' : '') + '<span><b>' + p(h) + '</b>h</span><i>:</i><span><b>' + p(m) + '</b>m</span><i>:</i><span><b>' + p(s) + '</b>s</span>'; }
  function bandHTML(s) {
    if (s.e === 'fin') return '<span class="live off">Taller terminado</span><div class="band-t"><b>El material sigue abierto</b><span>Repite cualquier sesión y termina tus retos pendientes.</span></div><a class="btn band-b" href="#/avance">Ver mi avance</a>';
    if (RF && A.hoyLima() === RF.fecha && s.n === RF.dia) return '<span class="live ' + (s.e === 'vivo' ? 'on' : 'off') + '">' + (s.e === 'vivo' ? 'En vivo' : 'Hoy') + '</span><div class="band-t"><b>Hoy, clase virtual · Refuerzo de listas, if y for</b><span>' + (s.e === 'vivo' ? 'Estamos en clase. La sesión termina en' : 'La clase empieza a las ' + (RF.empieza || '3:00 p. m.') + ' Faltan') + '</span></div><div class="cd" id="cd" role="timer" aria-label="Cuenta regresiva"></div><a class="btn band-b" href="#/refuerzo">Entrar al refuerzo ' + ICON.right + '</a>';
    const d = C.days[s.n - 1], hoy = A.diaDeHoy() === s.n;
    return '<span class="live ' + (s.e === 'vivo' ? 'on' : 'off') + '">' + (s.e === 'vivo' ? 'En vivo' : hoy ? 'Hoy' : 'Próxima sesión') + '</span><div class="band-t"><b>' + d.day + ' ' + d.date + ' · ' + esc(d.title) + '</b><span>' + (s.e === 'vivo' ? 'Estamos en clase. La sesión termina en' : 'La sesión empieza a las 3:00 p. m. Faltan') + '</span></div><div class="cd" id="cd" role="timer" aria-label="Cuenta regresiva"></div><a class="btn band-b" href="#/dia/' + s.n + '">' + (puede(s.n) ? 'Entrar a la sesión ' : 'Ver el adelanto ') + ICON.right + '</a>';
  }

  /* ---------- inicio ---------- */
  const DEMO = { id: 'demo', titulo: 'Tu primer programa, ahora mismo', texto: 'Pulsa Ejecutar. Luego cambia 1.2 por otra ley y vuelve a ejecutar. Eso es programar: escribir una instrucción, ejecutarla y comprobar el resultado.', codigo: 'tonelaje_t = 1000\nley_cu_pct = 1.2\ncobre_t = tonelaje_t * ley_cu_pct / 100\nprint("Cobre contenido:", cobre_t, "t")', espera: ['Cobre contenido: 12\\.0 t'], debe: 'Debe aparecer: Cobre contenido: 12.0 t' };
  const FAQ = [
    ['¿Tengo que instalar algo?', 'No. Python se ejecuta dentro de esta página y también en Google Colab, que funciona en el navegador. Solo necesitas internet y una cuenta de Google para Colab.'],
    ['Nunca he programado. ¿Podré seguir el taller?', 'Sí. El taller empieza desde cero. Cada sesión tiene un video corto, un simulador, celdas que se ejecutan con un botón y retos que se corrigen solos. Equivocarse aquí no rompe nada.'],
    ['¿Se guarda mi avance?', 'Sí, en este navegador y en este equipo. No se envía a ningún servidor. Si cambias de equipo, ingresa otra vez con tu código: el avance empieza de nuevo en ese equipo. Tu evidencia real es el cuaderno guardado en tu Drive.'],
    ['¿Qué chatbot debo usar?', 'El que ya uses: ChatGPT, Gemini o Claude. El método es el mismo con cualquiera: pides con contexto, datos y una prueba, y verificas la respuesta con un cálculo a mano.'],
    ['¿Puedo usar mis propios datos?', 'El viernes, si quieres. Solo con autorización y sin datos confidenciales ni personales. Los archivos del curso son simulados y sirven para todo el recorrido.'],
    ['¿Los datos del curso son reales?', 'No. Son datos simulados con fines didácticos. Las leyes de corte y los resultados no indican rentabilidad ni describen un yacimiento real.'],
    ['¿Qué hago si una celda tarda mucho?', 'La primera ejecución descarga Python en tu navegador y puede tardar unos segundos; las de pandas y gráficos, un poco más. Si se queda detenida, pulsa Detener o Reiniciar Python y vuelve a ejecutar desde la primera celda.']
  ];
  function inicio() {
    document.title = 'Python práctico · Geología · UNA Puno';
    const hoy = A.diaDeHoy(), s0 = sesion(), v0 = C.videos[0], nom = ((S().acceso || {}).nombre || '').split(' ')[0], t = A.avanceTotal();
    const nCel = Object.values(X.celdas).reduce((a, b) => a + b.length, 0), nRet = Object.values(X.retos).reduce((a, b) => a + b.length, 0);
    const dn = hoy || s0.n, cta = s0.e === 'fin' ? ['#/avance', 'Ver mi avance'] : !puede(dn) ? ['#/dia/' + dn, 'Ver el adelanto del ' + C.days[dn - 1].day.toLowerCase()] : hoy ? ['#/dia/' + hoy, 'Entrar a la sesión de hoy'] : ['#/dia/' + s0.n, 'Empezar por el ' + C.days[s0.n - 1].day.toLowerCase()];
    const rfHoy = RF && A.hoyLima() === RF.fecha; if (rfHoy) { cta[0] = '#/refuerzo'; cta[1] = 'Entrar al refuerzo de hoy'; }
    app.innerHTML =
      '<section class="band" aria-label="Sesión en curso"><div class="wrap band-in" id="band"></div></section>' +
      (RF && !(rfHoy && s0.n === RF.dia) ? '<section class="rf-aviso" aria-label="Refuerzo"><div class="wrap rf-aviso-in"><span class="badge">' + (rfHoy ? 'Hoy' : 'Refuerzo') + '</span><div><b>Refuerzo: listas, if y for</b><span>' + rfCeldas().length + ' celdas cortas con el sondaje del curso, para repasar a tu ritmo.</span></div><a class="btn ghost sm" href="#/refuerzo">Entrar al refuerzo ' + ICON.right + '</a></div></section>' : '') +
      '<section class="curso"><div class="wrap curso-in"><div class="curso-t"><span class="insignia" aria-hidden="true">' + LOGO + '</span>' + (nom ? '<p class="hola">Hola, ' + esc(nom) + '</p>' : '') +
      '<h1>Taller de Python práctico con ayuda de la IA</h1><p class="curso-m"><b>Geología</b> · UNA Puno</p><p class="curso-m">Del 14 al 18 de diciembre de 2026 · 3:00 a 5:00 p. m.</p>' + (rfHoy && RF.horario ? '<p class="curso-m"><b>Hoy jueves: clase virtual de ' + RF.horario + '</b></p>' : '') +
      '<ul class="chips"><li>' + ICO.nivel + ' Nivel inicial</li><li>' + ICO.cal + ' 5 sesiones</li><li>' + ICO.reloj + ' 10 horas en sala</li><li>' + ICO.code + ' ' + nCel + ' celdas de Python</li><li>' + ICO.reto + ' ' + nRet + ' retos</li></ul>' +
      '<p class="lead">Empieza desde cero. Ejecutas Python en esta misma página, mueves los simuladores, resuelves retos que se corrigen solos y aprendes a pedirle ayuda a la IA comprobando cada resultado a mano.</p></div>' +
      '<aside class="curso-v"><div class="vcard">' + videoBox(v0) + '</div><a class="btn big wide" href="' + cta[0] + '">' + cta[1] + '</a><p class="cap">Video: cómo abrir el curso en Google Colab (' + mins(v0.duration) + ').</p></aside></div></section>' +

      '<div class="wrap"><div class="temario-g"><section class="temario" id="sesiones">' + h2('list-video', 'Contenido del taller') + '' + C.days.map((d, j) => { const av = A.avanceDia(d.n), cerr = !puede(d.n);
        return '<div class="tl-sec' + (cerr ? ' cerr' : '') + (hoy === d.n ? ' hoy' : '') + (j === 0 ? ' pri' : '') + (j === 4 ? ' ult' : '') + '"><h3><a href="#/dia/' + d.n + '">' + d.day + ' ' + d.date.split(' ')[0] + ' · ' + esc(d.title) + '</a>' + (hoy === d.n ? '<span class="badge">Hoy</span>' : '') + (cerr ? '<span class="badge cerr">' + ik('lock') + ' Se abre el ' + d.day.toLowerCase() + ' a las 3:00 p. m.</span>' : '') + '<small>' + (av.pct === 100 ? 'Completa' : av.k + ' de ' + av.total) + '</small></h3><ol class="tl">' +
          EST.map((e, i) => { const k = i + 1, m = metaEst(d, k), ok = A.avanceEst(d.n, k).listo; return '<li class="' + (ok ? 'ok' : '') + '"><a href="#/dia/' + d.n + '/' + k + '"><span class="tl-n">' + (ok ? ICON.check : k) + '</span><span class="tl-th">' + (k === 1 ? '<img src="assets/poster_' + d.video + '.png" alt="" loading="lazy">' : EICO[i]) + '</span><span class="tl-x"><b>' + e[0] + ': ' + esc(m[0]) + '</b><small>' + m[1] + (ok ? ' · Hecho' : '') + '</small></span></a></li>'; }).join('') + '</ol></div>'; }).join('') + '</section>' +
      '<aside class="lado"><section class="panel">' + h3('trophy', 'Tu avance') + '<div class="lado-av">' + A.anillo(t.pct, 58) + '<div><b>' + t.pct + ' %</b><span>' + t.k + ' de ' + t.total + ' actividades</span></div></div><a class="btn ghost sm" href="#/avance">Ver mi registro</a></section>' +
      '<section class="panel">' + h3('list-checks', 'Antes de empezar') + '<ul class="checks" id="prep">' + X.preparacion.map((p, i) => '<li><label><input type="checkbox" data-prep="' + i + '"' + (S().prep[i] ? ' checked' : '') + '><span>' + esc(p) + '</span></label></li>').join('') + '</ul><p class="cont" id="prepc"></p>' +
      '<div class="row"><a class="btn ghost sm" href="https://colab.research.google.com/" target="_blank" rel="noopener">' + COLAB + 'Google Colab ' + ICON.ext + '</a>' + BOTS.map(b => '<a class="btn ghost sm" href="' + b[1] + '" target="_blank" rel="noopener">' + b[0] + ' ' + ICON.ext + '</a>').join('') + '</div></section></aside></div>' +

      '<section class="sec">' + h2('terminal', 'Pruébalo ahora') + '<p class="lead">No hay nada que instalar. Esta celda ejecuta Python de verdad dentro de tu navegador.</p>' + W.celdaHTML(DEMO, 0) + '</section>' +

      '<section class="sec">' + h2('layers', 'Herramientas del taller') + '<p class="lead">Lo que vas a usar esta semana. Python, Colab, pandas y Matplotlib funcionan en el navegador: no instalas nada.</p><ul class="marcas">' + MARCAS.map(m => '<li><span class="marca-t"><img src="assets/logos/' + m[0] + '.svg?v=7" alt="" width="40" height="40" loading="lazy"></span><b>' + m[1] + '</b><small>' + m[2] + '</small></li>').join('') + '</ul></section>' +

      '<section class="sec">' + h2('download', 'Descargas') + '<div class="down-grid">' +
      '<div class="panel">' + h3('book-open', 'Guías') + '<ul class="files"><li><a href="guias/Guia_del_participante.pdf" target="_blank" rel="noopener">Guía del participante (PDF)</a></li><li><a href="guias/Aprender_con_chatbots.pdf" target="_blank" rel="noopener">Aprender con chatbots (PDF)</a></li></ul></div>' +
      '<div class="panel">' + h3('notebook-text', 'Cuadernos de Colab') + '<ul class="files"><li><a href="' + C.masterColabUrl + '" target="_blank" rel="noopener">Abrir el curso completo en Colab ' + ICON.ext + '</a></li>' + C.days.map(d => puede(d.n) ? '<li><a href="cuadernos/' + d.notebook + '" download>' + d.day + ' (.ipynb)</a></li>' : '<li class="cerr">' + ik('lock') + '<span>' + d.day + ' (.ipynb) · se abre ese día a las 3:00 p. m.</span></li>').join('') + '<li><a href="cuadernos/00_Curso_completo_Geologia.ipynb" download>Curso completo (.ipynb)</a></li></ul></div>' +
      '<div class="panel">' + h3('file-spreadsheet', 'Datos simulados') + '<ul class="files"><li><a href="datos/muestras_geologia.xlsx" download>muestras_geologia.xlsx</a></li><li><a href="datos/muestras_geologia.csv" download>muestras_geologia.csv</a></li><li><a href="datos/muestras_con_errores.csv" download>muestras_con_errores.csv</a></li><li><a href="datos/sondaje.csv" download>sondaje.csv</a></li></ul><p class="cap">12 muestras de tres tipos de roca y un sondaje de siete tramos.</p></div>' +
      '</div></section>' +

      '<section class="sec">' + h2('circle-help', 'Preguntas frecuentes') + '<div class="faq">' + FAQ.map(q => '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>').join('') + '</div></section></div>';

    const band = $('#band'), ll = llaves(), tic = () => { if (llaves() !== ll) { pinta(); return; } const s = sesion(), k = s.e + s.n; if (band.dataset.k !== k) { band.dataset.k = k; band.innerHTML = bandHTML(s); } const cd = $('#cd', band); if (cd) cd.innerHTML = cdHTML(s.ms); };
    tic(); const iv = setInterval(tic, 1000); limpiar.push(() => clearInterval(iv));
    W.bindCelda(DEMO, $('#demo', app), 1);
    $$('.files a', app).forEach(l => { const h = l.getAttribute('href') || ''; l.insertAdjacentHTML('afterbegin', /colab/.test(h) ? COLAB : ik(/\.pdf$/.test(h) ? 'file-text' : /\.ipynb$/.test(h) ? 'notebook-text' : 'file-spreadsheet')); });
    bindVideo(app, 'v00');
    const cuenta = () => { const k = X.preparacion.filter((p, i) => S().prep[i]).length; $('#prepc').innerHTML = k === X.preparacion.length ? '<b>Todo listo.</b>' : 'Listo: <b>' + k + ' de ' + X.preparacion.length + '</b>'; };
    $$('[data-prep]', app).forEach(c => c.onchange = () => { S().prep[c.dataset.prep] = c.checked; persiste(); cuenta(); });
    cuenta();
  }

  /* ---------- acceso con código ---------- */
  const ACC = window.CURSO_ACCESOS || { sal: '', vueltas: 1, claves: [] };
  async function huella(codigo) {
    const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(codigo), 'PBKDF2', false, ['deriveBits']);
    const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: e.encode(ACC.sal), iterations: ACC.vueltas, hash: 'SHA-256' }, k, 128);
    return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  function tieneAcceso() { const a = S().acceso; return !!(a && a.h && ACC.claves.includes(a.h)); }
  /* Martes a viernes: cada sesión se abre a las 3:00 p. m. de su día. Antes solo se ve un adelanto. El docente ve todo. */
  const abreMs = n => Date.parse(X.fechas[n - 1] + 'T15:00:00-05:00');
  const esDocente = () => !!(ACC.docente && (S().acceso || {}).h === ACC.docente);
  const puede = n => n <= 1 || Date.now() >= abreMs(n) || esDocente();
  const abreTxt = n => 'el ' + C.days[n - 1].day.toLowerCase() + ' ' + C.days[n - 1].date + ' a las 3:00 p. m.';
  const llaves = () => C.days.map(d => puede(d.n) ? 1 : 0).join('');
  let fallos = 0, bloqueo = 0;
  function puerta() {
    document.title = 'Ingresar · Python práctico';
    app.innerHTML = '<section class="puerta"><form class="puerta-c" id="pf" novalidate autocomplete="off"><span class="insignia" aria-hidden="true">' + LOGO + '</span><h1>Ingresa con tu código</h1><p class="lead">Escribe los seis dígitos de tu tarjeta de acceso. Se entrega en la sala, al iniciar el taller.</p>' +
      '<div class="field"><label for="pc">Código de acceso</label><input id="pc" class="codigo" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000 000" aria-describedby="pm"></div>' +
      '<div class="field"><label for="pn">Tu nombre y apellido</label><input id="pn" type="text" maxlength="60" placeholder="Así aparecerá en tu ficha de entrega" autocomplete="name"></div>' +
      '<p class="pm" id="pm" role="alert"></p><button class="btn big" type="submit" id="pb">Entrar al taller ' + ICON.right + '</button>' +
      '<p class="cap">Tu nombre y tu avance se guardan solo en este equipo. Si no tienes código, pídelo al docente del taller.</p></form>' +
      '<aside class="puerta-l"><p class="over">Taller · 14 al 18 de diciembre de 2026 · UNA Puno</p><h2>Python práctico para Geología</h2><ul class="logros ic"><li>' + ik('terminal') + '<span>Python que se ejecuta aquí mismo, sin instalar nada</span></li><li>' + ik('sliders-horizontal') + '<span>Simuladores, retos y preguntas con corrección inmediata</span></li><li>' + ik('circle-play') + '<span>Seis videos cortos y cuadernos para Google Colab</span></li><li>' + ik('sparkles') + '<span>Una guía paso a paso para trabajar con la IA</span></li></ul><p class="over marcas-o">Vas a trabajar con</p><ul class="marcas-f">' + MARCAS.map(m => '<li><img src="assets/logos/' + m[0] + '.svg?v=7" alt="' + m[1] + '" title="' + m[1] + '" width="30" height="30"></li>').join('') + '</ul></aside></section>';
    const pc = $('#pc'), pn = $('#pn'), pb = $('#pb'), pm = $('#pm'), msg = (t, ok) => { pm.textContent = t; pm.className = 'pm' + (ok ? ' ok' : ''); };
    pc.oninput = () => { const d = pc.value.replace(/\D/g, '').slice(0, 6); pc.value = d.length > 3 ? d.slice(0, 3) + ' ' + d.slice(3) : d; if (d.length === 6 && !pn.value.trim()) pn.focus(); };
    $('#pf').onsubmit = async ev => {
      ev.preventDefault();
      const cod = pc.value.replace(/\D/g, ''), nom = pn.value.trim().replace(/\s+/g, ' ');
      if (Date.now() < bloqueo) { msg('Espera ' + Math.ceil((bloqueo - Date.now()) / 1000) + ' segundos antes de intentar otra vez.'); return; }
      if (cod.length !== 6) { msg('El código tiene seis dígitos.'); pc.focus(); return; }
      if (nom.length < 3) { msg('Escribe tu nombre: aparecerá en tu ficha de entrega.'); pn.focus(); return; }
      pb.disabled = true; msg('Comprobando tu código…', true);
      let h;
      try { h = await huella(cod); } catch (e) { msg('Este navegador no puede comprobar el código. Usa Chrome, Edge o Firefox actualizados.'); pb.disabled = false; return; }
      if (ACC.claves.includes(h)) { S().acceso = { h, nombre: nom, desde: Date.now() }; if (!S().ficha.nombre) S().ficha.nombre = nom; persiste(); pinta(); aviso('Te damos la bienvenida, ' + nom.split(' ')[0] + '.'); }
      else { pb.disabled = false; if (++fallos >= 5) { fallos = 0; bloqueo = Date.now() + 30000; msg('Demasiados intentos. Espera 30 segundos y revisa tu tarjeta.'); } else msg('Ese código no es válido. Revisa los seis dígitos de tu tarjeta.'); pc.select(); }
    };
    pc.focus();
  }

  /* ---------- buscador ---------- */
  const sinTilde = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let indice = null, irA = null;
  function armaIndice() {
    const r = [];
    C.days.forEach(d => { const n = d.n, D = d.day;
      r.push({ t: D + ': ' + d.title, s: 'Sesión ' + n + ' de 5', h: '#/dia/' + n + '/1', x: d.short + ' ' + d.goal });
      for (let k = 2; k <= 6; k++) { const m = metaEst(d, k); r.push({ t: m[0], s: D + ' · ' + EST[k - 1][0], h: '#/dia/' + n + '/' + k, x: m[1] }); }
      X.celdas[n].forEach(c => r.push({ t: c.titulo, s: D + ' · Celda de Python', h: '#/dia/' + n + '/3', id: c.id, x: c.texto + ' ' + c.codigo }));
      X.retos[n].forEach(c => r.push({ t: c.titulo, s: D + ' · Reto', h: '#/dia/' + n + '/5', id: c.id, x: c.texto })); });
    if (RF) { r.push({ t: 'Refuerzo: ' + RF.titulo, s: 'Refuerzo', h: '#/refuerzo', x: RF.lead + ' arreglo array lista condición ciclo' }); rfCeldas().forEach(c => r.push({ t: c.titulo, s: 'Refuerzo · Celda de Python', h: '#/refuerzo', id: c.id, x: c.texto + ' ' + c.codigo })); }
    X.glosario.forEach(g => r.push({ t: g[0], s: 'Glosario', h: '#/glosario', g: g[0], x: g[1] }));
    r.forEach(e => { e.nt = sinTilde(e.t); e.nx = sinTilde(e.s + ' ' + e.x); });
    return r;
  }
  (function () {
    const q = $('#q'), qr = $('#qr'); let res = [];
    const cierra = () => { qr.hidden = true; qr.innerHTML = ''; };
    const va = e => { irA = e; cierra(); q.value = ''; q.blur(); if (location.hash === e.h) pinta(); else location.hash = e.h; };
    const busca = () => { const t = sinTilde(q.value.trim()); if (t.length < 2) { cierra(); return; } indice = indice || armaIndice();
      res = indice.filter(e => e.nt.includes(t)).concat(indice.filter(e => !e.nt.includes(t) && e.nx.includes(t))).slice(0, 7);
      qr.innerHTML = res.length ? res.map((e, i) => '<li><a href="' + e.h + '" data-i="' + i + '"><b>' + esc(e.t) + '</b><small>' + esc(e.s) + '</small></a></li>').join('') : '<li class="nada">Sin resultados. Prueba con otra palabra, por ejemplo: ley, promedio, gráfico.</li>';
      qr.hidden = false; };
    q.addEventListener('input', busca); q.addEventListener('focus', busca);
    q.addEventListener('keydown', e => { if (e.key === 'Escape') { cierra(); q.blur(); } if (e.key === 'Enter' && res.length && !qr.hidden) { e.preventDefault(); va(res[0]); } if (e.key === 'ArrowDown' && !qr.hidden) { const a = $('a', qr); if (a) { e.preventDefault(); a.focus(); } } });
    qr.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); va(res[+a.dataset.i]); } });
    qr.addEventListener('keydown', e => { const a = document.activeElement, li = a && a.parentElement; if (e.key === 'ArrowDown' && li && li.nextElementSibling) { e.preventDefault(); $('a', li.nextElementSibling).focus(); } if (e.key === 'ArrowUp' && li) { e.preventDefault(); (li.previousElementSibling ? $('a', li.previousElementSibling) : q).focus(); } if (e.key === 'Escape') { cierra(); q.focus(); } });
    document.addEventListener('click', e => { if (!e.target.closest('.buscar')) cierra(); });
  })();

  /* ---------- sesión ---------- */
  function adelanto(d) {
    const n = d.n, ant = ['#/dia/' + (n - 1), C.days[n - 2].day];
    document.title = d.day + ': ' + d.title + ' · Python práctico';
    app.innerHTML = '<div class="wrap"><header class="dia-h"><div><p class="over">Sesión ' + n + ' de 5 <span class="badge cerr">' + ik('lock') + ' Adelanto</span></p><h1>' + esc(d.title) + '</h1><ul class="chips"><li>' + ICO.cal + ' ' + d.day + ' ' + d.date + '</li><li>' + ICO.reloj + ' 3:00 a 5:00 p. m.</li></ul><p class="lead">' + esc(d.goal) + '</p></div></header>' +
      '<section class="cerrada"><div class="cerrada-t"><span class="hi-i">' + ik('lock') + '</span><div><h2>Esta sesión se abre ' + abreTxt(n) + '</h2><p>Por ahora puedes ver de qué trata. Las actividades se activan solas al empezar la clase.</p></div></div><div class="cd" id="cd2" role="timer" aria-label="Tiempo que falta para que se abra la sesión"></div></section>' +
      '<div class="adel"><div class="adel-v"><img src="assets/poster_' + d.video + '.png?v=9" alt="" width="1280" height="720"></div><ol class="adel-l">' + EST.map((e, i) => { const m = metaEst(d, i + 1); return '<li><span class="tl-th">' + EICO[i] + '</span><span class="tl-x"><b>' + e[0] + ': ' + esc(m[0]) + '</b><small>' + m[1] + '</small></span>' + ik('lock') + '</li>'; }).join('') + '</ol></div>' +
      '<nav class="pager" aria-label="Avanzar"><a class="btn ghost" href="' + ant[0] + '">' + ICON.left + ' ' + ant[1] + '</a><a class="btn ghost" href="#/">Volver al inicio</a></nav></div>';
    let iv = 0;
    const cd = $('#cd2'), tic = () => { const ms = abreMs(n) - Date.now(); if (ms <= 0) { clearInterval(iv); if (actual.v === 'dia' && actual.n === n) pinta(); return; } cd.innerHTML = cdHTML(ms); };
    iv = setInterval(tic, 1000); limpiar.push(() => clearInterval(iv)); tic();
  }
  function dia(n, k) {
    const d = C.days[n - 1];
    if (!puede(n)) { adelanto(d); return; }
    document.title = d.day + ': ' + d.title + ' · Python práctico';
    const ant = k > 1 ? ['#/dia/' + n + '/' + (k - 1), EST[k - 2][0]] : n > 1 ? ['#/dia/' + (n - 1) + '/6', C.days[n - 2].day] : ['#/', 'Inicio'];
    const sig = k < 6 ? ['#/dia/' + n + '/' + (k + 1), 'Siguiente: ' + EST[k][0]] : n < 5 ? ['#/dia/' + (n + 1) + '/1', 'Siguiente sesión: ' + C.days[n].day] : ['#/avance', 'Ver mi avance'];
    app.innerHTML = '<div class="wrap">' + (RF && n === RF.dia ? '<p class="note rf-nota">Antes de esta sesión conviene el <a href="#/refuerzo">refuerzo de listas, if y for</a>: el perfil del sondaje usa esas mismas piezas.</p>' : '') + (n > 1 && Date.now() < abreMs(n) ? '<p class="note">Vista de docente. Los participantes solo ven un adelanto de esta sesión hasta ' + abreTxt(n) + '</p>' : '') + '<header class="dia-h"><div><p class="over">Sesión ' + n + ' de 5' + (A.diaDeHoy() === n ? ' <span class="badge">Hoy</span>' : '') + '</p><h1>' + esc(d.title) + '</h1><ul class="chips"><li>' + ICO.cal + ' ' + d.day + ' ' + d.date + '</li><li>' + ICO.reloj + ' ' + (RF && RF.horario && n === RF.dia ? RF.horario + ' · virtual' : '3:00 a 5:00 p. m.') + '</li><li>' + ICO.code + ' ' + X.celdas[n].length + ' celdas de Python</li><li>' + ICO.reto + ' ' + X.retos[n].length + ' retos</li><li class="cu">' + ICO.cu + ' <b>Cu</b> = símbolo del cobre</li></ul><p class="lead">' + esc(d.goal) + '</p></div><div class="dia-ring" id="dia-ring"></div></header>' +
      '<nav class="steps" aria-label="Estaciones de la sesión">' + EST.map((e, i) => '<a href="#/dia/' + n + '/' + (i + 1) + '" data-est="' + (i + 1) + '"' + (k === i + 1 ? ' aria-current="step"' : '') + '><span class="st-n">' + (i + 1) + '</span><span class="st-t"><b>' + EICO[i] + e[0] + '</b><small>' + e[1] + '</small></span></a>').join('') + '</nav>' +
      '<section class="station" id="station" aria-label="' + EST[k - 1][0] + '"></section>' +
      '<nav class="pager" aria-label="Avanzar"><a class="btn ghost" href="' + ant[0] + '">' + ICON.left + ' ' + ant[1] + '</a><a class="btn ghost" id="sig" href="' + sig[0] + '">' + sig[1] + ' ' + ICON.right + '</a></nav></div>';
    [est1, est2, est3, est4, est5, est6][k - 1](d, $('#station'));
    const on = $('.steps [aria-current]'); if (on && on.scrollIntoView) try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (_) {}
  }

  function est1(d, root) {
    const v = C.videos.find(x => x.id === d.video), id = 'd' + d.n + '-video';
    root.innerHTML = '' + h2('circle-play', 'Mira la guía de hoy') + '<p class="lead">' + esc(v.title) + '. Son pocos minutos: pausa cuando el video lo pida y haz la tarea.</p>' + videoHTML(v, hecho(id)) +
      '<div class="two top"><section class="panel">' + h3('target', 'Al terminar la sesión podrás') + '<p>' + esc(d.goal) + '</p></section><section class="panel">' + h3('save', 'Lo que vas a guardar') + '<p>' + esc(d.evidence) + '</p></section></div>' +
      '<div class="row top"><a class="btn ghost" href="cuadernos/' + d.notebook + '" download>' + ICON.down2 + ' Descargar cuaderno</a><a class="btn ghost" href="' + d.colabUrl + '" target="_blank" rel="noopener">' + COLAB + 'Abrir en Colab ' + ICON.ext + '</a></div>';
    bindVideo(root, id);
  }

  function est2(d, root) {
    const n = d.n, id = 'd' + n + '-sim', s = W['sim' + n];
    root.innerHTML = h2('sliders-horizontal', SIM[n][0]) + '<p class="lead">' + SIM[n][1] + '</p>' + s.html();
    let usos = 0;
    s.bind(root, () => { if (++usos >= (n === 5 ? 1 : 4)) marca(id); });
  }

  const CHIP = { inactivo: ['', 'Python se inicia al ejecutar la primera celda'], cargando: ['wait', 'Preparando Python…'], listo: ['ok', 'Python listo'], error: ['bad', 'Python no pudo cargar: revisa tu conexión'] };
  function est3(d, root) {
    const n = d.n, celdas = X.celdas[n];
    root.innerHTML = '' + h2('terminal', 'Programa: Python en vivo') + '<p class="lead">Estas celdas se ejecutan aquí mismo, en tu navegador. Ve en orden: las variables se conservan de una celda a la siguiente, igual que en Colab.</p>' +
      '<div class="pybar"><span class="chip" id="pychip"></span><button type="button" class="btn ghost sm" id="pyreset">' + ik('rotate-ccw') + ' Reiniciar Python</button><a class="btn ghost sm" href="' + d.colabUrl + '" target="_blank" rel="noopener">' + COLAB + 'Abrir en Colab ' + ICON.ext + '</a><a class="btn ghost sm" href="cuadernos/' + d.notebook + '" download>' + ICON.down2 + ' Descargar cuaderno</a></div>' +
      celdas.map((c, i) => W.celdaHTML(c, i)).join('') +
      '<details class="colab"><summary>La misma sesión, paso a paso, en Google Colab</summary><ol class="pasos">' + d.steps.map(p => '<li><h4>' + esc(p.title) + '</h4><p>' + esc(p.text) + '</p>' + (p.code ? bloque(p.code, ' data-msg="Código copiado. En Colab, pégalo en una celda con Ctrl+V."') : '') + '<p class="chk"><b>Comprueba:</b> ' + esc(p.check) + '</p></li>').join('') + '</ol></details>';
    celdas.forEach(c => W.bindCelda(c, $('#' + c.id, root), n));
    bindCopias(root);
    const chip = $('#pychip', root), pone = e => { const c = CHIP[e] || CHIP.inactivo; chip.className = 'chip ' + c[0]; chip.textContent = c[1]; };
    pone(window.Py.estado()); limpiar.push(window.Py.alCambiar(pone));
    $('#pyreset', root).onclick = () => { window.Py.stop(); window.Py.warm(); aviso('Python se reinició. Ejecuta de nuevo desde la primera celda.'); };
    window.Py.warm();
  }

  function est4(d, root) {
    const n = d.n, id = 'd' + n + '-tutor', pasos = d.tutorSteps;
    let abierto = Math.min(S().tutor[n] || 0, pasos.length - 1);
    const extra = p => {
      if (p.kind === 'links') return '<div class="row"><a class="btn ghost" href="' + d.colabUrl + '" target="_blank" rel="noopener">' + COLAB + 'Abrir el cuaderno en Colab ' + ICON.ext + '</a>' + BOTS.map(b => '<a class="btn ghost" href="' + b[1] + '" target="_blank" rel="noopener">' + b[0] + ' ' + ICON.ext + '</a>').join('') + '</div>';
      if (p.kind === 'prompt') return '<div class="prompt">' + esc(d.prompt) + '</div><button type="button" class="btn" data-copia="' + esc(d.prompt) + '" data-msg="Petición copiada. Pégala en el chatbot con Ctrl+V.">' + ICON.copy + ' Copiar petición</button>';
      if (p.kind === 'error') return '<div class="errform"><div class="field"><label for="e1">Mensaje completo de error</label><textarea id="e1" rows="3" placeholder="Pega aquí el texto rojo que apareció"></textarea></div><div class="field"><label for="e2">Tu celda de código</label><textarea id="e2" rows="3" placeholder="Pega aquí el bloque que ejecutaste"></textarea></div><div class="field"><label for="e3">Resultado que esperabas</label><input id="e3" type="text" placeholder="Por ejemplo: 12 t de Cu"></div><button type="button" class="btn ghost" id="ecopy">' + ICON.copy + ' Copiar petición de ayuda</button></div>';
      return '';
    };
    const pinta = () => {
      const hechos = Math.min(S().tutor[n] || 0, pasos.length);
      root.innerHTML = '' + h2('sparkles', 'Con IA: el chatbot como tutor') + '<p class="lead">La IA propone y tú verificas. Sigue los nueve pasos con el chatbot que ya uses: ChatGPT, Gemini o Claude.</p>' +
        '<div class="medidor wide"><div style="width:' + (100 * hechos / pasos.length) + '%"' + (hechos >= pasos.length ? ' class="full"' : '') + '></div></div><p class="cont">Pasos completados: <b>' + hechos + ' de ' + pasos.length + '</b></p>' +
        '<ol class="tutor">' + pasos.map((p, i) => { const ok = i < hechos, on = i === abierto;
          return '<li class="' + (ok ? 'ok ' : '') + (on ? 'on' : '') + '"><button type="button" class="tutor-h" data-abre="' + i + '" aria-expanded="' + on + '"><span class="cell-n">' + (ok ? ICON.check : i + 1) + '</span><b>' + esc(p.title) + '</b></button>' +
            (on ? '<div class="tutor-b"><p>' + esc(p.text) + '</p>' + extra(p) + '<p class="chk"><b>Comprueba:</b> ' + esc(p.check) + '</p><button type="button" class="btn" data-sig="' + i + '">' + (i < pasos.length - 1 ? 'Hecho, siguiente paso ' + ICON.right : ICON.check + ' Terminé los nueve pasos') + '</button></div>' : '') + '</li>'; }).join('') + '</ol>' +
        '<aside class="panel regla">' + h3('lightbulb', 'Tres reglas para trabajar con IA') + '<ul><li>Dale contexto, datos con unidades y un caso de prueba.</li><li>No copies lo que no puedes explicar: pide que aclare la línea.</li><li>Comprueba el resultado con un cálculo a mano antes de usarlo.</li></ul><p class="cap">No pegues en un chatbot datos confidenciales ni personales.</p></aside>';
      $$('[data-abre]', root).forEach(b => b.onclick = () => { abierto = +b.dataset.abre; pinta(); });
      $$('[data-sig]', root).forEach(b => b.onclick = () => { const i = +b.dataset.sig; S().tutor[n] = Math.max(S().tutor[n] || 0, i + 1); persiste(); if (S().tutor[n] >= pasos.length) marca(id); if (i < pasos.length - 1) abierto = i + 1; pinta(); const li = $('.tutor li.on', root); if (li && i < pasos.length - 1) try { li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {} });
      bindCopias(root);
      const ec = $('#ecopy', root);
      if (ec) ec.onclick = () => { const v = k => $('#' + k, root).value.trim(), p = d.errorPrompt.split('[pegar aquí]'); copia(p.length === 3 ? p[0] + (v('e1') ? '\n' + v('e1') : '[pegar aquí]') + p[1] + (v('e2') ? '\n' + v('e2') : '[pegar aquí]') + p[2].split('[escribir aquí]').join(v('e3') || '[escribir aquí]') : d.errorPrompt, 'Petición de ayuda copiada. Pégala en el chatbot.'); };
    };
    pinta();
  }

  function est5(d, root) {
    const n = d.n, retos = X.retos[n];
    root.innerHTML = '' + h2('target', 'Retos') + '<p class="lead">Resuelve con papel o calculadora. La página te dice al instante si acertaste; puedes intentar las veces que quieras.</p>' + retos.map((r, i) => W.retoHTML(r, i)).join('') + W.quizHTML(d);
    retos.forEach(r => W.bindReto(r, $('#' + r.id, root)));
    W.bindQuiz(d, $('[data-quiz]', root));
  }

  const NIVEL = [['alto', 'Logrado'], ['medio', 'En proceso'], ['bajo', 'Por mejorar']];
  function est6(d, root) {
    const n = d.n, id = 'd' + n + '-entrega', lista = X.entregables[n];
    if (!S().lista[n]) S().lista[n] = {};
    const st = S().lista[n];
    root.innerHTML = '' + h2('file-check', 'Entrega: tu evidencia de hoy') + '<p class="lead">' + esc(d.evidence) + '</p>' +
      '<ul class="checks big">' + lista.map((t, i) => '<li><label><input type="checkbox" data-chk="' + i + '"' + (st[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>').join('') + '</ul><p class="cont" id="entc"></p>' +
      (n === 5 ? '<h3 class="sub">Autoevalúa tu proyecto</h3><p>Marca con honestidad dónde está tu trabajo en cada criterio. Es la misma rúbrica con la que se revisa.</p><div class="rub">' + X.rubrica.map((r, i) => '<fieldset><legend>' + esc(r.c) + '</legend>' + NIVEL.map(v => '<label><input type="radio" name="rub' + i + '" value="' + v[0] + '"' + (S().rubrica[i] === v[0] ? ' checked' : '') + '><span><b>' + v[1] + '</b>' + esc(r[v[0]]) + '</span></label>').join('') + '</fieldset>').join('') + '</div><p class="cont" id="rubc"></p><div class="row"><button type="button" class="btn" id="fichad">' + ICON.down2 + ' Descargar mi ficha de entrega</button><a class="btn ghost" href="#/dia/5/2">Completar la ficha</a></div>' : '') +
      '<div class="two top"><section class="panel">' + h3('keyboard', 'Para practicar por tu cuenta') + '<ul>' + d.autonomous.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></section><section class="panel">' + h3('calendar-days', 'Si faltaste a esta sesión') + '<p>' + esc(d.recover) + '</p><p><a href="cuadernos/' + d.notebook + '" download>Descargar el cuaderno del ' + d.day.toLowerCase() + '</a></p></section></div>';
    const cuenta = () => { const k = lista.filter((t, i) => st[i]).length; $('#entc', root).innerHTML = k === lista.length ? '<b>Evidencia completa.</b> Guárdala en tu Drive: es tu respaldo.' : 'Marcado: <b>' + k + ' de ' + lista.length + '</b>'; marca(id, k === lista.length); };
    $$('[data-chk]', root).forEach(c => c.onchange = () => { st[c.dataset.chk] = c.checked; persiste(); cuenta(); });
    cuenta();
    if (n === 5) {
      const rub = () => { const r = S().rubrica, k = X.rubrica.filter((x, i) => r[i]).length, a = X.rubrica.filter((x, i) => r[i] === 'alto').length; $('#rubc', root).innerHTML = k < X.rubrica.length ? 'Criterios valorados: <b>' + k + ' de ' + X.rubrica.length + '</b>' : '<b>Logrado en ' + a + ' de ' + X.rubrica.length + ' criterios.</b> ' + (a === X.rubrica.length ? 'Tu proyecto está listo para entregar.' : 'Mejora primero los criterios que no están en Logrado.'); };
      $$('.rub input', root).forEach(i => i.onchange = () => { S().rubrica[+i.name.slice(3)] = i.value; persiste(); rub(); });
      rub();
      $('#fichad', root).onclick = () => { const r = S().rubrica; descarga('ficha_de_entrega.txt', W.fichaTexto(S().ficha) + '\r\n\r\nAutoevaluación:\r\n' + X.rubrica.map((x, i) => '- ' + x.c + ': ' + ((NIVEL.find(v => v[0] === r[i]) || [0, 'sin valorar'])[1])).join('\r\n')); };
    }
  }

  /* ---------- glosario ---------- */
  /* ---------- refuerzo: listas, if y for (assets/refuerzo.js) ---------- */
  const rfCeldas = () => RF ? RF.bloques.reduce((a, b) => a.concat(b.celdas), []) : [];
  function rfAnillo() {
    const r = $('#rf-ring'); if (!r || !RF) return;
    const t = rfCeldas(), k = t.filter(c => A.hecho(c.id)).length;
    r.innerHTML = A.anillo(Math.round(100 * k / t.length), 64) + '<span><b>' + k + ' de ' + t.length + '</b>celdas hechas</span>';
    RF.bloques.forEach(b => { const a = $('[data-rfb="' + b.id + '"]'); if (!a) return; const kk = b.celdas.filter(c => A.hecho(c.id)).length; a.classList.toggle('done', kk === b.celdas.length); $('small', a).textContent = kk + ' de ' + b.celdas.length; });
    const fin = $('#rf-fin'); if (fin) fin.hidden = k < t.length;
  }
  const rfFormula = f => '<div class="rf-f" role="img" aria-label="' + esc(f.izq + ' = ' + (f.expr || f.num + ' entre ' + f.den)) + '"><span class="rf-f-i">' + esc(f.izq) + '</span><span>=</span>' + (f.expr ? '<span>' + esc(f.expr) + '</span>' : '<span class="rf-frac"><span>' + esc(f.num) + '</span><span>' + esc(f.den) + '</span></span>') + (f.ej ? '<span class="rf-f-ej">' + esc(f.ej) + '</span>' : '') + '</div>';
  const RFFIG = {
    lista: () => '<figure class="rf-fig"><div class="rf-lista"><span class="rf-lab">posición</span>' + RF.leyes.map((v, i) => '<span class="rf-pos">' + i + '</span>').join('') + '<span class="rf-lab">ley (%)</span>' + RF.leyes.map(v => '<span class="rf-val">' + v + '</span>').join('') + '<span class="rf-lab">tramo (m)</span>' + RF.leyes.map((v, i) => '<span class="rf-tr">' + i * 10 + '–' + (i + 1) * 10 + '</span>').join('') + '</div><figcaption>La lista leyes_pct del sondaje. leyes_pct[0] es 0.1 y leyes_pct[6] es 0.3. Con siete datos no existe la posición 7.</figcaption></figure>',
    si: () => '<figure class="rf-fig"><div class="rf-si"><div class="rf-q"><code>ley &gt;= corte_pct</code><small>¿La ley alcanza el corte?</small></div><div class="rf-ram"><div class="rf-r si"><b>Sí: True</b><span>Ejecuta las líneas que están bajo el if.</span><code>"Cumple corte"</code></div><div class="rf-r no"><b>No: False</b><span>Ejecuta las líneas que están bajo el else.</span><code>"Bajo corte"</code></div></div></div><figcaption>Una pregunta, dos caminos. Solo se ejecuta uno de los dos.</figcaption></figure>',
    vueltas: () => '<figure class="rf-fig"><div class="rf-vueltas">' + RF.leyes.map((v, i) => '<span><small>vuelta ' + (i + 1) + '</small><code>ley = ' + v + '</code></span>').join('') + '</div><figcaption>Siete datos, siete vueltas. Después de la última, Python sigue con la primera línea que no tiene sangría.</figcaption></figure>'
  };
  function refuerzo() {
    document.title = 'Refuerzo: ' + RF.titulo + ' · Python práctico';
    const hoyR = A.hoyLima() === RF.fecha, todas = rfCeldas(), nRetos = todas.filter(c => c.reto).length;
    let i = 0;
    app.innerHTML = '<div class="wrap narrow rf"><header class="dia-h"><div><p class="over">Refuerzo' + (hoyR ? ' <span class="badge">Hoy · clase virtual</span>' : '') + '</p><h1>' + esc(RF.titulo) + '</h1><ul class="chips"><li>' + ICO.cal + ' ' + esc(RF.cuando) + '</li><li>' + ICO.code + ' ' + todas.length + ' celdas de Python</li><li>' + ICO.reto + ' ' + nRetos + ' retos</li></ul><p class="lead">' + esc(RF.lead) + '</p></div><div class="dia-ring" id="rf-ring"></div></header>' +
      '<section class="panel rf-como">' + h3('monitor', 'Cómo trabajamos en la clase virtual') + '<ol>' + RF.como.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol></section>' +
      '<nav class="rf-nav" aria-label="Partes del refuerzo">' + RF.bloques.map((b, j) => '<button type="button" data-rfb="' + b.id + '"><span class="rf-n">' + (j + 1) + '</span><span><b>' + esc(b.corto) + '</b><small></small></span></button>').join('') + '</nav>' +
      '<div class="pybar"><span class="chip" id="pychip"></span><button type="button" class="btn ghost sm" id="pyreset">' + ik('rotate-ccw') + ' Reiniciar Python</button><span class="hint">Cada celda trae sus datos: puedes empezar por cualquiera.</span></div>' +
      RF.bloques.map((b, j) => '<section class="rf-b" id="' + b.id + '">' + h2(b.icono, 'Parte ' + (j + 1) + '. ' + esc(b.titulo)) + '<div class="panel rf-idea">' + b.idea.map(t => '<p>' + esc(t) + '</p>').join('') + (b.figura ? RFFIG[b.figura]() : '') +
        (b.errores ? '<details class="rf-err"><summary>Errores que vas a ver en esta parte</summary><dl>' + b.errores.map(e => '<div><dt>' + esc(e[0]) + '</dt><dd>' + esc(e[1]) + '</dd></div>').join('') + '</dl></details>' : '') + '</div>' +
        b.celdas.map(c => (c.formula ? rfFormula(c.formula) : '') + W.celdaHTML(c, i++)).join('') + '</section>').join('') +
      '<section class="panel rf-cierre">' + h3('flag', 'Números de control del sondaje') + '<p>' + esc(RF.cierre) + '</p><p class="rf-ok" id="rf-fin" hidden>' + ICON.check + ' Terminaste las ' + todas.length + ' celdas del refuerzo. Buen trabajo.</p></section>' +
      '<nav class="pager" aria-label="Avanzar"><a class="btn ghost" href="#/">' + ICON.left + ' Inicio</a><a class="btn ghost" href="#/dia/' + RF.dia + '">Sesión del jueves ' + ICON.right + '</a></nav></div>';
    todas.forEach(c => W.bindCelda(c, $('#' + c.id, app), 2));
    $$('[data-rfb]', app).forEach(b => b.onclick = () => { const el = document.getElementById(b.dataset.rfb); if (el) el.scrollIntoView({ block: 'start' }); });
    const chip = $('#pychip', app), pone = e => { const c = CHIP[e] || CHIP.inactivo; chip.className = 'chip ' + c[0]; chip.textContent = c[1]; };
    pone(window.Py.estado()); limpiar.push(window.Py.alCambiar(pone));
    $('#pyreset', app).onclick = () => { window.Py.stop(); window.Py.warm(); aviso('Python se reinició. Aquí cada celda trae sus datos: ejecuta la que quieras.'); };
    window.Py.warm();
    rfAnillo();
  }

  function glosario() {
    document.title = 'Glosario · Python práctico';
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    app.innerHTML = '<div class="wrap narrow"><header class="dia-h"><div><p class="over">Consulta rápida</p><h1>Glosario</h1><p class="lead">Las palabras del taller, explicadas sin tecnicismos.</p></div></header>' +
      '<div class="field"><label for="gq">Buscar una palabra</label><input id="gq" type="search" placeholder="Por ejemplo: variable, DataFrame, ley" autocomplete="off"></div><p class="cont" id="gc" role="status"></p>' +
      '<dl class="glos">' + X.glosario.map(g => '<div data-g="' + esc(norm(g[0] + ' ' + g[1])) + '"><dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd></div>').join('') + '</dl></div>';
    const q = $('#gq'), f = () => { const t = norm(q.value.trim()); let k = 0; $$('[data-g]', app).forEach(e => { const v = !t || e.dataset.g.includes(t); e.hidden = !v; if (v) k++; }); $('#gc').textContent = t ? (k ? k + (k === 1 ? ' resultado' : ' resultados') : 'No hay resultados. Prueba con otra palabra.') : X.glosario.length + ' términos'; };
    q.oninput = f; f();
  }

  /* ---------- avance ---------- */
  function avance() {
    document.title = 'Mi avance · Python práctico';
    const t = A.avanceTotal();
    app.innerHTML = '<div class="wrap narrow"><header class="dia-h"><div><p class="over">Registro personal' + ((S().acceso || {}).nombre ? ' de ' + esc(S().acceso.nombre) : '') + '</p><h1>Mi avance</h1><p class="lead">' + (t.k ? 'Llevas ' + t.k + ' de ' + t.total + ' actividades.' : 'Todavía no hay actividades completadas. Empieza por la sesión del lunes.') + '</p></div><div class="dia-ring">' + A.anillo(t.pct, 64) + '<span><b>' + t.pct + ' %</b>del taller</span></div></header>' +
      (A.puedeGuardar() ? '' : '<p class="note">Este navegador no permite guardar datos. Tu avance se perderá al cerrar la página.</p>') +
      C.days.map(d => { const av = A.avanceDia(d.n), it = A.itemsDia(d.n);
        return '<details class="av"' + (av.k && av.pct < 100 ? ' open' : '') + '><summary>' + A.anillo(av.pct, 32) + '<span><b>' + d.day + ' · ' + esc(d.title) + '</b><small>' + av.k + ' de ' + av.total + ' actividades</small></span></summary><ul>' + it.map(i => '<li class="' + (hecho(i.id) ? 'ok' : '') + '"><a href="#/dia/' + d.n + '/' + i.est + '"><span class="mk">' + (hecho(i.id) ? ICON.check : '') + '</span>' + esc(i.t) + '<small>' + EST[i.est - 1][0] + '</small></a></li>').join('') + '</ul></details>'; }).join('') +
      '<div class="row"><button type="button" class="btn" id="avd">' + ICON.down2 + ' Descargar mi registro</button><button type="button" class="btn ghost" id="avr">' + ik('rotate-ccw') + ' Borrar mi avance</button><button type="button" class="btn ghost" id="avs">' + ik('log-out') + ' Cerrar sesión</button></div><div id="avc"></div>' +
      '<p class="cap">Tu avance se guarda solo en este navegador. No se envía a ningún servidor. La evidencia del taller es tu cuaderno guardado en Drive.</p></div>';
    $('#avd').onclick = () => { const l = ['MI AVANCE', 'Python práctico · Geología · UNA Puno', 'Participante: ' + ((S().acceso || {}).nombre || ''), 'Fecha: ' + A.hoyLima(), 'Total: ' + t.k + ' de ' + t.total + ' actividades (' + t.pct + ' %)', ''];
      C.days.forEach(d => { const av = A.avanceDia(d.n); l.push(d.day + ' ' + d.date + ' · ' + d.title + ' · ' + av.k + ' de ' + av.total); A.itemsDia(d.n).forEach(i => l.push('  [' + (hecho(i.id) ? 'x' : ' ') + '] ' + i.t)); l.push(''); });
      descarga('mi_avance_python.txt', l.join('\r\n')); };
    $('#avr').onclick = () => { $('#avc').innerHTML = '<div class="verdict warn"><p><b>¿Borrar todo tu avance?</b> Se borran las marcas, tu código modificado y tu ficha en este navegador. No se puede deshacer.</p><div class="row"><button type="button" class="btn" id="avsi">Sí, borrar</button><button type="button" class="btn ghost" id="avno">Cancelar</button></div></div>';
      $('#avsi').onclick = () => { const ac = S().acceso; A.reinicia(); S().acceso = ac; persiste(); aplicaAjustes(); pinta(); aviso('Avance borrado.'); }; $('#avno').onclick = () => { $('#avc').innerHTML = ''; }; };
    $('#avs').onclick = () => { S().acceso = {}; persiste(); location.hash = '#/'; pinta(); aviso('Sesión cerrada. Tu avance sigue guardado en este equipo.'); };
  }

  /* ---------- ajustes: letra y tema ---------- */
  const LETRAS = [0.9, 1, 1.12, 1.25];
  function aplicaAjustes() {
    const s = S(); document.documentElement.style.fontSize = (100 * (LETRAS.includes(s.letra) ? s.letra : 1)) + '%';
    if (s.tema) document.documentElement.dataset.theme = s.tema; else delete document.documentElement.dataset.theme;
    const osc = s.tema === 'dark';
    const b = $('#tema'); if (b) { b.setAttribute('aria-pressed', osc); b.title = osc ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'; b.setAttribute('aria-label', b.title); }
  }
  function letra(dir) { const i = Math.max(0, LETRAS.indexOf(S().letra)), j = Math.max(0, Math.min(LETRAS.length - 1, (LETRAS.includes(S().letra) ? i : 1) + dir)); S().letra = LETRAS[j]; persiste(); aplicaAjustes(); W.refrescaEditores(); aviso('Tamaño de letra: ' + Math.round(LETRAS[j] * 100) + ' %'); }
  $('#menos').onclick = () => letra(-1); $('#mas').onclick = () => letra(1);
  $('#tema').onclick = () => { S().tema = S().tema === 'dark' ? '' : 'dark'; persiste(); aplicaAjustes(); };

  aplicaAjustes();
  window.addEventListener('hashchange', pinta);
  pinta();
})();

/* Navegación y páginas: inicio, sesiones (seis estaciones), glosario y avance. */
'use strict';
(function () {
  const A = window.A, W = window.W, { C, X, $, $$, esc, ICON, aviso, copia, descarga, hecho, marca, persiste } = A;
  const S = () => A.S;
  const app = $('#app');
  const EST = [['Mira', 'La guía en video'], ['Explora', 'El simulador'], ['Programa', 'Python en vivo'], ['Con IA', 'El chatbot como tutor'], ['Retos', 'Practica y comprueba'], ['Entrega', 'Tu evidencia']];
  const BOTS = [['ChatGPT', 'https://chatgpt.com/'], ['Gemini', 'https://gemini.google.com/'], ['Claude', X.claudeUrl]];
  const SIM = {
    1: ['¿Cuánto cobre hay?', 'Mueve el tonelaje y la ley. Mira cómo cambia el cobre contenido y qué pasa si olvidas dividir entre 100.'],
    2: ['La ley de corte, a la vista', 'Mueve el corte y cambia la regla. Cuenta cuántas muestras cumplen antes de mirar el número.'],
    3: ['¿Media simple o media ponderada?', 'Cambia los tonelajes y observa cuál de las dos medias se mueve.'],
    4: ['Leer un histograma y una curva', 'Cambia los intervalos del histograma y recorre la prueba de recuperación.'],
    5: ['Planifica tu proyecto', 'Elige una ruta y completa tu ficha. Es lo que entregarás hoy.']
  };
  let limpiar = [], actual = { v: 'inicio' };

  /* ---------- rutas ---------- */
  function primeraPendiente(n) { for (let k = 1; k <= 6; k++) if (!A.avanceEst(n, k).listo) return k; return 1; }
  function ruta() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (p[0] === 'dia') { const n = +p[1]; if (n >= 1 && n <= 5) { let k = +p[2]; if (!(k >= 1 && k <= 6)) k = primeraPendiente(n); return { v: 'dia', n, k }; } }
    if (p[0] === 'glosario' || p[0] === 'avance') return { v: p[0] };
    return { v: 'inicio' };
  }
  function pinta() {
    limpiar.forEach(f => { try { f(); } catch (_) {} }); limpiar = []; W.limpiaEditores();
    $$('video', app).forEach(v => { try { v.pause(); } catch (_) {} });
    actual = ruta();
    if (actual.v === 'dia') dia(actual.n, actual.k); else if (actual.v === 'glosario') glosario(); else if (actual.v === 'avance') avance(); else inicio();
    cromo();
    window.scrollTo(0, 0);
    try { app.focus({ preventScroll: true }); } catch (_) {}
    W.refrescaEditores();
  }

  /* ---------- barra superior ---------- */
  function cromo() {
    const t = A.avanceTotal();
    $('#pill').innerHTML = A.anillo(t.pct, 24) + '<span>' + t.pct + ' %</span>';
    $('#pill').setAttribute('aria-label', 'Mi avance: ' + t.pct + ' por ciento');
    const clave = actual.v === 'dia' ? 'd' + actual.n : actual.v;
    $$('[data-nav]').forEach(a => { if (a.dataset.nav === clave) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-nav^=d]').forEach(a => a.classList.toggle('full', A.avanceDia(+a.dataset.nav.slice(1)).pct === 100));
    if (actual.v !== 'dia') return;
    const n = actual.n, av = A.avanceDia(n), r = $('#dia-ring');
    if (r) r.innerHTML = A.anillo(av.pct, 64) + '<span><b>' + av.pct + ' %</b>' + av.k + ' de ' + av.total + '</span>';
    $$('.steps a').forEach(a => { const e = A.avanceEst(n, +a.dataset.est); a.classList.toggle('done', e.listo); $('.st-n', a).innerHTML = e.listo ? ICON.check : a.dataset.est; });
    const sig = $('#sig'); if (sig) sig.classList.toggle('ghost', !A.avanceEst(n, actual.k).listo);
  }
  A.alMarcar((id, v) => {
    cromo();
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
  function videoHTML(v, visto) {
    return '<div class="video-grid"><div class="video-box"><video controls playsinline preload="metadata" poster="assets/poster_' + v.id + '.png"><source src="videos/' + v.file + '" type="video/webm"><track kind="captions" srclang="es" label="Español" src="videos/' + v.id + '.vtt" default>Tu navegador no reproduce este video. Lee la transcripción.</video></div>' +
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

  /* ---------- inicio ---------- */
  const DEMO = { id: 'demo', titulo: 'Tu primer programa, ahora mismo', texto: 'Pulsa Ejecutar. Luego cambia 1.2 por otra ley y vuelve a ejecutar. Eso es programar: escribir una instrucción, ejecutarla y comprobar el resultado.', codigo: 'tonelaje_t = 1000\nley_cu_pct = 1.2\ncobre_t = tonelaje_t * ley_cu_pct / 100\nprint("Cobre contenido:", cobre_t, "t")', espera: ['Cobre contenido: 12\\.0 t'], debe: 'Debe aparecer: Cobre contenido: 12.0 t' };
  const FAQ = [
    ['¿Tengo que instalar algo?', 'No. Python se ejecuta dentro de esta página y también en Google Colab, que funciona en el navegador. Solo necesitas internet y una cuenta de Google para Colab.'],
    ['Nunca he programado. ¿Podré seguir el taller?', 'Sí. El taller empieza desde cero. Cada sesión tiene un video corto, un simulador, celdas que se ejecutan con un botón y retos que se corrigen solos. Equivocarse aquí no rompe nada.'],
    ['¿Se guarda mi avance?', 'Sí, en este navegador y en este equipo. No se envía a ningún servidor. Si cambias de equipo o borras los datos del navegador, el avance empieza de nuevo. Tu evidencia real es el cuaderno guardado en tu Drive.'],
    ['¿Qué chatbot debo usar?', 'El que ya uses: ChatGPT, Gemini o Claude. El método es el mismo con cualquiera: pides con contexto, datos y una prueba, y verificas la respuesta con un cálculo a mano.'],
    ['¿Puedo usar mis propios datos?', 'El viernes, si quieres. Solo con autorización y sin datos confidenciales ni personales. Los archivos del curso son simulados y sirven para todo el recorrido.'],
    ['¿Los datos del curso son reales?', 'No. Son datos simulados con fines didácticos. Las leyes de corte y los resultados no indican rentabilidad ni describen un yacimiento o una planta real.'],
    ['¿Qué hago si una celda tarda mucho?', 'La primera ejecución descarga Python en tu navegador y puede tardar unos segundos; las de pandas y gráficos, un poco más. Si se queda detenida, pulsa Detener o Reiniciar Python y vuelve a ejecutar desde la primera celda.']
  ];
  function inicio() {
    document.title = 'Python práctico · Geología y Metalurgia · UNA Puno';
    const hoy = A.diaDeHoy(), f = A.hoyLima(), v0 = C.videos[0];
    let ahora;
    if (hoy) { const d = C.days[hoy - 1]; ahora = '<p class="over">Hoy, ' + d.day.toLowerCase() + ' ' + d.date + ' · 3:00 p. m.</p><h2>' + esc(d.title) + '</h2><p>' + esc(d.goal) + '</p><a class="btn big" href="#/dia/' + hoy + '">Entrar a la sesión de hoy ' + ICON.right + '</a>'; }
    else if (f < X.fechas[0]) ahora = '<p class="over">Empezamos el lunes 14 de diciembre · 3:00 p. m.</p><h2>Prepárate en diez minutos</h2><p>Revisa la lista de preparación y mira el video para abrir Colab. El lunes llegas con todo listo.</p><a class="btn big" href="#/dia/1">Ver la primera sesión ' + ICON.right + '</a>';
    else ahora = '<p class="over">El taller terminó</p><h2>El material sigue abierto</h2><p>Puedes repetir cualquier sesión, terminar los retos pendientes y descargar los cuadernos.</p><a class="btn big" href="#/avance">Ver mi avance ' + ICON.right + '</a>';
    const nCel = Object.values(X.celdas).reduce((a, b) => a + b.length, 0), nRet = Object.values(X.retos).reduce((a, b) => a + b.length, 0);
    app.innerHTML =
      '<section class="hero"><div class="wrap hero-in"><div class="hero-t"><p class="over">Taller · Geología y Procesos Metalúrgicos · UNA Puno</p><h1>Python práctico, desde cero y con ayuda de la IA</h1>' +
      '<p class="lead">Cinco sesiones, del 14 al 18 de diciembre de 2026, de 3:00 a 5:00 p. m. Aquí mismo ejecutas Python, mueves los simuladores y compruebas cada resultado a mano.</p>' +
      '<ul class="hero-k"><li><b>5</b> sesiones</li><li><b>' + nCel + '</b> celdas de Python que se ejecutan aquí</li><li><b>' + nRet + '</b> retos que se corrigen solos</li><li><b>6</b> videos cortos</li></ul></div>' +
      '<div class="hero-now">' + ahora + '</div></div></section>' +

      '<div class="wrap">' +
      '<section class="sec"><h2>Pruébalo antes de empezar</h2><p class="lead">No hay nada que instalar. Esta celda ejecuta Python de verdad dentro de tu navegador.</p>' + W.celdaHTML(DEMO, 0) + '</section>' +

      '<section class="sec" id="sesiones"><h2>Las cinco sesiones</h2><div class="ses-grid">' + C.days.map(d => { const av = A.avanceDia(d.n); return '<a class="ses' + (hoy === d.n ? ' hoy' : '') + '" href="#/dia/' + d.n + '"><span class="ses-top"><span class="ses-day">' + d.day + ' ' + d.date.split(' ')[0] + (hoy === d.n ? ' <span class="badge">Hoy</span>' : '') + '</span>' + A.anillo(av.pct, 40) + '</span><b>' + esc(d.title) + '</b><span class="ses-s">' + esc(d.short) + '</span><span class="ses-go">' + (av.k ? av.k + ' de ' + av.total + ' actividades' : 'Empezar') + ' ' + ICON.right + '</span></a>'; }).join('') + '</div></section>' +

      '<section class="sec"><h2>Así se trabaja cada sesión</h2><p class="lead">Seis estaciones cortas. Avanzas a tu ritmo y la página recuerda dónde quedaste.</p><ol class="ruta6">' +
      [['Mira', 'Un video de pocos minutos con la idea del día.'], ['Explora', 'Un simulador para mover los datos y ver qué cambia.'], ['Programa', 'Celdas de Python que se ejecutan con un botón y se comprueban solas.'], ['Con IA', 'Nueve pasos guiados para trabajar con ChatGPT, Gemini o Claude.'], ['Retos', 'Ejercicios y preguntas con corrección inmediata.'], ['Entrega', 'La evidencia que guardas al terminar.']].map((e, i) => '<li><span class="cell-n">' + (i + 1) + '</span><div><b>' + e[0] + '</b><p>' + e[1] + '</p></div></li>').join('') + '</ol></section>' +

      '<section class="sec two"><div><h2>Antes del lunes</h2><p>Marca lo que ya tienes listo.</p><ul class="checks" id="prep">' + X.preparacion.map((t, i) => '<li><label><input type="checkbox" data-prep="' + i + '"' + (S().prep[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>').join('') + '</ul><p class="cont" id="prepc"></p>' +
      '<div class="row"><a class="btn ghost" href="https://colab.research.google.com/" target="_blank" rel="noopener">Abrir Google Colab ' + ICON.ext + '</a>' + BOTS.map(b => '<a class="btn ghost" href="' + b[1] + '" target="_blank" rel="noopener">' + b[0] + ' ' + ICON.ext + '</a>').join('') + '</div></div>' +
      '<div><h2>Cómo abrir el curso en Colab</h2>' + videoHTML(v0, null).replace('video-grid', 'video-grid solo') + '</div></section>' +

      '<section class="sec"><h2>Descargas</h2><div class="down-grid">' +
      '<div class="panel"><h3>Guías</h3><ul class="files"><li><a href="guias/Guia_del_participante.pdf" target="_blank" rel="noopener">Guía del participante (PDF)</a></li><li><a href="guias/Aprender_con_chatbots.pdf" target="_blank" rel="noopener">Aprender con chatbots (PDF)</a></li></ul></div>' +
      '<div class="panel"><h3>Cuadernos de Colab</h3><ul class="files"><li><a href="' + C.masterColabUrl + '" target="_blank" rel="noopener">Abrir el curso completo en Colab ' + ICON.ext + '</a></li>' + C.days.map(d => '<li><a href="cuadernos/' + d.notebook + '" download>' + d.day + ' (.ipynb)</a></li>').join('') + '<li><a href="cuadernos/00_Curso_completo_Geologia_Metalurgia.ipynb" download>Curso completo (.ipynb)</a></li></ul></div>' +
      '<div class="panel"><h3>Datos simulados</h3><ul class="files"><li><a href="datos/muestras_geologia.xlsx" download>muestras_geologia.xlsx</a></li><li><a href="datos/muestras_geologia.csv" download>muestras_geologia.csv</a></li><li><a href="datos/muestras_con_errores.csv" download>muestras_con_errores.csv</a></li><li><a href="datos/recuperacion.csv" download>recuperacion.csv</a></li></ul><p class="cap">12 muestras de tres tipos de roca y una prueba de recuperación de siete tiempos.</p></div>' +
      '</div></section>' +

      '<section class="sec"><h2>Preguntas frecuentes</h2><div class="faq">' + FAQ.map(q => '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>').join('') + '</div></section></div>';

    W.bindCelda(DEMO, $('#demo', app), 1);
    bindVideo(app, 'v00');
    const cuenta = () => { const k = X.preparacion.filter((t, i) => S().prep[i]).length; $('#prepc').innerHTML = k === X.preparacion.length ? '<b>Todo listo para el lunes.</b>' : 'Listo: <b>' + k + ' de ' + X.preparacion.length + '</b>'; };
    $$('[data-prep]', app).forEach(c => c.onchange = () => { S().prep[c.dataset.prep] = c.checked; persiste(); cuenta(); });
    cuenta();
  }

  /* ---------- sesión ---------- */
  function dia(n, k) {
    const d = C.days[n - 1];
    document.title = d.day + ': ' + d.title + ' · Python práctico';
    const ant = k > 1 ? ['#/dia/' + n + '/' + (k - 1), EST[k - 2][0]] : n > 1 ? ['#/dia/' + (n - 1) + '/6', C.days[n - 2].day] : ['#/', 'Inicio'];
    const sig = k < 6 ? ['#/dia/' + n + '/' + (k + 1), 'Siguiente: ' + EST[k][0]] : n < 5 ? ['#/dia/' + (n + 1) + '/1', 'Siguiente sesión: ' + C.days[n].day] : ['#/avance', 'Ver mi avance'];
    app.innerHTML = '<div class="wrap"><header class="dia-h"><div><p class="over">Sesión ' + n + ' de 5 · ' + d.day + ' ' + d.date + (A.diaDeHoy() === n ? ' <span class="badge">Hoy</span>' : '') + '</p><h1>' + esc(d.title) + '</h1><p class="lead">' + esc(d.goal) + '</p></div><div class="dia-ring" id="dia-ring"></div></header>' +
      '<nav class="steps" aria-label="Estaciones de la sesión">' + EST.map((e, i) => '<a href="#/dia/' + n + '/' + (i + 1) + '" data-est="' + (i + 1) + '"' + (k === i + 1 ? ' aria-current="step"' : '') + '><span class="st-n">' + (i + 1) + '</span><span class="st-t"><b>' + e[0] + '</b><small>' + e[1] + '</small></span></a>').join('') + '</nav>' +
      '<section class="station" id="station" aria-label="' + EST[k - 1][0] + '"></section>' +
      '<nav class="pager" aria-label="Avanzar"><a class="btn ghost" href="' + ant[0] + '">' + ICON.left + ' ' + ant[1] + '</a><a class="btn ghost" id="sig" href="' + sig[0] + '">' + sig[1] + ' ' + ICON.right + '</a></nav></div>';
    [est1, est2, est3, est4, est5, est6][k - 1](d, $('#station'));
    const on = $('.steps [aria-current]'); if (on && on.scrollIntoView) try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (_) {}
  }

  function est1(d, root) {
    const v = C.videos.find(x => x.id === d.video), id = 'd' + d.n + '-video';
    root.innerHTML = '<h2>Mira la guía de hoy</h2><p class="lead">' + esc(v.title) + '. Son pocos minutos: pausa cuando el video lo pida y haz la tarea.</p>' + videoHTML(v, hecho(id)) +
      '<div class="two top"><section class="panel"><h3>Al terminar la sesión podrás</h3><p>' + esc(d.goal) + '</p></section><section class="panel"><h3>Lo que vas a guardar</h3><p>' + esc(d.evidence) + '</p></section></div>' +
      '<div class="row top"><a class="btn ghost" href="cuadernos/' + d.notebook + '" download>' + ICON.down2 + ' Descargar cuaderno</a><a class="btn ghost" href="' + d.colabUrl + '" target="_blank" rel="noopener">Abrir en Colab ' + ICON.ext + '</a></div>';
    bindVideo(root, id);
  }

  function est2(d, root) {
    const n = d.n, id = 'd' + n + '-sim', s = W['sim' + n];
    root.innerHTML = '<h2>' + SIM[n][0] + '</h2><p class="lead">' + SIM[n][1] + '</p>' + s.html();
    let usos = 0;
    s.bind(root, () => { if (++usos >= (n === 5 ? 1 : 4)) marca(id); });
  }

  const CHIP = { inactivo: ['', 'Python se inicia al ejecutar la primera celda'], cargando: ['wait', 'Preparando Python…'], listo: ['ok', 'Python listo'], error: ['bad', 'Python no pudo cargar: revisa tu conexión'] };
  function est3(d, root) {
    const n = d.n, celdas = X.celdas[n];
    root.innerHTML = '<h2>Programa: Python en vivo</h2><p class="lead">Estas celdas se ejecutan aquí mismo, en tu navegador. Ve en orden: las variables se conservan de una celda a la siguiente, igual que en Colab.</p>' +
      '<div class="pybar"><span class="chip" id="pychip"></span><button type="button" class="btn ghost sm" id="pyreset">Reiniciar Python</button><a class="btn ghost sm" href="' + d.colabUrl + '" target="_blank" rel="noopener">Abrir en Colab ' + ICON.ext + '</a><a class="btn ghost sm" href="cuadernos/' + d.notebook + '" download>' + ICON.down2 + ' Descargar cuaderno</a></div>' +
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
      if (p.kind === 'links') return '<div class="row"><a class="btn ghost" href="' + d.colabUrl + '" target="_blank" rel="noopener">Abrir el cuaderno en Colab ' + ICON.ext + '</a>' + BOTS.map(b => '<a class="btn ghost" href="' + b[1] + '" target="_blank" rel="noopener">' + b[0] + ' ' + ICON.ext + '</a>').join('') + '</div>';
      if (p.kind === 'prompt') return '<div class="prompt">' + esc(d.prompt) + '</div><button type="button" class="btn" data-copia="' + esc(d.prompt) + '" data-msg="Petición copiada. Pégala en el chatbot con Ctrl+V.">' + ICON.copy + ' Copiar petición</button>';
      if (p.kind === 'error') return '<div class="errform"><div class="field"><label for="e1">Mensaje completo de error</label><textarea id="e1" rows="3" placeholder="Pega aquí el texto rojo que apareció"></textarea></div><div class="field"><label for="e2">Tu celda de código</label><textarea id="e2" rows="3" placeholder="Pega aquí el bloque que ejecutaste"></textarea></div><div class="field"><label for="e3">Resultado que esperabas</label><input id="e3" type="text" placeholder="Por ejemplo: 12 t de Cu"></div><button type="button" class="btn ghost" id="ecopy">' + ICON.copy + ' Copiar petición de ayuda</button></div>';
      return '';
    };
    const pinta = () => {
      const hechos = Math.min(S().tutor[n] || 0, pasos.length);
      root.innerHTML = '<h2>Con IA: el chatbot como tutor</h2><p class="lead">La IA propone y tú verificas. Sigue los nueve pasos con el chatbot que ya uses: ChatGPT, Gemini o Claude.</p>' +
        '<div class="medidor wide"><div style="width:' + (100 * hechos / pasos.length) + '%"' + (hechos >= pasos.length ? ' class="full"' : '') + '></div></div><p class="cont">Pasos completados: <b>' + hechos + ' de ' + pasos.length + '</b></p>' +
        '<ol class="tutor">' + pasos.map((p, i) => { const ok = i < hechos, on = i === abierto;
          return '<li class="' + (ok ? 'ok ' : '') + (on ? 'on' : '') + '"><button type="button" class="tutor-h" data-abre="' + i + '" aria-expanded="' + on + '"><span class="cell-n">' + (ok ? ICON.check : i + 1) + '</span><b>' + esc(p.title) + '</b></button>' +
            (on ? '<div class="tutor-b"><p>' + esc(p.text) + '</p>' + extra(p) + '<p class="chk"><b>Comprueba:</b> ' + esc(p.check) + '</p><button type="button" class="btn" data-sig="' + i + '">' + (i < pasos.length - 1 ? 'Hecho, siguiente paso ' + ICON.right : ICON.check + ' Terminé los nueve pasos') + '</button></div>' : '') + '</li>'; }).join('') + '</ol>' +
        '<aside class="panel regla"><h3>Tres reglas para trabajar con IA</h3><ul><li>Dale contexto, datos con unidades y un caso de prueba.</li><li>No copies lo que no puedes explicar: pide que aclare la línea.</li><li>Comprueba el resultado con un cálculo a mano antes de usarlo.</li></ul><p class="cap">No pegues en un chatbot datos confidenciales ni personales.</p></aside>';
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
    root.innerHTML = '<h2>Retos</h2><p class="lead">Resuelve con papel o calculadora. La página te dice al instante si acertaste; puedes intentar las veces que quieras.</p>' + retos.map((r, i) => W.retoHTML(r, i)).join('') + W.quizHTML(d);
    retos.forEach(r => W.bindReto(r, $('#' + r.id, root)));
    W.bindQuiz(d, $('[data-quiz]', root));
  }

  const NIVEL = [['alto', 'Logrado'], ['medio', 'En proceso'], ['bajo', 'Por mejorar']];
  function est6(d, root) {
    const n = d.n, id = 'd' + n + '-entrega', lista = X.entregables[n];
    if (!S().lista[n]) S().lista[n] = {};
    const st = S().lista[n];
    root.innerHTML = '<h2>Entrega: tu evidencia de hoy</h2><p class="lead">' + esc(d.evidence) + '</p>' +
      '<ul class="checks big">' + lista.map((t, i) => '<li><label><input type="checkbox" data-chk="' + i + '"' + (st[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>').join('') + '</ul><p class="cont" id="entc"></p>' +
      (n === 5 ? '<h3 class="sub">Autoevalúa tu proyecto</h3><p>Marca con honestidad dónde está tu trabajo en cada criterio. Es la misma rúbrica con la que se revisa.</p><div class="rub">' + X.rubrica.map((r, i) => '<fieldset><legend>' + esc(r.c) + '</legend>' + NIVEL.map(v => '<label><input type="radio" name="rub' + i + '" value="' + v[0] + '"' + (S().rubrica[i] === v[0] ? ' checked' : '') + '><span><b>' + v[1] + '</b>' + esc(r[v[0]]) + '</span></label>').join('') + '</fieldset>').join('') + '</div><p class="cont" id="rubc"></p><div class="row"><button type="button" class="btn" id="fichad">' + ICON.down2 + ' Descargar mi ficha de entrega</button><a class="btn ghost" href="#/dia/5/2">Completar la ficha</a></div>' : '') +
      '<div class="two top"><section class="panel"><h3>Para practicar por tu cuenta</h3><ul>' + d.autonomous.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></section><section class="panel"><h3>Si faltaste a esta sesión</h3><p>' + esc(d.recover) + '</p><p><a href="cuadernos/' + d.notebook + '" download>Descargar el cuaderno del ' + d.day.toLowerCase() + '</a></p></section></div>';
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
    app.innerHTML = '<div class="wrap narrow"><header class="dia-h"><div><p class="over">Registro personal</p><h1>Mi avance</h1><p class="lead">' + (t.k ? 'Llevas ' + t.k + ' de ' + t.total + ' actividades.' : 'Todavía no hay actividades completadas. Empieza por la sesión del lunes.') + '</p></div><div class="dia-ring">' + A.anillo(t.pct, 64) + '<span><b>' + t.pct + ' %</b>del taller</span></div></header>' +
      (A.puedeGuardar() ? '' : '<p class="note">Este navegador no permite guardar datos. Tu avance se perderá al cerrar la página.</p>') +
      C.days.map(d => { const av = A.avanceDia(d.n), it = A.itemsDia(d.n);
        return '<details class="av"' + (av.k && av.pct < 100 ? ' open' : '') + '><summary>' + A.anillo(av.pct, 32) + '<span><b>' + d.day + ' · ' + esc(d.title) + '</b><small>' + av.k + ' de ' + av.total + ' actividades</small></span></summary><ul>' + it.map(i => '<li class="' + (hecho(i.id) ? 'ok' : '') + '"><a href="#/dia/' + d.n + '/' + i.est + '"><span class="mk">' + (hecho(i.id) ? ICON.check : '') + '</span>' + esc(i.t) + '<small>' + EST[i.est - 1][0] + '</small></a></li>').join('') + '</ul></details>'; }).join('') +
      '<div class="row"><button type="button" class="btn" id="avd">' + ICON.down2 + ' Descargar mi registro</button><button type="button" class="btn ghost" id="avr">Borrar mi avance</button></div><div id="avc"></div>' +
      '<p class="cap">Tu avance se guarda solo en este navegador. No se envía a ningún servidor. La evidencia del taller es tu cuaderno guardado en Drive.</p></div>';
    $('#avd').onclick = () => { const l = ['MI AVANCE', 'Python práctico · Geología y Procesos Metalúrgicos · UNA Puno', 'Fecha: ' + A.hoyLima(), 'Total: ' + t.k + ' de ' + t.total + ' actividades (' + t.pct + ' %)', ''];
      C.days.forEach(d => { const av = A.avanceDia(d.n); l.push(d.day + ' ' + d.date + ' · ' + d.title + ' · ' + av.k + ' de ' + av.total); A.itemsDia(d.n).forEach(i => l.push('  [' + (hecho(i.id) ? 'x' : ' ') + '] ' + i.t)); l.push(''); });
      descarga('mi_avance_python.txt', l.join('\r\n')); };
    $('#avr').onclick = () => { $('#avc').innerHTML = '<div class="verdict warn"><p><b>¿Borrar todo tu avance?</b> Se borran las marcas, tu código modificado y tu ficha en este navegador. No se puede deshacer.</p><div class="row"><button type="button" class="btn" id="avsi">Sí, borrar</button><button type="button" class="btn ghost" id="avno">Cancelar</button></div></div>';
      $('#avsi').onclick = () => { A.reinicia(); aplicaAjustes(); pinta(); aviso('Avance borrado.'); }; $('#avno').onclick = () => { $('#avc').innerHTML = ''; }; };
  }

  /* ---------- ajustes: letra y tema ---------- */
  const LETRAS = [0.9, 1, 1.12, 1.25];
  function aplicaAjustes() {
    const s = S(); document.documentElement.style.fontSize = (100 * (LETRAS.includes(s.letra) ? s.letra : 1)) + '%';
    if (s.tema) document.documentElement.dataset.theme = s.tema; else delete document.documentElement.dataset.theme;
    const osc = s.tema ? s.tema === 'dark' : window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    const b = $('#tema'); if (b) { b.setAttribute('aria-pressed', osc); b.title = osc ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'; b.setAttribute('aria-label', b.title); }
  }
  function letra(dir) { const i = Math.max(0, LETRAS.indexOf(S().letra)), j = Math.max(0, Math.min(LETRAS.length - 1, (LETRAS.includes(S().letra) ? i : 1) + dir)); S().letra = LETRAS[j]; persiste(); aplicaAjustes(); W.refrescaEditores(); aviso('Tamaño de letra: ' + Math.round(LETRAS[j] * 100) + ' %'); }
  $('#menos').onclick = () => letra(-1); $('#mas').onclick = () => letra(1);
  $('#tema').onclick = () => { const osc = S().tema ? S().tema === 'dark' : window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches; S().tema = osc ? 'light' : 'dark'; persiste(); aplicaAjustes(); };

  aplicaAjustes();
  window.addEventListener('hashchange', pinta);
  pinta();
})();

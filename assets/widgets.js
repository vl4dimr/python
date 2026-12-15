/* Simuladores, celdas ejecutables, retos y preguntas. */
'use strict';
(function () {
  const { C, X, $, $$, esc, num, fmt, ICON, aviso, copia, descarga, hecho, marca, persiste } = window.A;
  const S = () => window.A.S;
  const W = {};
  const COL = { Andesita: 'var(--c1)', Diorita: 'var(--c2)', Brecha: 'var(--c3)' };

  /* =============== SIMULADORES =============== */

  /* Lunes: cobre contenido */
  W.sim1 = {
    html() {
      const an = X.anatomia.map((p, i) => p.t === '\n' ? '<br>' : (p.e ? '<button type="button" class="tok tok-' + p.c + '" data-tok="' + i + '">' + esc(p.t) + '</button>' : esc(p.t))).join('');
      return '<div class="sim"><div class="sim-ctl">' +
        '<div class="field"><label for="s1t">Tonelaje seco</label><div class="slide"><input type="range" id="s1t" min="0" max="5000" step="50" value="1000"><input type="number" id="s1tn" min="0" max="100000" step="any" value="1000" aria-label="Tonelaje en toneladas"><span>t</span></div></div>' +
        '<div class="field"><label for="s1l">Ley de Cu</label><div class="slide"><input type="range" id="s1l" min="0" max="5" step="0.05" value="1.2"><input type="number" id="s1ln" min="0" max="100" step="any" value="1.2" aria-label="Ley de cobre en porcentaje"><span>%</span></div></div>' +
        '<label class="toggle"><input type="checkbox" id="s1x"><span>¿Y si olvido dividir entre 100?</span></label>' +
        '</div><div class="sim-view"><p class="formula" id="s1f"></p><div class="kpis" id="s1k"></div>' +
        '<div class="waffle-wrap"><svg id="s1w" class="waffle" viewBox="0 0 220 220" role="img" aria-label="De cada 100 partes del material, cuántas son cobre"></svg><p class="cap" id="s1c"></p></div>' +
        '<p class="note" id="s1m" hidden></p></div></div>' +
        '<h3 class="sub">Lee el código pieza por pieza</h3><p>Toca cualquier parte del programa para ver qué significa.</p>' +
        '<div class="anat"><pre class="anat-code">' + an + '</pre><p class="anat-exp" id="s1e" aria-live="polite">Empieza por <b>tonelaje_t</b>.</p></div>';
    },
    bind(root, alUsar) {
      const t = $('#s1t', root), tn = $('#s1tn', root), l = $('#s1l', root), ln = $('#s1ln', root), x = $('#s1x', root);
      const pinta = () => {
        const T = num(tn.value), L = num(ln.value), ok = Number.isFinite(T) && Number.isFinite(L) && T >= 0 && L >= 0 && L <= 100;
        const f = $('#s1f', root), k = $('#s1k', root), m = $('#s1m', root);
        if (!ok) { f.innerHTML = 'Escribe un tonelaje no negativo y una ley entre 0 y 100 %.'; k.innerHTML = ''; m.hidden = true; return; }
        const cu = T * L / 100, mal = T * L;
        f.innerHTML = x.checked ? '<span class="bad">' + fmt(T) + ' × ' + fmt(L) + ' = ' + fmt(mal) + ' t</span>' : fmt(T) + ' t × ' + fmt(L) + ' / 100 = <b>' + fmt(cu, 2) + ' t de Cu</b>';
        k.innerHTML = '<div><b>' + fmt(cu, 2) + ' t</b><span>cobre contenido</span></div><div><b>' + fmt(cu * 1000, 0) + ' kg</b><span>lo mismo en kilogramos</span></div><div><b>' + fmt(T - cu, 2) + ' t</b><span>resto del material</span></div>';
        m.hidden = !x.checked;
        if (x.checked) m.innerHTML = '<b>Resultado imposible.</b> Sin dividir entre 100 saldrían ' + fmt(mal) + ' t de cobre en ' + fmt(T) + ' t de material' + (mal > T ? ': más cobre que material.' : '.') + ' La ley está en porcentaje, por eso se divide entre 100 una sola vez.';
        let g = '';
        for (let i = 0; i < 100; i++) {
          const cx = 2 + (i % 10) * 21.8, cy = 2 + Math.floor(i / 10) * 21.8, lleno = Math.max(0, Math.min(1, L - i));
          g += '<rect x="' + cx + '" y="' + cy + '" width="19" height="19" rx="3" class="wf"/>' + (lleno > 0 ? '<rect x="' + cx + '" y="' + cy + '" width="' + (19 * lleno).toFixed(2) + '" height="19" rx="3" class="wf-cu"/>' : '');
        }
        $('#s1w', root).innerHTML = g;
        $('#s1c', root).innerHTML = 'Cada cuadro es 1 % del material. En color: <b>' + fmt(L, 2) + ' %</b> es cobre.';
      };
      const liga = (r, n) => { r.oninput = () => { n.value = r.value; pinta(); alUsar(); }; n.oninput = () => { r.value = n.value; pinta(); alUsar(); }; };
      liga(t, tn); liga(l, ln); x.onchange = () => { pinta(); alUsar(); };
      $$('[data-tok]', root).forEach(b => b.onclick = () => { $$('[data-tok]', root).forEach(o => o.classList.remove('on')); b.classList.add('on'); $('#s1e', root).innerHTML = '<code>' + esc(X.anatomia[b.dataset.tok].t.trim()) + '</code> ' + esc(X.anatomia[b.dataset.tok].e); });
      pinta();
    }
  };

  /* Martes: ley de corte + armador de peticiones */
  const PARTES = [
    ['Contexto', 'Soy docente y empiezo desde cero en programación. Explica cada paso con palabras sencillas.', 'Sin contexto, la IA responde como para un programador y da por sabidos muchos pasos.'],
    ['Datos con unidades', 'Tengo estas leyes de Cu en %: [0.20, 0.50, 0.80]. El corte es 0.50 %.', 'Sin datos ni unidades, la IA los inventa.'],
    ['Regla', 'Si ley >= corte, etiqueta "Cumple corte"; de lo contrario, "Bajo corte". Rechaza valores fuera de 0 a 100.', 'Sin la regla escrita, la IA elige entre > y >= por su cuenta.'],
    ['Salida', 'Muestra cada ley con su etiqueta, una por línea, en un bloque de Python de hasta 12 líneas.', 'Sin pedir la salida, puede llegar un programa largo y difícil de leer.'],
    ['Prueba', 'Comprueba expresamente 0.49, 0.50 y 0.51: deben dar Bajo corte, Cumple corte y Cumple corte.', 'Sin una prueba, no tienes cómo saber si la respuesta es correcta.']
  ];
  W.sim2 = {
    html() {
      return '<div class="sim"><div class="sim-ctl">' +
        '<div class="field"><label for="s2c">Ley de corte: <b id="s2v">0.50</b> %</label><input type="range" id="s2c" min="0" max="1.2" step="0.05" value="0.5"></div>' +
        '<fieldset class="seg"><legend>Regla</legend><label><input type="radio" name="s2op" value="ge" checked><span>ley ≥ corte</span></label><label><input type="radio" name="s2op" value="gt"><span>ley &gt; corte</span></label></fieldset>' +
        '<div class="kpis" id="s2k"></div><p class="note" id="s2n"></p></div>' +
        '<div class="sim-view"><svg id="s2g" class="chart" viewBox="0 0 640 330" role="img" aria-label="Leyes de las 12 muestras comparadas con el corte"></svg><p class="cap">Las 12 muestras del curso, de menor a mayor ley. Regla didáctica: no indica rentabilidad.</p></div></div>' +
        '<h3 class="sub">Arma una buena petición</h3><p>Activa y desactiva cada parte. Mira cómo cambia lo que recibirá el chatbot.</p>' +
        '<div class="armador"><div class="arm-partes">' + PARTES.map((p, i) => '<label class="toggle"><input type="checkbox" data-parte="' + i + '" ' + (i < 2 ? 'checked' : '') + '><span>' + p[0] + '</span></label>').join('') + '</div>' +
        '<div class="arm-vista"><div class="medidor"><div id="s2m"></div></div><p id="s2q" class="arm-msg"></p><div class="prompt" id="s2p"></div><button type="button" class="btn ghost" id="s2copy">' + ICON.copy + ' Copiar petición</button></div></div>';
    },
    bind(root, alUsar) {
      const c = $('#s2c', root), datos = C.samples.slice().sort((a, b) => a[2] - b[2]);
      const pinta = () => {
        const corte = Math.round(num(c.value) * 100), ge = $('input[name=s2op]:checked', root).value === 'ge';
        $('#s2v', root).textContent = (corte / 100).toFixed(2);
        const cumple = r => ge ? Math.round(r[2] * 100) >= corte : Math.round(r[2] * 100) > corte;
        const n = datos.filter(cumple).length, enLimite = datos.filter(r => Math.round(r[2] * 100) === corte).length;
        $('#s2k', root).innerHTML = '<div><b>' + n + '</b><span>cumplen el corte</span></div><div><b>' + (12 - n) + '</b><span>quedan bajo corte</span></div>';
        $('#s2n', root).innerHTML = enLimite ? '<b>' + enLimite + (enLimite === 1 ? ' muestra está' : ' muestras están') + ' justo en el corte.</b> Con ≥ ' + (enLimite === 1 ? 'cumple' : 'cumplen') + '; con &gt; ' + (enLimite === 1 ? 'queda' : 'quedan') + ' fuera. Cambia la regla y mira.' : 'Ninguna muestra está justo en el corte: aquí ≥ y &gt; dan lo mismo.';
        const x0 = 56, y0 = 280, w = 510, h = 240, max = 1.2, bw = w / 12;
        let g = '';
        for (let v = 0; v <= 12; v += 2) { const y = y0 - h * (v / 10) / max; g += '<line x1="' + x0 + '" y1="' + y + '" x2="' + (x0 + w) + '" y2="' + y + '" class="grid"/><text x="' + (x0 - 8) + '" y="' + (y + 5) + '" class="ax" text-anchor="end">' + (v / 10).toFixed(1) + '</text>'; }
        datos.forEach((r, i) => { const bh = h * r[2] / max, x = x0 + i * bw + 6, ok = cumple(r); g += '<rect x="' + x + '" y="' + (y0 - bh) + '" width="' + (bw - 12) + '" height="' + bh + '" rx="3" class="' + (ok ? 'bar-ok' : 'bar-no') + '"/><text x="' + (x + (bw - 12) / 2) + '" y="' + (y0 - bh - 6) + '" class="val" text-anchor="middle">' + r[2].toFixed(1) + '</text><text x="' + (x + (bw - 12) / 2) + '" y="' + (y0 + 18) + '" class="ax" text-anchor="middle">' + r[0] + '</text>'; });
        const yc = y0 - h * (corte / 100) / max;
        g += '<line x1="' + x0 + '" y1="' + yc + '" x2="' + (x0 + w) + '" y2="' + yc + '" class="cut"/><text x="' + (x0 + w + 8) + '" y="' + (yc - 3) + '" class="cut-t">corte</text><text x="' + (x0 + w + 8) + '" y="' + (yc + 13) + '" class="cut-t">' + (corte / 100).toFixed(2) + ' %</text><text x="14" y="' + (y0 - h / 2) + '" class="ax" transform="rotate(-90 14 ' + (y0 - h / 2) + ')" text-anchor="middle">Ley de Cu (%)</text>';
        $('#s2g', root).innerHTML = g;
      };
      c.oninput = () => { pinta(); alUsar(); };
      $$('input[name=s2op]', root).forEach(r => r.onchange = () => { pinta(); alUsar(); });
      const arma = () => {
        const on = $$('[data-parte]', root).filter(i => i.checked).map(i => +i.dataset.parte), falta = PARTES.map((p, i) => i).filter(i => !on.includes(i));
        $('#s2m', root).style.width = (on.length * 20) + '%';
        $('#s2m', root).className = on.length === 5 ? 'full' : '';
        $('#s2q', root).innerHTML = on.length === 5 ? '<b>Petición completa: 5 de 5.</b> La IA sabe para quién escribe, con qué datos, qué regla aplicar, cómo mostrarlo y cómo comprobarlo.' : '<b>' + on.length + ' de 5.</b> ' + esc(PARTES[falta[0]][2]);
        $('#s2p', root).textContent = on.length ? on.map(i => PARTES[i][1]).join(' ') : 'Hazme un programa para clasificar muestras.';
      };
      $$('[data-parte]', root).forEach(i => i.onchange = () => { arma(); alUsar(); });
      $('#s2copy', root).onclick = () => copia($('#s2p', root).textContent, 'Petición copiada. Pégala en tu chatbot con Ctrl+V.');
      pinta(); arma();
    }
  };

  /* Miércoles: media simple y ponderada */
  W.sim3 = {
    html() {
      return '<div class="sim"><div class="sim-ctl"><fieldset class="seg"><legend>Tipo de roca</legend>' + ['Andesita', 'Diorita', 'Brecha'].map((r, i) => '<label><input type="radio" name="s3r" value="' + r + '" ' + (i ? '' : 'checked') + '><span>' + r + '</span></label>').join('') + '</fieldset>' +
        '<div id="s3s"></div><div class="row"><button type="button" class="btn ghost" id="s3eq">Igualar tonelajes</button><button type="button" class="btn ghost" id="s3re">Restablecer</button></div></div>' +
        '<div class="sim-view"><div class="kpis" id="s3k"></div><svg id="s3g" class="chart" viewBox="0 0 640 320" role="img" aria-label="Lotes con su ley y su tonelaje, con la media simple y la ponderada"></svg>' +
        '<p class="cap">El ancho de cada barra es su tonelaje; la altura, su ley. Mueve los tonelajes: la media simple no cambia, la ponderada sí.</p><p class="formula" id="s3f"></p></div></div>';
    },
    bind(root, alUsar) {
      let ton = {};
      const filas = () => C.samples.filter(r => r[1] === $('input[name=s3r]:checked', root).value);
      const sliders = () => { const f = filas(); f.forEach(r => { if (ton[r[0]] == null) ton[r[0]] = r[3]; });
        $('#s3s', root).innerHTML = f.map(r => '<div class="field tight"><label for="s3-' + r[0] + '">' + r[0] + ' · ley ' + r[2].toFixed(1) + ' % · <b>' + ton[r[0]] + ' t</b></label><input type="range" id="s3-' + r[0] + '" data-m="' + r[0] + '" min="50" max="600" step="50" value="' + ton[r[0]] + '"></div>').join('');
        $$('[data-m]', root).forEach(i => i.oninput = () => { ton[i.dataset.m] = +i.value; i.previousElementSibling.querySelector('b').textContent = i.value + ' t'; pinta(); alUsar(); }); };
      const pinta = () => {
        const f = filas(), T = f.reduce((a, r) => a + ton[r[0]], 0), simple = f.reduce((a, r) => a + r[2], 0) / f.length, pond = f.reduce((a, r) => a + r[2] * ton[r[0]], 0) / T, cu = pond * T / 100;
        $('#s3k', root).innerHTML = '<div><b>' + simple.toFixed(2) + ' %</b><span>media simple</span></div><div class="hi"><b>' + pond.toFixed(2) + ' %</b><span>media ponderada</span></div><div><b>' + fmt(T) + ' t</b><span>tonelaje</span></div><div><b>' + fmt(cu, 2) + ' t</b><span>Cu contenido</span></div>';
        $('#s3f', root).innerHTML = '(' + f.map(r => r[2].toFixed(1) + '×' + ton[r[0]]).join(' + ') + ') / ' + T + ' = <b>' + pond.toFixed(4) + ' %</b>';
        const x0 = 56, y0 = 270, w = 560, h = 220, max = 1.2; let g = '', x = x0;
        for (let v = 0; v <= 12; v += 2) { const y = y0 - h * (v / 10) / max; g += '<line x1="' + x0 + '" y1="' + y + '" x2="' + (x0 + w) + '" y2="' + y + '" class="grid"/><text x="' + (x0 - 8) + '" y="' + (y + 5) + '" class="ax" text-anchor="end">' + (v / 10).toFixed(1) + '</text>'; }
        f.forEach(r => { const bw = w * ton[r[0]] / T, bh = h * r[2] / max; g += '<rect x="' + (x + 2) + '" y="' + (y0 - bh) + '" width="' + Math.max(1, bw - 4) + '" height="' + bh + '" rx="3" style="fill:' + COL[r[1]] + '"/><text x="' + (x + bw / 2) + '" y="' + (y0 + 18) + '" class="ax" text-anchor="middle">' + r[0] + '</text><text x="' + (x + bw / 2) + '" y="' + (y0 + 36) + '" class="ax sm" text-anchor="middle">' + ton[r[0]] + ' t</text>'; x += bw; });
        const ys = y0 - h * simple / max, yp = y0 - h * pond / max, junto = Math.abs(ys - yp) < 16;
        g += '<line x1="' + x0 + '" y1="' + ys + '" x2="' + (x0 + w) + '" y2="' + ys + '" class="mean-s"/><text x="' + (x0 + 6) + '" y="' + (ys + (junto && ys > yp ? 16 : -7)) + '" class="mean-st">simple ' + simple.toFixed(2) + ' %</text>';
        g += '<line x1="' + x0 + '" y1="' + yp + '" x2="' + (x0 + w) + '" y2="' + yp + '" class="mean-p"/><text x="' + (x0 + w - 6) + '" y="' + (yp + (junto && yp >= ys ? 16 : -7)) + '" class="mean-pt" text-anchor="end">ponderada ' + pond.toFixed(2) + ' %</text>';
        $('#s3g', root).innerHTML = g;
      };
      $$('input[name=s3r]', root).forEach(r => r.onchange = () => { sliders(); pinta(); alUsar(); });
      $('#s3eq', root).onclick = () => { filas().forEach(r => ton[r[0]] = 250); sliders(); pinta(); alUsar(); aviso('Con tonelajes iguales, las dos medias coinciden.'); };
      $('#s3re', root).onclick = () => { ton = {}; sliders(); pinta(); };
      sliders(); pinta();
    }
  };

  /* Jueves: histograma y perfil de un sondaje */
  function histo(datos, bins) { // misma regla que numpy.histogram
    const a = Math.min(...datos), b = Math.max(...datos), paso = (b - a) / bins, bordes = []; for (let i = 0; i < bins; i++) bordes.push(a + i * paso); bordes.push(b);
    const cuenta = new Array(bins).fill(0);
    datos.forEach(x => { let i = Math.floor((x - a) / (b - a) * bins); if (i >= bins) i = bins - 1; if (x < bordes[i]) i--; else if (i < bins - 1 && x >= bordes[i + 1]) i++; cuenta[i]++; });
    return { bordes, cuenta };
  }
  W.histo = histo;
  W.sim4 = {
    html() {
      return '<div class="sim"><div class="sim-ctl"><div class="field"><label for="s4b">Intervalos (bins): <b id="s4bv">5</b></label><input type="range" id="s4b" min="2" max="10" step="1" value="5"></div><div class="kpis" id="s4k"></div><p class="note">Al cambiar bins cambia cómo se agrupan las muestras, no cuántas hay.</p></div>' +
        '<div class="sim-view"><svg id="s4h" class="chart" viewBox="0 0 640 320" role="img" aria-label="Histograma de las 12 leyes"></svg><p class="cap">Histograma de las 12 leyes simuladas. Es el mismo cálculo que hace plt.hist.</p></div></div>' +
        '<h3 class="sub">Perfil del sondaje y ley de corte</h3><div class="sim"><div class="sim-ctl"><div class="field"><label for="s4t">Ley de corte: <b id="s4tv">0.50 %</b></label><input type="range" id="s4t" min="0.1" max="1" step="0.1" value="0.5"></div>' +
        '<div class="kpis" id="s4r"></div><div class="balance" id="s4bal"></div><p class="note">Cada tramo mide 10 m. La regla es ley ≥ corte: un tramo con la misma ley que el corte también cumple.</p></div>' +
        '<div class="sim-view"><svg id="s4c" class="chart" viewBox="0 0 640 330" role="img" aria-label="Perfil del sondaje: ley de cobre de cada tramo según la profundidad"></svg><p class="cap">Sondaje simulado de 70 m, en tramos de 10 m. La profundidad crece hacia abajo. El perfil no dice nada más allá de lo perforado.</p></div></div>';
    },
    bind(root, alUsar) {
      const leyes = C.samples.map(r => r[2]);
      const pH = () => {
        const bins = +$('#s4b', root).value, { bordes, cuenta } = histo(leyes, bins), max = Math.max(...cuenta);
        $('#s4bv', root).textContent = bins;
        $('#s4k', root).innerHTML = '<div><b>' + cuenta.reduce((a, b) => a + b, 0) + '</b><span>muestras en total</span></div><div><b>' + ((bordes[bins] - bordes[0]) / bins).toFixed(3) + ' %</b><span>ancho de cada intervalo</span></div>';
        const x0 = 56, y0 = 262, w = 560, h = 210, bw = w / bins, tope = Math.max(4, max + 1); let g = '';
        for (let v = 0; v <= tope; v++) { const y = y0 - h * v / tope; g += '<line x1="' + x0 + '" y1="' + y + '" x2="' + (x0 + w) + '" y2="' + y + '" class="grid"/><text x="' + (x0 - 8) + '" y="' + (y + 5) + '" class="ax" text-anchor="end">' + v + '</text>'; }
        cuenta.forEach((n, i) => { const bh = h * n / tope; g += '<rect x="' + (x0 + i * bw + 1.5) + '" y="' + (y0 - bh) + '" width="' + (bw - 3) + '" height="' + bh + '" class="bar-ok"/>' + (n ? '<text x="' + (x0 + i * bw + bw / 2) + '" y="' + (y0 - bh - 7) + '" class="val" text-anchor="middle">' + n + '</text>' : ''); });
        bordes.forEach((b, i) => { if (bins <= 6 || i % 2 === 0 || i === bins) g += '<text x="' + (x0 + i * bw) + '" y="' + (y0 + 18) + '" class="ax sm" text-anchor="middle">' + b.toFixed(2) + '</text>'; });
        g += '<text x="' + (x0 + w / 2) + '" y="' + (y0 + 44) + '" class="ax" text-anchor="middle">Ley de Cu (%)</text><text x="14" y="' + (y0 - h / 2) + '" class="ax" transform="rotate(-90 14 ' + (y0 - h / 2) + ')" text-anchor="middle">Número de muestras</text>';
        $('#s4h', root).innerHTML = g;
      };
      const pC = () => {
        const corte = Math.round(num($('#s4t', root).value) * 10), T = C.sondaje, cumple = r => Math.round(r[2] * 10) >= corte;
        const sobre = T.filter(cumple), ms = sobre.reduce((a, r) => a + r[1] - r[0], 0), mt = T.reduce((a, r) => a + r[1] - r[0], 0), media = ms ? sobre.reduce((a, r) => a + r[2] * (r[1] - r[0]), 0) / ms : 0, pc = 100 * ms / mt;
        $('#s4tv', root).textContent = (corte / 10).toFixed(2) + ' %';
        $('#s4r', root).innerHTML = '<div class="hi"><b>' + ms + ' m</b><span>sobre el corte</span></div><div><b>' + (ms ? media.toFixed(2) + ' %' : 'sin tramos') + '</b><span>ley media sobre el corte</span></div><div><b>' + (mt - ms) + ' m</b><span>bajo el corte</span></div>';
        $('#s4bal', root).innerHTML = (ms ? '<div class="bal-a" style="width:' + pc + '%">' + (pc >= 18 ? ms + ' m' : '') + '</div>' : '') + (mt - ms ? '<div class="bal-b" style="width:' + (100 - pc) + '%">' + (100 - pc >= 18 ? (mt - ms) + ' m' : '') + '</div>' : '');
        const x0 = 70, y0 = 34, w = 500, h = 238, max = 1.2, X = v => x0 + w * v / max, Y = v => y0 + h * v / mt; let g = '';
        for (let v = 0; v <= 12; v += 2) g += '<line x1="' + X(v / 10) + '" y1="' + y0 + '" x2="' + X(v / 10) + '" y2="' + (y0 + h) + '" class="grid"/><text x="' + X(v / 10) + '" y="' + (y0 + h + 18) + '" class="ax sm" text-anchor="middle">' + (v / 10).toFixed(1) + '</text>';
        T.map(r => r[0]).concat(mt).forEach(m => { g += '<text x="' + (x0 - 8) + '" y="' + (Y(m) + 4) + '" class="ax sm" text-anchor="end">' + m + '</text>'; });
        T.forEach(r => { g += '<rect x="' + x0 + '" y="' + (Y(r[0]) + 1.5) + '" width="' + (w * r[2] / max) + '" height="' + (Y(r[1]) - Y(r[0]) - 3) + '" rx="3" class="' + (cumple(r) ? 'bar-ok' : 'bar-no') + '"/><text x="632" y="' + ((Y(r[0]) + Y(r[1])) / 2 + 5) + '" class="val" text-anchor="end">' + r[2].toFixed(1) + ' %</text>'; });
        const xc = X(corte / 10);
        g += '<line x1="' + xc + '" y1="' + (y0 - 8) + '" x2="' + xc + '" y2="' + (y0 + h) + '" class="cut"/><text x="' + xc + '" y="' + (y0 - 14) + '" class="cut-t" text-anchor="middle">corte ' + (corte / 10).toFixed(2) + ' %</text>';
        g += '<text x="' + (x0 + w / 2) + '" y="' + (y0 + h + 44) + '" class="ax" text-anchor="middle">Ley de Cu (%)</text><text x="16" y="' + (y0 + h / 2) + '" class="ax" transform="rotate(-90 16 ' + (y0 + h / 2) + ')" text-anchor="middle">Profundidad (m)</text>';
        $('#s4c', root).innerHTML = g;
      };
      $('#s4b', root).oninput = () => { pH(); alUsar(); }; $('#s4t', root).oninput = () => { pC(); alUsar(); };
      pH(); pC();
    }
  };

  /* Viernes: planificador del proyecto */
  const RUTAS = {
    geo: { n: 'Rocas', p: '¿Cómo varía la ley de Cu entre tipos de roca?', d: 'muestras_geologia.xlsx, hoja Muestras. Ley de Cu en %, tonelaje seco en t. Datos simulados del curso.', c: 'Andesita: (0.2×100 + 0.4×200 + 0.6×300 + 0.8×400) / 1000 = 0.60 %' },
    son: { n: 'Sondaje', p: '¿Entre qué profundidades supera el sondaje la ley de corte?', d: 'sondaje.csv. Siete tramos de 10 m, con desde_m, hasta_m y ley de Cu en %. Datos simulados del curso.', c: 'Con corte de 0.5 %: 3 tramos × 10 m = 30 m sobre el corte, de 20 a 50 m. Ley media: (0.6 + 1.0 + 0.8) / 3 = 0.80 %.' },
    pro: { n: 'Archivo propio', p: '', d: '', c: '' }
  };
  const VIEJAS = ['¿Cómo cambia la recuperación de Cu durante la prueba?', 'recuperacion.csv. Tiempo en min y recuperación acumulada en %. Datos simulados del curso.', 'A 30 min: 12 t × 80 / 100 = 9.6 t recuperadas y 2.4 t no recuperadas.']; // textos de la ruta anterior: se reemplazan al elegir otra
  const CAMPOS = [['nombre', 'Mi nombre', 1], ['pregunta', 'Mi pregunta de trabajo', 2], ['datos', 'Archivo, columnas y unidades', 2], ['comprobacion', 'Mi comprobación manual y su resultado', 2], ['c1', 'Conclusión 1', 2], ['c2', 'Conclusión 2', 2], ['c3', 'Conclusión 3', 2], ['limite', 'Una limitación de mis datos', 2]];
  function fichaTexto(f) {
    return ['FICHA DE ENTREGA', 'Python práctico · Geología · UNA Puno', '', 'Nombre: ' + (f.nombre || ''), 'Ruta: ' + ((RUTAS[f.ruta] || {}).n || ''), '', 'Pregunta de trabajo:', f.pregunta || '', '', 'Datos y unidades:', f.datos || '', '', 'Comprobación manual:', f.comprobacion || '', '', 'Conclusiones:', '1. ' + (f.c1 || ''), '2. ' + (f.c2 || ''), '3. ' + (f.c3 || ''), '', 'Limitación:', f.limite || '', '', 'Entregables: cuaderno .ipynb, tabla .xlsx, gráfico .png y esta ficha.', 'Uso de IA: declaro el uso de un asistente de IA y la verificación manual indicada arriba.'].join('\r\n');
  }
  W.fichaTexto = fichaTexto;
  W.sim5 = {
    html() {
      const f = S().ficha;
      return '<div class="rutas" role="radiogroup" aria-label="Ruta del proyecto">' + Object.keys(RUTAS).map(k => '<button type="button" class="ruta' + (f.ruta === k ? ' on' : '') + '" data-ruta="' + k + '" role="radio" aria-checked="' + (f.ruta === k) + '"><b>' + RUTAS[k].n + '</b><span>' + (k === 'geo' ? 'Leyes por tipo de roca, con el Excel del curso.' : k === 'son' ? 'Perfil de un sondaje, con los siete tramos simulados.' : 'Un Excel tuyo, con autorización y sin datos confidenciales.') + '</span></button>').join('') + '</div>' +
        '<div class="ficha-grid"><form class="ficha-form" id="s5f" autocomplete="off">' + CAMPOS.map(c => '<div class="field"><label for="s5-' + c[0] + '">' + c[1] + '</label>' + (c[2] === 1 ? '<input type="text" id="s5-' + c[0] + '" data-k="' + c[0] + '" value="' + esc(f[c[0]] || '') + '">' : '<textarea id="s5-' + c[0] + '" data-k="' + c[0] + '" rows="2">' + esc(f[c[0]] || '') + '</textarea>') + '</div>').join('') + '</form>' +
        '<aside class="ficha-vista"><p class="over">Así queda tu ficha</p><pre id="s5v"></pre><div class="medidor"><div id="s5m"></div></div><p class="cap" id="s5c"></p><div class="row"><button type="button" class="btn" id="s5d">' + ICON.down2 + ' Descargar ficha</button><button type="button" class="btn ghost" id="s5cp">' + ICON.copy + ' Copiar</button></div></aside></div>';
    },
    bind(root, alUsar) {
      const f = S().ficha;
      const pinta = () => {
        $('#s5v', root).textContent = fichaTexto(f);
        const llenos = CAMPOS.filter(c => (f[c[0]] || '').trim()).length;
        $('#s5m', root).style.width = (100 * llenos / CAMPOS.length) + '%'; $('#s5m', root).className = llenos === CAMPOS.length ? 'full' : '';
        $('#s5c', root).textContent = llenos === CAMPOS.length ? 'Ficha completa. Se guarda sola en este equipo.' : llenos + ' de ' + CAMPOS.length + ' campos. Se guarda sola en este equipo.';
        if ((f.pregunta || '').trim() && (f.comprobacion || '').trim()) alUsar();
      };
      $$('[data-ruta]', root).forEach(b => b.onclick = () => { const k = b.dataset.ruta, r = RUTAS[k]; f.ruta = k;
        if (k !== 'pro') { [['pregunta', r.p], ['datos', r.d], ['comprobacion', r.c]].forEach(([c, v]) => { if (!(f[c] || '').trim() || Object.values(RUTAS).some(o => o.p === f[c] || o.d === f[c] || o.c === f[c]) || VIEJAS.includes(f[c])) { f[c] = v; $('#s5-' + c, root).value = v; } }); }
        $$('[data-ruta]', root).forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-checked', o === b); }); persiste(); pinta(); });
      $$('[data-k]', root).forEach(i => i.oninput = () => { f[i.dataset.k] = i.value; persiste(); pinta(); });
      $('#s5d', root).onclick = () => descarga('ficha_de_entrega.txt', fichaTexto(f));
      $('#s5cp', root).onclick = () => copia(fichaTexto(f), 'Ficha copiada.');
      pinta();
    }
  };

  /* =============== CELDAS DE PYTHON =============== */
  const AYUDA = {
    NameError: 'Python no conoce ese nombre. Casi siempre falta ejecutar una celda anterior, o el nombre tiene una letra distinta. Ejecuta las celdas en orden, desde la primera.',
    SyntaxError: 'Falta o sobra un símbolo. Revisa comillas, paréntesis y los dos puntos al final de for, if y def.',
    IndentationError: 'Revisa los espacios al inicio de la línea. Las líneas dentro de for, if y def llevan cuatro espacios.',
    TabError: 'Hay tabulaciones mezcladas con espacios al inicio de una línea. Usa solo espacios.',
    TypeError: 'Se mezclaron tipos que no combinan, por ejemplo un texto con un número. Revisa que los números no estén entre comillas.',
    ValueError: 'El valor no es válido para esa operación. Lee el mensaje: suele decir qué dato revisar.',
    KeyError: 'Ese nombre de columna no existe en la tabla. Compara con print(df.columns.tolist()).',
    FileNotFoundError: 'Python no encuentra ese archivo. Revisa que el nombre esté escrito igual, con su extensión.',
    ZeroDivisionError: 'Se intentó dividir entre cero. Revisa el divisor.',
    ModuleNotFoundError: 'Esa herramienta no está disponible aquí. Revisa cómo está escrito el nombre después de import.',
    AttributeError: 'Ese objeto no tiene la operación que se pidió. Revisa el nombre después del punto.',
    AssertionError: 'Una comprobación no se cumplió. Lee qué condición falló: ese es el dato por revisar.',
    IndexError: 'Se pidió una posición que no existe en la lista.'
  };
  const editores = [];
  function traduce(t) { if (!t) return ''; return t.replace(/^Loading /, 'Descargando ').replace(/^Loaded /, 'Listo: ').replace(/^No new packages to load/, '').replace(/^Didn't find package.*/, ''); }

  W.celdaHTML = function (c, i) {
    const cod = S().codigo[c.id] != null ? S().codigo[c.id] : c.codigo, ok = hecho(c.id);
    return '<article class="cell' + (ok ? ' ok' : '') + '" id="' + c.id + '"><header class="cell-h"><span class="cell-n" aria-hidden="true">' + (ok ? ICON.check : (i + 1)) + '</span><div><h3>' + esc(c.titulo) + '</h3>' + (c.reto ? '<span class="tag">Reto</span>' : '') + (c.pesado ? '<span class="tag soft">Usa ' + esc(c.pesado) + '</span>' : '') + '</div></header>' +
      '<p>' + esc(c.texto) + '</p>' +
      (c.prediccion ? '<div class="predict"><label for="p-' + c.id + '">' + esc(c.prediccion.etiqueta) + '</label><input id="p-' + c.id + '" type="text" inputmode="decimal" data-pred placeholder="Escribe un número"><span class="pred-msg" aria-live="polite"></span></div>' : '') +
      '<div class="editor"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Código de Python: ' + esc(c.titulo) + '" rows="' + (cod.split('\n').length + 1) + '">' + esc(cod) + '</textarea></div>' +
      '<div class="cell-actions"><button type="button" class="btn run" data-run>' + ICON.play + ' Ejecutar</button><button type="button" class="btn ghost" data-stop hidden>Detener</button><button type="button" class="btn ghost" data-reset>Restablecer</button><button type="button" class="btn ghost" data-copy>' + ICON.copy + ' Copiar</button><span class="hint">o Mayús + Intro</span></div>' +
      '<div class="out" hidden><p class="out-status" role="status"></p><pre class="out-text" tabindex="0" aria-label="Salida"></pre><div class="out-figs"></div><div class="out-files"></div><div class="verdict" role="status"></div></div>' +
      '<details class="debe"><summary>¿Qué debe ocurrir?</summary><p>' + esc(c.debe) + '</p></details></article>';
  };

  W.bindCelda = function (c, art, dia) {
    const ta = $('textarea', art), out = $('.out', art), st = $('.out-status', art), pre = $('.out-text', art), figs = $('.out-figs', art), fil = $('.out-files', art), ver = $('.verdict', art), bRun = $('[data-run]', art), bStop = $('[data-stop]', art);
    let cm = null, marcaLinea = null;
    const lee = () => cm ? cm.getValue() : ta.value, pon = v => cm ? cm.setValue(v) : (ta.value = v);
    const corre = () => ejecuta();
    if (window.CodeMirror) {
      cm = window.CodeMirror.fromTextArea(ta, { mode: 'python', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false, viewportMargin: Infinity, lineWrapping: false, theme: 'aula',
        extraKeys: { 'Shift-Enter': corre, 'Ctrl-Enter': corre, 'Cmd-Enter': corre, Tab: e => e.somethingSelected() ? e.indentSelection('add') : e.replaceSelection('    ', 'end'), 'Shift-Tab': e => e.indentSelection('subtract') } });
      cm.on('change', () => { S().codigo[c.id] = cm.getValue(); persiste(); if (marcaLinea != null) { cm.removeLineClass(marcaLinea, 'background', 'err-line'); marcaLinea = null; } });
      editores.push(cm);
    } else {
      ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.shiftKey || e.ctrlKey || e.metaKey)) { e.preventDefault(); corre(); } if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); } });
      ta.addEventListener('input', () => { S().codigo[c.id] = ta.value; persiste(); });
    }
    $('[data-reset]', art).onclick = () => { pon(c.codigo); delete S().codigo[c.id]; persiste(); out.hidden = true; aviso('Código restablecido al ejemplo.'); };
    $('[data-copy]', art).onclick = () => copia(lee(), 'Código copiado. En Colab, pégalo en una celda con Ctrl+V.');
    bRun.onclick = corre;
    bStop.onclick = () => window.Py.stop();
    const pred = $('[data-pred]', art);

    async function ejecuta() {
      if (bRun.disabled) return;
      const codigo = lee();
      if (pred && !Number.isFinite(num(pred.value))) { $('.pred-msg', art).textContent = 'Escribe primero tu predicción. Equivocarse aquí es parte del método.'; pred.focus(); return; }
      if (pred) $('.pred-msg', art).textContent = '';
      out.hidden = false; pre.textContent = ''; pre.hidden = true; figs.innerHTML = ''; fil.innerHTML = ''; ver.innerHTML = ''; ver.className = 'verdict';
      st.textContent = window.Py.estado() === 'listo' ? 'Ejecutando…' : 'Preparando Python en tu navegador. La primera vez tarda unos segundos…'; st.hidden = false;
      bRun.disabled = true; bStop.hidden = false; art.classList.add('running');
      let texto = '';
      const r = await window.Py.run(codigo, { onOut: (t, k) => { texto += t; pre.hidden = false; const sp = document.createElement('span'); if (k === 'err') sp.className = 'err'; sp.textContent = t; pre.appendChild(sp); }, onStatus: t => { const m = traduce(t); st.textContent = m ? m + '…' : 'Ejecutando…'; } });
      bRun.disabled = false; bStop.hidden = true; art.classList.remove('running'); st.hidden = true;
      if (r.detenido) { veredicto('warn', 'Ejecución detenida.', 'Python se reinició: las variables se borraron. Vuelve a ejecutar las celdas desde la primera.'); return; }
      if (r.fatal) { veredicto('bad', 'Python no pudo iniciar.', r.fatal + ' Mientras tanto, puedes ejecutar este mismo código en Google Colab.'); return; }
      (r.figs || []).forEach((b, i) => { const im = new Image(); im.src = 'data:image/png;base64,' + b; im.alt = 'Gráfico generado por tu código (' + (i + 1) + ')'; figs.appendChild(im); });
      (r.files || []).forEach(f => { const a = document.createElement('a'); a.className = 'file'; a.href = URL.createObjectURL(new Blob([f.bytes])); a.download = f.name; a.innerHTML = ICON.down2 + ' ' + esc(f.name); fil.appendChild(a); });
      if (r.files && r.files.length) fil.insertAdjacentHTML('afterbegin', '<span class="files-t">Archivos generados:</span>');
      if (r.error) {
        if (c.esperaError && r.error.tipo === c.esperaError) { veredicto('ok', 'Este error era el esperado.', 'Python se detuvo con un aviso claro: ' + r.error.mensaje + ' Así se protege el cálculo de un dato imposible.', r.error); listo(); return; }
        if (cm && r.error.linea) { marcaLinea = r.error.linea - 1; cm.addLineClass(marcaLinea, 'background', 'err-line'); }
        veredicto('bad', r.error.tipo + (r.error.linea ? ' en la línea ' + r.error.linea : ''), AYUDA[r.error.tipo] || 'Lee el mensaje con calma: dice qué revisar. Corrige una sola cosa y vuelve a ejecutar.', r.error, codigo);
        return;
      }
      if (c.esperaError) { veredicto('info', 'No apareció ningún error.', 'El dato que usaste es válido, por eso la función calculó. Prueba con una ley de 120 para ver el aviso.'); return; }
      const pasa = c.espera.every(re => new RegExp(re, 'm').test(texto)) && (r.figs || []).length >= (c.figuras || 0) && (!c.minSalida || texto.trim().split('\n').filter(Boolean).length >= c.minSalida);
      if (pasa) {
        let extra = '';
        if (pred) { const p = num(pred.value), v = c.prediccion.valor; extra = Math.abs(p - v) <= Math.max(0.011, Math.abs(v) * 0.002) ? ' Tu predicción de ' + fmt(p) + ' fue correcta.' : ' Tu predicción fue ' + fmt(p) + ' y el resultado es ' + fmt(v) + '. Revisa qué paso cambió la cuenta: eso es lo que se aprende.'; }
        veredicto('ok', c.espera.length || c.figuras ? 'Coincide con el resultado de control.' : 'Celda ejecutada.', (c.figuras ? 'El gráfico se generó. ' : '') + extra); listo();
      } else if (c.reto) veredicto('warn', 'Todavía no es el resultado del reto.', 'Debe ocurrir esto: ' + c.debe);
      else if (codigo.trim() === c.codigo.trim()) veredicto('warn', 'La salida no coincide con el control.', 'Revisa que las celdas anteriores se hayan ejecutado en orden.');
      else veredicto('info', 'Cambiaste el código y la salida ya no es la del ejemplo.', 'Si fue a propósito, compara el resultado con tu cálculo a mano. Con Restablecer vuelves al ejemplo.');
    }
    function listo() { if (marca(c.id)) { art.classList.add('ok'); $('.cell-n', art).innerHTML = ICON.check; } }
    function veredicto(tipo, titulo, texto, error, codigo) {
      ver.className = 'verdict ' + tipo;
      let h = '<p><b>' + esc(titulo) + '</b> ' + esc(texto || '') + '</p>';
      if (error && tipo === 'bad') h += '<pre class="traza">' + esc(error.traza.trim()) + '</pre><button type="button" class="btn ghost sm" data-ayuda>' + ICON.copy + ' Copiar petición de ayuda para el chatbot</button>';
      ver.innerHTML = h;
      const b = $('[data-ayuda]', ver);
      if (b) b.onclick = () => copia(C.days[dia - 1].errorPrompt.replace('[pegar aquí]', () => error.traza.trim()).replace('[pegar aquí]', () => '\n' + codigo).replace('[escribir aquí]', () => c.debe), 'Petición de ayuda copiada, con el error y tu código. Pégala en el chatbot.');
    }
  };
  W.refrescaEditores = () => editores.forEach(e => { try { e.refresh(); } catch (_) {} });
  W.limpiaEditores = () => { editores.length = 0; };

  /* =============== RETOS =============== */
  function cabecera(r, i) { const ok = hecho(r.id); return '<article class="reto' + (ok ? ' ok' : '') + '" id="' + r.id + '" data-reto="' + r.id + '"><header class="cell-h"><span class="cell-n" aria-hidden="true">' + (ok ? ICON.check : (i + 1)) + '</span><div><h3>' + esc(r.titulo) + '</h3></div></header><p>' + esc(r.texto) + '</p>'; }
  const pie = '<div class="verdict" role="status"></div></article>';
  const ERRORES = [['G01', 'Andesita', '0.2', '100'], ['G02', 'Andesita', '0.4', '200'], ['G03', 'Andesita', '', '300'], ['G04', 'Andesita', '0.8', '400'], ['G05', 'Diorita', '0.5', '150'], ['G06', 'Diorita', '0.7', '250'], ['G07', 'Diorita', '-0.9', '350'], ['G08', 'Diorita', '1.1', '250'], ['G09', 'Brecha', '0.1', '200'], ['G10', 'Brecha', '0.3', '100'], ['G11', 'Brecha', '0.5', '400'], ['G12', 'Brecha', '0.7', '300'], ['G01', 'Andesita', '0.2', '100']];
  const INCID = { 2: ['falta', 'G03 no tiene ley. Un dato ausente no es cero: se vuelve a la fuente.'], 6: ['negativa', 'G07 tiene una ley de -0.9 %. Una ley negativa es imposible.'], 0: ['dup', 'G01 aparece dos veces. Hay que decidir en la fuente cuál vale.'], 12: ['dup', 'G01 aparece dos veces. Hay que decidir en la fuente cuál vale.'] };

  W.retoHTML = function (r, i) {
    let h = cabecera(r, i);
    if (r.tipo === 'num') h += '<div class="tablewrap"><table class="tnum"><thead><tr>' + r.cabecera.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + r.filas.map((f, j) => '<tr>' + f.datos.map(d => '<td>' + esc(d) + '</td>').join('') + '<td><input type="text" inputmode="decimal" data-i="' + j + '" aria-label="' + esc(r.cabecera[r.cabecera.length - 1] + ' para ' + f.datos.join(', ')) + '"><span class="mk" aria-hidden="true"></span></td></tr>').join('') + '</tbody></table></div><button type="button" class="btn" data-check>Comprobar</button>';
    else if (r.tipo === 'orden') h += '<ol class="orden">' + r.lineas.map((l, j) => '<li data-o="' + j + '"><code>' + esc(l) + '</code><span class="mv"><button type="button" data-up aria-label="Subir línea">' + ICON.up + '</button><button type="button" data-down aria-label="Bajar línea">' + ICON.down + '</button></span></li>').join('') + '</ol><button type="button" class="btn" data-check>Comprobar orden</button>';
    else if (r.tipo === 'bug') h += '<div class="bug">' + r.lineas.map((l, j) => '<button type="button" data-l="' + j + '"><span class="ln">' + (j + 1) + '</span><code>' + esc(l) + '</code></button>').join('') + '</div>';
    else if (r.tipo === 'clasifica') h += '<div class="clasi">' + r.items.map((it, j) => '<div class="clasi-it" data-it="' + j + '"><p>' + esc(it.texto) + '</p><div class="pills">' + r.categorias.map((c, k) => '<button type="button" data-c="' + k + '">' + esc(c) + '</button>').join('') + '</div></div>').join('') + '</div>';
    else if (r.tipo === 'completa') h += '<div class="completa"><code>' + esc(r.antes) + '</code><input type="text" data-in aria-label="Valor que falta" size="6"><code>' + esc(r.despues) + '</code></div><button type="button" class="btn" data-check>Comprobar</button>';
    else if (r.tipo === 'detective') h += '<p class="cont" data-cont>Incidencias encontradas: <b>0 de 3</b></p><div class="tablewrap"><table class="tdet"><thead><tr><th>muestra</th><th>roca</th><th>ley_cu_pct</th><th>tonelaje_t</th></tr></thead><tbody>' + ERRORES.map((f, j) => '<tr data-f="' + j + '" tabindex="0" role="button" aria-label="Fila ' + (j + 1) + ': ' + f.join(', ') + '">' + f.map(v => '<td>' + (v === '' ? '<i>vacío</i>' : esc(v)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    return h + pie;
  };

  W.bindReto = function (r, art) {
    const ver = $('.verdict', art);
    const di = (tipo, t) => { ver.className = 'verdict ' + tipo; ver.innerHTML = '<p>' + t + '</p>'; };
    const gana = t => { di('ok', '<b>Correcto.</b> ' + esc(t || '')); if (marca(r.id)) { art.classList.add('ok'); $('.cell-n', art).innerHTML = ICON.check; } };
    if (r.tipo === 'num') {
      const ins = $$('input', art), revisa = () => { let ok = 0; ins.forEach((inp, j) => { const f = r.filas[j], v = num(inp.value), bien = Number.isFinite(v) && Math.abs(v - f.valor) <= (f.tol || 0.0051); inp.classList.toggle('good', bien); inp.classList.toggle('wrong', !bien && inp.value.trim() !== ''); inp.nextElementSibling.innerHTML = bien ? ICON.check : ''; if (bien) ok++; });
        if (ok === ins.length) gana('Todos los resultados coinciden con el control.'); else di('warn', '<b>' + ok + ' de ' + ins.length + ' correctos.</b> Revisa los marcados y vuelve a comprobar. Recuerda las unidades y el punto decimal.'); };
      $('[data-check]', art).onclick = revisa; ins.forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') revisa(); }));
    } else if (r.tipo === 'orden') {
      const ol = $('.orden', art);
      ol.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'); if (b.hasAttribute('data-up') && li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling); if (b.hasAttribute('data-down') && li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li); b.focus(); });
      $('[data-check]', art).onclick = () => { const pos = {}; $$('li', ol).forEach((li, k) => pos[li.dataset.o] = k); const ok = r.reglas.every(([a, b]) => pos[a] < pos[b]); ok ? gana(r.explica) : di('warn', '<b>Todavía no.</b> Piensa qué necesita Python antes de cada línea: no puede usar un nombre que aún no existe.'); };
    } else if (r.tipo === 'bug') {
      $$('[data-l]', art).forEach(b => b.onclick = () => { $$('[data-l]', art).forEach(o => o.classList.remove('hit', 'miss')); if (+b.dataset.l === r.correcta) { b.classList.add('hit'); gana(r.explica); } else { b.classList.add('miss'); di('warn', '<b>Esa línea está bien.</b> Busca dónde se compara la ley con el corte.'); } });
    } else if (r.tipo === 'clasifica') {
      const total = r.items.length;
      $$('.clasi-it', art).forEach(el => { const it = r.items[+el.dataset.it]; $$('[data-c]', el).forEach(b => b.onclick = () => { if (el.classList.contains('done')) return; if (+b.dataset.c === it.cat) { el.classList.add('done'); b.classList.add('hit'); $$('[data-c]', el).forEach(o => { if (o !== b) o.disabled = true; }); const n = $$('.clasi-it.done', art).length; n === total ? gana('Clasificaste las ' + total + ' frases.') : di('info', '<b>' + n + ' de ' + total + '.</b> Sigue con las demás.'); } else { b.classList.add('miss'); setTimeout(() => b.classList.remove('miss'), 700); di('warn', '<b>No es esa.</b> Lee la frase otra vez y prueba con otra opción.'); } }); });
    } else if (r.tipo === 'completa') {
      const inp = $('[data-in]', art), revisa = () => { const v = inp.value.trim().replace(/\s/g, ''); r.respuestas.includes(v) ? (inp.classList.add('good'), inp.classList.remove('wrong'), gana(r.explica)) : (inp.classList.add('wrong'), di('warn', '<b>Todavía no.</b> ¿Cuántos kilogramos tiene una tonelada?')); };
      $('[data-check]', art).onclick = revisa; inp.addEventListener('keydown', e => { if (e.key === 'Enter') revisa(); });
    } else if (r.tipo === 'detective') {
      const halladas = new Set();
      const toca = tr => { const j = +tr.dataset.f, inc = INCID[j]; if (!inc) { tr.classList.add('miss'); setTimeout(() => tr.classList.remove('miss'), 700); di('info', '<b>Esa fila es válida.</b> Busca datos vacíos, valores imposibles y códigos repetidos.'); return; }
        halladas.add(inc[0]); $$('tr[data-f]', art).forEach(o => { if (INCID[+o.dataset.f] && INCID[+o.dataset.f][0] === inc[0]) o.classList.add('hit'); });
        $('[data-cont]', art).innerHTML = 'Incidencias encontradas: <b>' + halladas.size + ' de 3</b>';
        halladas.size === 3 ? gana('Encontraste las tres: una ley vacía, una ley negativa y un código repetido. Ninguna se corrige borrando: se documenta y se vuelve a la fuente.') : di('ok', '<b>Incidencia encontrada.</b> ' + esc(inc[1])); };
      $$('tr[data-f]', art).forEach(tr => { tr.onclick = () => toca(tr); tr.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(tr); } }; });
    }
  };

  /* =============== PREGUNTAS =============== */
  W.quizHTML = function (d) {
    const qs = [{ q: d.question, a: d.answers, ok: d.correct, e: d.explain }, ...X.preguntas[d.n]], bien = S().quiz[d.n] || {};
    return '<section class="quiz" data-quiz><h3 class="sub">Preguntas de cierre</h3><p class="cont" data-qc></p>' + qs.map((q, i) => '<div class="q' + (bien[i] ? ' done' : '') + '" data-q="' + i + '"><p class="q-t"><span>' + (i + 1) + '.</span> ' + esc(q.q) + '</p><div class="q-a">' + q.a.map((a, k) => '<button type="button" data-a="' + k + '"' + (bien[i] ? (k === q.ok ? ' class="hit"' : ' disabled') : '') + '>' + esc(a) + '</button>').join('') + '</div><p class="q-e"' + (bien[i] ? '' : ' hidden') + '>' + esc(q.e) + '</p></div>').join('') + '</section>';
  };
  W.bindQuiz = function (d, root) {
    const qs = [{ ok: d.correct }, ...X.preguntas[d.n]];
    if (!S().quiz[d.n]) S().quiz[d.n] = {};
    const bien = S().quiz[d.n], cuenta = () => { const n = qs.filter((q, i) => bien[i]).length; $('[data-qc]', root).innerHTML = 'Respondidas bien: <b>' + n + ' de ' + qs.length + '</b>'; if (n === qs.length) marca('d' + d.n + '-quiz'); };
    $$('[data-q]', root).forEach(el => { const i = +el.dataset.q; $$('[data-a]', el).forEach(b => b.onclick = () => { if (bien[i]) return; const e = $('.q-e', el);
      if (+b.dataset.a === qs[i].ok) { bien[i] = true; persiste(); el.classList.add('done'); b.classList.add('hit'); $$('[data-a]', el).forEach(o => { if (o !== b) o.disabled = true; }); e.hidden = false; cuenta(); }
      else { b.classList.add('miss'); b.disabled = true; e.hidden = true; aviso('No es esa. Piénsalo otra vez: puedes volver a intentar.'); } }); });
    cuenta();
  };

  window.W = W;
})();

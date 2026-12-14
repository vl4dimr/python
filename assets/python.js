/* Python en el navegador con Pyodide, dentro de un Web Worker.
   API: Py.run(code, {onOut, onStatus}) -> Promise<{error, figs, files}>, Py.stop(), Py.warm() */
'use strict';
(function () {
  const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

  function workerMain(BASE, FILES) {
    let pyodide = null, curId = null, mplListo = false, excelListo = false;
    const post = (m, t) => self.postMessage(m, t || []);
    const PRELUDIO = [
      'import sys, io, os, json, base64, traceback, ast',
      'os.environ["MPLBACKEND"] = "AGG"',
      '_AULA_FIGS = []',
      '_AULA_PREV = {}',
      'def _aula_capture():',
      '    plt = sys.modules.get("matplotlib.pyplot")',
      '    if plt is None:',
      '        return',
      '    for num in plt.get_fignums():',
      '        fig = plt.figure(num)',
      '        buf = io.BytesIO()',
      '        fig.savefig(buf, format="png", dpi=110)',
      '        _AULA_FIGS.append(base64.b64encode(buf.getvalue()).decode("ascii"))',
      '    plt.close("all")',
      'def _aula_show(*args, **kwargs):',
      '    _aula_capture()',
      'def _aula_prepare_mpl():',
      '    import matplotlib',
      '    matplotlib.use("AGG")',
      '    import matplotlib.pyplot as plt',
      '    plt.show = _aula_show',
      'def _aula_take_figs():',
      '    _aula_capture()',
      '    out = json.dumps(_AULA_FIGS)',
      '    _AULA_FIGS.clear()',
      '    return out',
      'def _aula_snapshot():',
      '    global _AULA_PREV',
      '    _AULA_PREV = {f: (os.stat(f).st_mtime_ns, os.stat(f).st_size) for f in os.listdir(".") if os.path.isfile(f)}',
      'def _aula_changed():',
      '    now = {f: (os.stat(f).st_mtime_ns, os.stat(f).st_size) for f in os.listdir(".") if os.path.isfile(f)}',
      '    return json.dumps([f for f, v in now.items() if _AULA_PREV.get(f) != v and v[1] < 5000000])',
      'def _aula_exec(src):',
      '    import __main__',
      '    g = __main__.__dict__',
      '    try:',
      '        tree = ast.parse(src, "<celda>", "exec")',
      '        last = None',
      '        if tree.body and isinstance(tree.body[-1], ast.Expr):',
      '            last = ast.Expression(tree.body.pop().value)',
      '        exec(compile(tree, "<celda>", "exec"), g)',
      '        if last is not None:',
      '            v = eval(compile(last, "<celda>", "eval"), g)',
      '            if v is not None:',
      '                print(repr(v))',
      '        return ""',
      '    except SyntaxError as e:',
      '        return json.dumps({"tipo": type(e).__name__, "mensaje": e.msg or "", "linea": e.lineno, "traza": "".join(traceback.format_exception_only(type(e), e))})',
      '    except BaseException as e:',
      '        linea = None',
      '        for fs in traceback.extract_tb(e.__traceback__):',
      '            if fs.filename == "<celda>":',
      '                linea = fs.lineno',
      '        return json.dumps({"tipo": type(e).__name__, "mensaje": str(e), "linea": linea, "traza": "".join(traceback.format_exception_only(type(e), e))})'
    ].join('\n');

    const listo = (async () => {
      importScripts(BASE + 'pyodide.js');
      pyodide = await loadPyodide({ indexURL: BASE });
      pyodide.setStdout({ batched: s => post({ id: curId, type: 'out', text: s + '\n' }) });
      pyodide.setStderr({ batched: s => post({ id: curId, type: 'err', text: s + '\n' }) });
      for (const name in FILES) {
        const bin = atob(FILES[name]), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        pyodide.FS.writeFile(name, bytes);
      }
      pyodide.runPython(PRELUDIO);
      post({ type: 'ready' });
    })();
    listo.catch(e => post({ type: 'fatal', text: String(e && e.message || e) }));

    self.onmessage = async ev => {
      const m = ev.data;
      if (m.type !== 'run') return;
      try { await listo; } catch (e) { post({ id: m.id, type: 'done', fatal: 'No se pudo cargar Python. Revisa tu conexión a internet y vuelve a intentar.' }); return; }
      curId = m.id;
      try {
        const code = m.code;
        const estado = t => post({ id: m.id, type: 'status', text: t });
        await pyodide.loadPackagesFromImports(code, { messageCallback: estado, errorCallback: estado });
        if (/matplotlib|\.plot\b/.test(code) || mplListo) {
          if (!mplListo) { await pyodide.loadPackage('matplotlib', { messageCallback: estado, errorCallback: estado }); pyodide.runPython('_aula_prepare_mpl()'); mplListo = true; }
        }
        if (!excelListo && /read_excel|to_excel|ExcelFile|ExcelWriter|openpyxl/.test(code)) {
          estado('Loading openpyxl');
          await pyodide.loadPackage('micropip', { messageCallback: estado, errorCallback: estado });
          const micropip = pyodide.pyimport('micropip');
          await micropip.install('openpyxl');
          excelListo = true;
        }
        estado('');
        pyodide.runPython('_aula_snapshot()');
        const fn = pyodide.globals.get('_aula_exec');
        const res = fn(code);
        fn.destroy();
        const figs = JSON.parse(pyodide.runPython('_aula_take_figs()'));
        const nombres = JSON.parse(pyodide.runPython('_aula_changed()'));
        const files = [], transfer = [];
        for (const n of nombres) {
          if (n in FILES) continue;
          const b = pyodide.FS.readFile(n);
          files.push({ name: n, bytes: b.buffer });
          transfer.push(b.buffer);
        }
        post({ id: m.id, type: 'done', error: res ? JSON.parse(res) : null, figs, files }, transfer);
      } catch (e) {
        post({ id: m.id, type: 'done', error: { tipo: 'Error', mensaje: String(e && e.message || e), linea: null, traza: String(e && e.message || e) } });
      }
    };
  }

  let worker = null, seq = 0, estado = 'inactivo';
  const pendientes = new Map(), oyentes = new Set();
  function cambia(e) { estado = e; oyentes.forEach(f => { try { f(e); } catch (_) {} }); }

  function arranca() {
    if (worker) return;
    const src = '(' + workerMain.toString() + ')(' + JSON.stringify(BASE) + ',' + JSON.stringify(window.CURSO_ARCHIVOS || {}) + ')';
    try {
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    } catch (e) { cambia('error'); return; }
    cambia('cargando');
    worker.onmessage = ev => {
      const m = ev.data;
      if (m.type === 'ready') { cambia('listo'); return; }
      if (m.type === 'fatal') { cambia('error'); return; }
      const p = pendientes.get(m.id);
      if (!p) return;
      if (m.type === 'out' || m.type === 'err') p.onOut && p.onOut(m.text, m.type);
      else if (m.type === 'status') p.onStatus && p.onStatus(m.text);
      else if (m.type === 'done') { pendientes.delete(m.id); if (estado !== 'error') cambia('listo'); p.resolve(m); }
    };
    worker.onerror = () => {
      cambia('error');
      pendientes.forEach(p => p.resolve({ fatal: 'No se pudo cargar Python. Revisa tu conexión a internet y vuelve a intentar.' }));
      pendientes.clear();
      try { worker.terminate(); } catch (_) {}
      worker = null;
    };
  }

  window.Py = {
    warm: arranca,
    estado: () => estado,
    alCambiar: f => { oyentes.add(f); return () => oyentes.delete(f); },
    run(code, opts) {
      opts = opts || {};
      arranca();
      if (!worker) return Promise.resolve({ fatal: 'Tu navegador no permite ejecutar Python aquí. Usa el cuaderno en Google Colab.' });
      return new Promise(resolve => {
        const id = ++seq;
        pendientes.set(id, { resolve, onOut: opts.onOut, onStatus: opts.onStatus });
        worker.postMessage({ type: 'run', id, code });
      });
    },
    stop() {
      if (!worker) return;
      try { worker.terminate(); } catch (_) {}
      worker = null;
      pendientes.forEach(p => p.resolve({ detenido: true }));
      pendientes.clear();
      cambia('inactivo');
    }
  };
})();

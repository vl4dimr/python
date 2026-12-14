/* Contenido interactivo del aula: celdas ejecutables, retos, preguntas y glosario.
   Se suma a window.CURSO (contenido.js). Datos simulados con fines de aprendizaje. */
'use strict';
window.CURSO_EXTRA = {
  claudeUrl: 'https://claude.ai/',
  fechas: ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'],

  preparacion: [
    'Tengo mi laptop con Chrome, Edge o Firefox.',
    'Puedo entrar a mi cuenta de Google.',
    'Abrí Google Colab y vi la pantalla de inicio.',
    'Tengo abierto un chatbot: ChatGPT, Gemini o Claude.',
    'Sé copiar con Ctrl+C y pegar con Ctrl+V.'
  ],

  celdas: {
    1: [
      { id: 'd1c1', titulo: 'Tu primera celda',
        texto: 'Pulsa Ejecutar. Python corre aquí mismo, en tu navegador. Después cambia el texto entre comillas por tu nombre y ejecuta otra vez.',
        codigo: 'print("Mi primer cálculo en Python")',
        espera: [], minSalida: 1,
        debe: 'Aparece la frase debajo, sin comillas. Si escribiste tu nombre, aparece tu nombre.' },
      { id: 'd1c2', titulo: 'Calcula cobre contenido',
        texto: 'La ley está en porcentaje: se divide entre 100 una sola vez. Lee las cinco líneas antes de ejecutar.',
        codigo: 'tonelaje_t = 1000\nley_cu_pct = 1.2\ncobre_t = tonelaje_t * ley_cu_pct / 100\nprint(f"Cobre contenido: {cobre_t:.2f} t")\nprint(f"Equivale a {cobre_t * 1000:.0f} kg")',
        espera: ['Cobre contenido: 12\\.00 t', 'Equivale a 12000 kg'],
        debe: 'Cobre contenido: 12.00 t y Equivale a 12000 kg.' },
      { id: 'd1c3', titulo: 'Reto: cambia un dato y predice', reto: true,
        texto: 'Cambia solo dos números: 500 t de tonelaje y 2 % de ley. Antes de ejecutar, escribe cuántas toneladas de cobre esperas.',
        prediccion: { etiqueta: 'Mi predicción de cobre contenido (t)', valor: 10 },
        codigo: 'tonelaje_t = 1000\nley_cu_pct = 1.2\ncobre_t = tonelaje_t * ley_cu_pct / 100\nprint(f"Cobre contenido: {cobre_t:.2f} t")',
        espera: ['Cobre contenido: 10\\.00 t'],
        debe: 'Cobre contenido: 10.00 t. No son 1000 t porque 2 % es 0.02.' },
      { id: 'd1c4', titulo: 'Una función que revisa los datos',
        texto: 'Una función guarda un cálculo con nombre para usarlo varias veces. Esta rechaza datos imposibles antes de calcular.',
        codigo: 'def cobre_contenido(tonelaje_t, ley_cu_pct):\n    if tonelaje_t < 0 or not 0 <= ley_cu_pct <= 100:\n        raise ValueError("Tonelaje no negativo y ley entre 0 y 100 %.")\n    return tonelaje_t * ley_cu_pct / 100\n\nprint(cobre_contenido(1000, 1.2))\nprint(cobre_contenido(0, 1))',
        espera: ['^12\\.0$', '^0\\.0$'],
        debe: 'Dos resultados: 12.0 y 0.0.' },
      { id: 'd1c5', titulo: 'Provoca un error a propósito',
        texto: 'Una ley de 120 % no existe. Ejecuta y lee el mensaje rojo: un error es un aviso, no una falla tuya.',
        codigo: 'print(cobre_contenido(1000, 120))',
        esperaError: 'ValueError',
        debe: 'Un ValueError con el mensaje: Tonelaje no negativo y ley entre 0 y 100 %.' }
    ],
    2: [
      { id: 'd2c1', titulo: 'Una lista y una condición',
        texto: 'La lista reúne tres leyes. El ciclo for revisa una por una y la condición >= decide la etiqueta.',
        codigo: 'corte_pct = 0.50\nleyes_pct = [0.20, 0.50, 0.80]\nfor ley in leyes_pct:\n    etiqueta = "Cumple corte" if ley >= corte_pct else "Bajo corte"\n    print(ley, etiqueta)',
        espera: ['0\\.2 Bajo corte', '0\\.5 Cumple corte', '0\\.8 Cumple corte'],
        debe: '0.2 Bajo corte, 0.5 Cumple corte y 0.8 Cumple corte.' },
      { id: 'd2c2', titulo: 'Prueba el límite',
        texto: 'El caso que más errores provoca es el valor exactamente igual al corte. Pruébalo junto a uno menor y uno mayor.',
        codigo: 'corte_pct = 0.50\nfor ley in [0.49, 0.50, 0.51]:\n    print(ley, ley >= corte_pct)',
        espera: ['0\\.49 False', '0\\.5 True', '0\\.51 True'],
        debe: 'False, True, True, en ese orden.' },
      { id: 'd2c3', titulo: 'La IA se equivocó: corrígela', reto: true,
        texto: 'Un chatbot entregó este código. La prueba del límite falla: 0.5 debería cumplir el corte. Corrige un solo símbolo y ejecuta.',
        codigo: 'corte_pct = 0.50\nfor ley in [0.49, 0.50, 0.51]:\n    etiqueta = "Cumple corte" if ley > corte_pct else "Bajo corte"\n    print(ley, etiqueta)',
        espera: ['0\\.49 Bajo corte', '0\\.5 Cumple corte', '0\\.51 Cumple corte'],
        debe: '0.49 Bajo corte, 0.5 Cumple corte, 0.51 Cumple corte. La corrección es cambiar > por >=.' },
      { id: 'd2c4', titulo: 'Revisa el dato antes de clasificar',
        texto: 'Una ley negativa o mayor que 100 % es un dato por revisar, no una muestra bajo corte.',
        codigo: 'def clasificar(ley, corte=0.50):\n    if not 0 <= ley <= 100:\n        return "Revisar dato"\n    return "Cumple corte" if ley >= corte else "Bajo corte"\n\nfor ley in [-0.1, 0.49, 0.50, 101]:\n    print(ley, clasificar(ley))',
        espera: ['-0\\.1 Revisar dato', '0\\.49 Bajo corte', '0\\.5 Cumple corte', '101 Revisar dato'],
        debe: '-0.1 y 101 dicen Revisar dato.' },
      { id: 'd2c5', titulo: 'Clasifica las 12 muestras', pesado: 'pandas',
        texto: 'Ahora la misma regla sobre la tabla del curso. Usa la función clasificar de la celda anterior. La primera vez tarda un poco: se descarga pandas.',
        codigo: 'import pandas as pd\ndf = pd.read_csv("muestras_geologia.csv")\ncorte_pct = 0.5\ndf["clasificacion"] = df["ley_cu_pct"].apply(lambda ley: clasificar(ley, corte_pct))\nprint(df[["muestra", "ley_cu_pct", "clasificacion"]].to_string(index=False))\nprint(df["clasificacion"].value_counts())',
        espera: ['Cumple corte\\s+8', 'Bajo corte\\s+4'],
        debe: '8 muestras cumplen el corte y 4 quedan bajo corte. Prueba después con corte 0.7: deben cumplir 5.' }
    ],
    3: [
      { id: 'd3c1', titulo: 'Lee la hoja correcta', pesado: 'pandas',
        texto: 'El Excel del curso ya está cargado en esta página. pandas lo lee con read_excel. La primera vez tarda: se descargan pandas y el lector de Excel.',
        codigo: 'import pandas as pd\ndf = pd.read_excel("muestras_geologia.xlsx", sheet_name="Muestras")\nprint(df.head())\nprint(df.columns.tolist())\nprint(len(df), "filas")',
        espera: ['ley_cu_pct', 'tonelaje_t', '12 filas'],
        debe: 'Las primeras cinco filas, las columnas muestra, roca, ley_cu_pct y tonelaje_t, y 12 filas.' },
      { id: 'd3c2', titulo: 'Revisa antes de resumir',
        texto: 'Cuenta datos faltantes y códigos repetidos. Un dato ausente no equivale a cero.',
        codigo: 'print("Faltantes por columna:")\nprint(df.isna().sum())\nprint("Muestras repetidas:", df["muestra"].duplicated().sum())\nprint(df[["ley_cu_pct", "tonelaje_t"]].describe())',
        espera: ['Muestras repetidas: 0'],
        debe: 'Cero faltantes en todas las columnas y Muestras repetidas: 0.' },
      { id: 'd3c3', titulo: 'Compara dos promedios',
        texto: 'La media simple pesa cada muestra por igual. La ponderada pesa cada ley según el tonelaje que representa.',
        codigo: 'simple = df["ley_cu_pct"].mean()\nponderada = (df["ley_cu_pct"] * df["tonelaje_t"]).sum() / df["tonelaje_t"].sum()\nprint(f"Simple: {simple:.4f} %")\nprint(f"Ponderada: {ponderada:.4f} %")',
        espera: ['Simple: 0\\.5667 %', 'Ponderada: 0\\.6333 %'],
        debe: 'Simple: 0.5667 % y Ponderada: 0.6333 %.' },
      { id: 'd3c4', titulo: 'Resume por roca y exporta',
        texto: 'groupby agrupa por tipo de roca. Al terminar aparece resumen_rocas.xlsx para descargar, igual que en el panel Archivos de Colab.',
        codigo: 'df["ley_por_tonelaje"] = df["ley_cu_pct"] * df["tonelaje_t"]\nresumen = df.groupby("roca").agg(\n    n=("muestra", "count"),\n    simple_pct=("ley_cu_pct", "mean"),\n    suma_ley_t=("ley_por_tonelaje", "sum"),\n    tonelaje_t=("tonelaje_t", "sum"))\nresumen["ponderada_pct"] = resumen["suma_ley_t"] / resumen["tonelaje_t"]\nresumen = resumen.drop(columns="suma_ley_t")\nresumen.to_excel("resumen_rocas.xlsx")\nprint(resumen.round(2))',
        espera: ['Andesita\\s+4\\s+0\\.5\\s+1000\\s+0\\.6', 'Diorita\\s+4\\s+0\\.8\\s+1000\\s+0\\.84', 'Brecha\\s+4\\s+0\\.4\\s+1000\\s+0\\.46'],
        debe: 'Ponderadas: Andesita 0.60 %, Diorita 0.84 % y Brecha 0.46 %.' },
      { id: 'd3c5', titulo: 'Reto: filtra otra roca', reto: true,
        texto: 'El código filtra Andesita. Cámbialo para Diorita y predice su media ponderada antes de ejecutar.',
        prediccion: { etiqueta: 'Mi predicción de la media ponderada de Diorita (%)', valor: 0.84 },
        codigo: 'roca = "Andesita"\nfiltro = df[df["roca"] == roca]\nsimple = filtro["ley_cu_pct"].mean()\nponderada = (filtro["ley_cu_pct"] * filtro["tonelaje_t"]).sum() / filtro["tonelaje_t"].sum()\nprint(roca, len(filtro), "filas")\nprint(f"Simple: {simple:.2f} %  Ponderada: {ponderada:.2f} %")',
        espera: ['Diorita 4 filas', 'Simple: 0\\.80 %\\s+Ponderada: 0\\.84 %'],
        debe: 'Diorita 4 filas, Simple: 0.80 % y Ponderada: 0.84 %.' },
      { id: 'd3c6', titulo: 'Inspecciona un archivo con errores',
        texto: 'Este archivo tiene tres incidencias a propósito. El código solo las muestra: no borra ni cambia datos.',
        codigo: 'errores = pd.read_csv("muestras_con_errores.csv")\nprint("Filas con datos faltantes:")\nprint(errores[errores.isna().any(axis=1)])\nprint("Códigos repetidos:")\nprint(errores[errores["muestra"].duplicated(keep=False)])\nprint("Leyes negativas:")\nprint(errores[errores["ley_cu_pct"] < 0])',
        espera: ['G03', 'G07', 'G01'],
        debe: 'G03 sin ley, G01 repetida y G07 con ley negativa.' }
    ],
    4: [
      { id: 'd4c1', titulo: 'Construye el histograma', pesado: 'matplotlib', figuras: 1,
        texto: 'El histograma cuenta cuántas muestras caen en cada intervalo de ley. La primera vez tarda: se descarga matplotlib. Después cambia bins de 5 a 8.',
        codigo: 'import matplotlib.pyplot as plt\nleyes = [0.2, 0.4, 0.6, 0.8, 0.5, 0.7, 0.9, 1.1, 0.1, 0.3, 0.5, 0.7]\nplt.hist(leyes, bins=5, edgecolor="white")\nplt.xlabel("Ley de Cu (%)")\nplt.ylabel("Número de muestras")\nplt.title("Leyes de 12 muestras simuladas")\nplt.tight_layout()\nplt.savefig("histograma.png", dpi=160)\nplt.show()',
        espera: [],
        debe: 'Un histograma con el eje horizontal en % de Cu y el vertical en número de muestras. Las barras suman 12.' },
      { id: 'd4c2', titulo: 'Traza la curva de recuperación', figuras: 1,
        texto: 'Tiempo en minutos y recuperación acumulada en porcentaje, de una misma prueba simulada.',
        codigo: 'tiempo = [0, 5, 10, 20, 30, 45, 60]\nrecuperacion = [0, 35, 55, 72, 80, 84, 86]\nplt.plot(tiempo, recuperacion, marker="o")\nplt.xlabel("Tiempo (min)")\nplt.ylabel("Recuperación de Cu (%)")\nplt.ylim(0, 100)\nplt.grid(alpha=0.3)\nplt.tight_layout()\nplt.savefig("recuperacion.png", dpi=160)\nplt.show()',
        espera: [],
        debe: 'Una curva con siete puntos. A 30 min se lee 80 %; a 60 min, 86 %.' },
      { id: 'd4c3', titulo: 'Comprueba el balance',
        texto: 'La recuperación se aplica al cobre contenido, no al tonelaje total. Lo recuperado más lo no recuperado debe volver a dar 12 t.',
        codigo: 'cobre_contenido_t = 12\nrecuperacion_pct = 80\nrecuperado_t = cobre_contenido_t * recuperacion_pct / 100\nno_recuperado_t = cobre_contenido_t - recuperado_t\nprint(f"Recuperado: {recuperado_t:.2f} t")\nprint(f"No recuperado: {no_recuperado_t:.2f} t")\nprint(f"Suma: {recuperado_t + no_recuperado_t:.2f} t")',
        espera: ['Recuperado: 9\\.60 t', 'No recuperado: 2\\.40 t', 'Suma: 12\\.00 t'],
        debe: 'Recuperado: 9.60 t, No recuperado: 2.40 t y Suma: 12.00 t.' },
      { id: 'd4c4', titulo: 'Reto: lee la curva a 60 minutos', reto: true,
        texto: 'A 60 min la curva marca 86 %. Cambia solo la recuperación y predice el cobre recuperado antes de ejecutar.',
        prediccion: { etiqueta: 'Mi predicción de cobre recuperado (t)', valor: 10.32 },
        codigo: 'cobre_contenido_t = 12\nrecuperacion_pct = 80\nrecuperado_t = cobre_contenido_t * recuperacion_pct / 100\nno_recuperado_t = cobre_contenido_t - recuperado_t\nprint(f"Recuperado: {recuperado_t:.2f} t")\nprint(f"No recuperado: {no_recuperado_t:.2f} t")',
        espera: ['Recuperado: 10\\.32 t', 'No recuperado: 1\\.68 t'],
        debe: 'Recuperado: 10.32 t y No recuperado: 1.68 t.' }
    ],
    5: [
      { id: 'd5c1', titulo: 'Tu ficha de trabajo',
        texto: 'Escribe tu nombre y tu pregunta. Estas variables documentan el análisis para quien lo lea después.',
        codigo: 'nombre = "Escribe tu nombre"\nruta_proyecto = "Geología"\npregunta = "¿Cómo varía la ley de Cu entre tipos de roca?"\norigen = "Datos simulados del curso"\nunidades = "Ley de Cu en %, tonelaje seco en t"\nprint(nombre, ruta_proyecto, pregunta, origen, unidades, sep="\\n")',
        espera: [], minSalida: 5,
        debe: 'Cinco líneas: tu nombre, la ruta, la pregunta, el origen y las unidades.' },
      { id: 'd5c2', titulo: 'Ruta Geología: tabla y gráfico por roca', pesado: 'pandas y matplotlib', figuras: 1,
        texto: 'Lee el Excel, revisa la calidad, resume por roca y exporta tabla y gráfico. Es un análisis completo en una sola celda.',
        codigo: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\ndf = pd.read_excel("muestras_geologia.xlsx", sheet_name="Muestras")\nassert df.notna().all().all(), "Hay datos faltantes"\nassert not df["muestra"].duplicated().any(), "Hay muestras repetidas"\nassert df["ley_cu_pct"].between(0, 100).all(), "Hay leyes fuera de 0-100 %"\nprint("Revisión completada:", len(df), "filas válidas.")\n\ndf["ley_por_tonelaje"] = df["ley_cu_pct"] * df["tonelaje_t"]\ntabla = df.groupby("roca").agg(\n    muestras=("muestra", "count"),\n    simple_pct=("ley_cu_pct", "mean"),\n    ley_t=("ley_por_tonelaje", "sum"),\n    tonelaje_t=("tonelaje_t", "sum"))\ntabla["ponderada_pct"] = tabla["ley_t"] / tabla["tonelaje_t"]\ntabla = tabla.drop(columns="ley_t")\ntabla.to_excel("proyecto_geologia.xlsx")\n\ntabla["ponderada_pct"].plot.bar(color="#2156c4", rot=0)\nplt.ylabel("Ley ponderada de Cu (%)")\nplt.title("Comparación por roca: datos simulados")\nplt.tight_layout()\nplt.savefig("proyecto_geologia.png", dpi=160)\nplt.show()\nprint(tabla.round(2))',
        espera: ['Revisión completada: 12 filas válidas', 'Diorita\\s+4\\s+0\\.8\\s+1000\\s+0\\.84'],
        debe: 'Revisión completada: 12 filas válidas, la tabla por roca y un gráfico de barras. Diorita tiene la mayor ley ponderada: 0.84 %.' },
      { id: 'd5c3', titulo: 'Ruta Metalurgia: recuperación en el tiempo', pesado: 'pandas y matplotlib', figuras: 1,
        texto: 'Revisa la prueba, calcula el cobre recuperado en cada tiempo y exporta tabla y gráfico.',
        codigo: 'import pandas as pd\nimport matplotlib.pyplot as plt\n\nensayo = pd.read_csv("recuperacion.csv")\nassert ensayo.notna().all().all(), "Hay datos faltantes"\nassert ensayo["recuperacion_pct"].between(0, 100).all(), "Recuperación fuera de 0-100 %"\nassert ensayo["tiempo_min"].is_monotonic_increasing, "Los tiempos deben estar en orden"\n\ncu_contenido_t = 12\nensayo["cu_recuperado_t"] = cu_contenido_t * ensayo["recuperacion_pct"] / 100\nensayo.to_excel("proyecto_metalurgia.xlsx", index=False)\n\nplt.plot(ensayo["tiempo_min"], ensayo["recuperacion_pct"], marker="o")\nplt.xlabel("Tiempo (min)")\nplt.ylabel("Recuperación de Cu (%)")\nplt.ylim(0, 100)\nplt.title("Prueba de recuperación: datos simulados")\nplt.grid(alpha=0.3)\nplt.tight_layout()\nplt.savefig("proyecto_metalurgia.png", dpi=160)\nplt.show()\nprint(ensayo.to_string(index=False))',
        espera: ['30\\s+80\\s+9\\.6', '60\\s+86\\s+10\\.32'],
        debe: 'La tabla con siete tiempos. A 30 min: 9.6 t recuperadas; a 60 min: 10.32 t.' },
      { id: 'd5c4', titulo: 'Verifica una fila a mano',
        texto: 'Toda entrega necesita una comprobación que no dependa de la IA. Aquí se repite la media ponderada de Andesita con sumas simples.',
        codigo: 'leyes = [0.2, 0.4, 0.6, 0.8]\ntonelajes = [100, 200, 300, 400]\nsuma = sum(ley * t for ley, t in zip(leyes, tonelajes))\ntotal = sum(tonelajes)\nprint(f"{suma:.0f} / {total} = {suma / total:.2f} %")',
        espera: ['600 / 1000 = 0\\.60 %'],
        debe: '600 / 1000 = 0.60 %, el mismo valor de la tabla.' }
    ]
  },

  /* Retos: tipos num, orden, bug, clasifica, completa */
  retos: {
    1: [
      { id: 'd1r1', tipo: 'num', titulo: 'Completa la tabla de cobre contenido',
        texto: 'Fórmula: cobre (t) = tonelaje (t) × ley (%) / 100. Usa calculadora si quieres.',
        cabecera: ['Tonelaje (t)', 'Ley de Cu (%)', 'Cu contenido (t)'],
        filas: [{ datos: ['500', '2'], valor: 10 }, { datos: ['200', '0.5'], valor: 1 }, { datos: ['1500', '0.8'], valor: 12 }, { datos: ['750', '1.6'], valor: 12 }] },
      { id: 'd1r2', tipo: 'orden', titulo: 'Ordena el programa',
        texto: 'Python lee de arriba abajo. Usa las flechas para dejar las líneas en un orden que funcione.',
        lineas: ['print(cobre_t)', 'cobre_t = tonelaje_t * ley_cu_pct / 100', 'ley_cu_pct = 1.2', 'tonelaje_t = 1000'],
        reglas: [[3, 1], [2, 1], [1, 0]],
        explica: 'Primero se guardan los datos, después se calcula y al final se muestra. Las dos primeras líneas pueden ir en cualquier orden.' },
      { id: 'd1r3', tipo: 'completa', titulo: 'Completa la línea',
        texto: 'Para pasar de toneladas a kilogramos:',
        antes: 'print(f"Equivale a {cobre_t * ', despues: ':.0f} kg")', respuestas: ['1000', '1000.0', '1_000'],
        explica: 'Una tonelada métrica tiene 1000 kg: 12 t son 12000 kg.' }
    ],
    2: [
      { id: 'd2r1', tipo: 'clasifica', titulo: 'Las cinco partes de una buena petición',
        texto: 'Indica qué parte del prompt es cada frase.',
        categorias: ['Contexto', 'Datos', 'Regla', 'Salida', 'Prueba'],
        items: [
          { texto: 'Soy docente y empiezo desde cero en programación.', cat: 0 },
          { texto: 'Leyes de Cu en %: [0.20, 0.50, 0.80]. Corte = 0.50 %.', cat: 1 },
          { texto: 'Si ley >= corte, etiqueta Cumple corte; de lo contrario, Bajo corte.', cat: 2 },
          { texto: 'Muestra cada ley con su etiqueta, una por línea.', cat: 3 },
          { texto: 'Comprueba expresamente 0.49, 0.50 y 0.51.', cat: 4 }
        ] },
      { id: 'd2r2', tipo: 'bug', titulo: 'Encuentra la línea que falla',
        texto: 'La regla pedida fue ley >= corte. Toca la línea que no la cumple.',
        lineas: ['corte_pct = 0.50', 'for ley in [0.49, 0.50, 0.51]:', '    etiqueta = "Cumple corte" if ley > corte_pct else "Bajo corte"', '    print(ley, etiqueta)'],
        correcta: 2,
        explica: 'Con > la muestra de 0.50 % queda bajo corte. La regla pedida incluye la igualdad: debe ser >=.' },
      { id: 'd2r3', tipo: 'num', titulo: 'Cuenta con otro corte',
        texto: 'Usa el explorador de la estación Explora. De las 12 muestras, ¿cuántas cumplen?',
        cabecera: ['Corte de Cu (%)', 'Muestras que cumplen'],
        filas: [{ datos: ['0.40'], valor: 9 }, { datos: ['0.50'], valor: 8 }, { datos: ['0.70'], valor: 5 }] }
    ],
    3: [
      { id: 'd3r1', tipo: 'detective', titulo: 'Detective de datos',
        texto: 'Este archivo tiene tres incidencias. Toca las celdas o filas con problemas. No se borra nada: solo se señala.' },
      { id: 'd3r2', tipo: 'num', titulo: 'Calcula a mano la Brecha',
        texto: 'Lotes de Brecha: 0.1 % con 200 t, 0.3 % con 100 t, 0.5 % con 400 t y 0.7 % con 300 t.',
        cabecera: ['Promedio', 'Resultado (%)'],
        filas: [{ datos: ['Media simple'], valor: 0.4 }, { datos: ['Media ponderada por tonelaje'], valor: 0.46 }] },
      { id: 'd3r3', tipo: 'orden', titulo: 'Ordena el análisis',
        texto: 'Deja los pasos en el orden en que conviene ejecutarlos.',
        lineas: ['resumen.to_excel("resumen_rocas.xlsx")', 'resumen = df.groupby("roca").agg(n=("muestra", "count"))', 'print(df.isna().sum())', 'df = pd.read_excel("muestras_geologia.xlsx", sheet_name="Muestras")', 'import pandas as pd'],
        reglas: [[4, 3], [3, 2], [2, 1], [1, 0]],
        explica: 'Importar, leer, revisar, resumir y exportar. Revisar va antes de resumir: un faltante cambia el promedio.' }
    ],
    4: [
      { id: 'd4r1', tipo: 'num', titulo: 'Lee la curva',
        texto: 'Usa el gráfico de la estación Explora. Hay 12 t de Cu contenido.',
        cabecera: ['Pregunta', 'Respuesta'],
        filas: [{ datos: ['Recuperación a 45 min (%)'], valor: 84 }, { datos: ['Cu recuperado a 45 min (t)'], valor: 10.08 }, { datos: ['Cu no recuperado a 45 min (t)'], valor: 1.92 }] },
      { id: 'd4r2', tipo: 'num', titulo: 'Balance con otras recuperaciones',
        texto: 'Siempre con 12 t de Cu contenido.',
        cabecera: ['Recuperación (%)', 'Cu recuperado (t)'],
        filas: [{ datos: ['50'], valor: 6 }, { datos: ['90'], valor: 10.8 }] },
      { id: 'd4r3', tipo: 'clasifica', titulo: '¿Qué gráfico responde cada pregunta?',
        texto: 'Elige el gráfico que conviene.',
        categorias: ['Histograma', 'Curva', 'Barras'],
        items: [
          { texto: '¿Cuántas muestras tienen leyes bajas y cuántas altas?', cat: 0 },
          { texto: '¿Cómo cambia la recuperación con el tiempo?', cat: 1 },
          { texto: '¿Qué roca tiene la mayor ley ponderada?', cat: 2 }
        ] }
    ],
    5: [
      { id: 'd5r1', tipo: 'clasifica', titulo: 'Observación, limitación o exceso',
        texto: 'Una conclusión honesta separa lo que los datos muestran de lo que no permiten afirmar.',
        categorias: ['Observación', 'Limitación', 'No se puede afirmar'],
        items: [
          { texto: 'La Diorita tiene la mayor ley ponderada del conjunto: 0.84 %.', cat: 0 },
          { texto: 'Son 12 lotes simulados, no una estimación de recursos.', cat: 1 },
          { texto: 'La Diorita será rentable de explotar.', cat: 2 },
          { texto: 'Entre 30 y 60 min la recuperación pasa de 80 a 86 %.', cat: 0 },
          { texto: 'Una sola prueba no establece un óptimo operacional.', cat: 1 },
          { texto: 'A 90 min la recuperación llegará a 90 %.', cat: 2 }
        ] },
      { id: 'd5r2', tipo: 'num', titulo: 'Verifica como lo harías en tu entrega',
        texto: 'Dos comprobaciones manuales con los datos del curso.',
        cabecera: ['Comprobación', 'Resultado'],
        filas: [{ datos: ['Cu contenido en 3000 t con ley ponderada 0.6333 % (t, sin decimales)'], valor: 19, tol: 0.05 }, { datos: ['Aumento de recuperación entre 30 y 60 min (puntos porcentuales)'], valor: 6 }] }
    ]
  },

  /* Preguntas adicionales por día (la primera viene de contenido.js) */
  preguntas: {
    1: [
      { q: 'Tu resultado dice 1200 t de Cu en 1000 t de material. ¿Qué pasó?', a: ['El material es muy rico', 'Faltó dividir la ley entre 100', 'Python se equivocó al multiplicar'], ok: 1, e: 'No puede haber más cobre que material. 1.2 % es 1.2 / 100 = 0.012.' },
      { q: 'En Colab, ¿qué hace Mayús + Intro?', a: ['Borra la celda', 'Ejecuta la celda y muestra el resultado debajo', 'Guarda el cuaderno en Drive'], ok: 1, e: 'Es lo mismo que pulsar el triángulo. Guardar es otra acción: Ctrl+S.' },
      { q: 'El cobre contenido que calculamos hoy…', a: ['Ya descuenta lo que se pierde en planta', 'Es todo el cobre presente en el material, antes de aplicar recuperación', 'Es la masa del concentrado'], ok: 1, e: 'La recuperación se ve el jueves. Hoy solo se calcula el metal presente.' }
    ],
    2: [
      { q: '¿Qué le falta a esta petición? "Hazme un programa para clasificar muestras."', a: ['Nada, está completa', 'Datos con unidades, la regla y una prueba esperada', 'Solo le falta decir por favor'], ok: 1, e: 'Sin datos, regla ni prueba, la IA tiene que adivinar y tú no puedes comprobar.' },
      { q: 'La IA responde con un código que se ejecuta sin errores. Entonces…', a: ['El resultado es correcto', 'Todavía falta comprobarlo con un caso conocido', 'Hay que pedirle otro código por si acaso'], ok: 1, e: 'Que no haya texto rojo solo dice que Python entendió las órdenes, no que la regla sea la correcta.' },
      { q: 'Una ley de 101 % en tu tabla debe…', a: ['Etiquetarse como Cumple corte', 'Etiquetarse como Bajo corte', 'Marcarse para revisar el dato'], ok: 2, e: 'Es un valor imposible: se revisa la fuente antes de clasificar.' }
    ],
    3: [
      { q: 'En la tabla hay una ley vacía. Lo correcto es…', a: ['Reemplazarla por 0', 'Borrar la fila sin avisar', 'Registrar la incidencia y volver a la fuente del dato'], ok: 2, e: 'Un dato ausente no es cero. Imputar o borrar sin documentar cambia el resultado.' },
      { q: 'Andesita: media simple 0.50 % y ponderada 0.60 %. ¿Por qué la ponderada es mayor?', a: ['Porque los lotes de mayor ley tienen más tonelaje', 'Porque pandas redondea hacia arriba', 'Porque siempre es mayor'], ok: 0, e: 'El lote de 0.8 % pesa 400 t y el de 0.2 % solo 100 t.' },
      { q: 'pd.read_excel devuelve un error KeyError con "Ley". Lo más probable es que…', a: ['El archivo esté dañado', 'El encabezado se llame distinto: aquí es ley_cu_pct', 'Falte internet'], ok: 1, e: 'KeyError significa que ese nombre de columna no existe. Compara con df.columns.tolist().' }
    ],
    4: [
      { q: 'Cambias bins de 5 a 8 en el histograma. ¿Qué cambia?', a: ['El número de muestras', 'Cómo se agrupan las mismas 12 muestras', 'Las leyes de las muestras'], ok: 1, e: 'Las frecuencias siguen sumando 12. Solo cambia el ancho de los intervalos.' },
      { q: 'Recuperación de 86 % significa…', a: ['86 toneladas de cobre', '86 % del cobre contenido', '86 % del tonelaje total de material'], ok: 1, e: 'Se aplica al cobre contenido: 12 t × 86 / 100 = 10.32 t.' },
      { q: 'La prueba termina en 60 min con 86 %. ¿Qué recuperación hay a 120 min?', a: ['Cerca de 100 %', 'El doble: 172 %', 'No se sabe: no hay dato y no se extrapola'], ok: 2, e: 'El gráfico une observaciones. Fuera del rango medido no dice nada.' }
    ],
    5: [
      { q: 'Quieres usar un Excel real de una empresa en el chatbot. Antes debes…', a: ['Subirlo completo para que la IA entienda mejor', 'Contar con autorización y quitar datos confidenciales o personales', 'Cambiarle el nombre al archivo'], ok: 1, e: 'Lo que se pega en un chatbot sale de tu equipo. Usa datos permitidos o simulados.' },
      { q: 'Una entrega reproducible es aquella que…', a: ['Tiene el gráfico más vistoso', 'Otra persona puede abrir y repetir sin adivinar pasos', 'Ocupa una sola celda'], ok: 1, e: 'Por eso se entregan el cuaderno, la tabla, el gráfico y la ficha.' },
      { q: 'En tu informe usaste código generado con IA. Lo adecuado es…', a: ['No mencionarlo', 'Mencionar el uso de IA y cómo verificaste el resultado', 'Decir que lo escribió un colega'], ok: 1, e: 'Declarar el uso de IA y la verificación es parte de las buenas prácticas del taller.' }
    ]
  },

  rubrica: [
    { c: 'Pregunta, datos y unidades', alto: 'Pregunta concreta; origen y unidades claros.', medio: 'Falta una definición o una unidad.', bajo: 'No se identifica la pregunta ni los datos.' },
    { c: 'Revisión de calidad', alto: 'Revisa vacíos, tipos, duplicados y rangos, y lo documenta.', medio: 'Revisión parcial con limitaciones reconocidas.', bajo: 'Resume los datos sin revisarlos.' },
    { c: 'Código y resultado', alto: 'El cuaderno se ejecuta en orden; tabla y gráfico coherentes.', medio: 'Necesita una corrección menor para reproducirse.', bajo: 'No hay un análisis ejecutable.' },
    { c: 'Verificación independiente', alto: 'Reproduce a mano un resultado, con unidades.', medio: 'Comprobación incompleta pero trazable.', bajo: 'Confía solo en la IA o no verifica.' },
    { c: 'Interpretación y entrega', alto: 'Tres conclusiones, una limitación y cuatro entregables.', medio: 'Falta un elemento de explicación o de entrega.', bajo: 'No interpreta ni permite revisar el trabajo.' }
  ],

  entregables: {
    1: ['Ejecuté el cálculo base y obtuve 12.00 t y 12000 kg.', 'Cambié un dato y comprobé el resultado con calculadora.', 'Guardé mi cuaderno en Drive con mi nombre.'],
    2: ['Guardé el prompt que usé con el chatbot.', 'Probé los tres casos: 0.49, 0.50 y 0.51.', 'Puedo explicar la diferencia entre > y >=.'],
    3: ['Leí el Excel y revisé faltantes y repetidos.', 'Calculé media simple y ponderada, y verifiqué Andesita a mano.', 'Descargué la tabla resumen por roca.'],
    4: ['Generé el histograma de las 12 leyes.', 'Generé la curva de recuperación con ejes y unidades.', 'Comprobé el balance 9.6 t + 2.4 t = 12 t y escribí tres observaciones.'],
    5: ['Cuaderno .ipynb que se ejecuta en orden.', 'Tabla .xlsx exportada.', 'Gráfico .png con unidades y origen.', 'Ficha con pregunta, comprobación, tres conclusiones y una limitación.']
  },

  anatomia: [
    { t: 'tonelaje_t', c: 'var', e: 'Una variable: un nombre que guarda un valor. El _t final recuerda la unidad, toneladas.' },
    { t: ' = ', c: 'op', e: 'El signo igual guarda el valor de la derecha en el nombre de la izquierda. No es una pregunta: es una orden.' },
    { t: '1000', c: 'num', e: 'Un número. Los decimales se escriben con punto: 1.2, no 1,2.' },
    { t: '\n' },
    { t: 'ley_cu_pct', c: 'var', e: 'Otra variable. El nombre dice qué es (ley de cobre) y en qué unidad está (porcentaje).' },
    { t: ' = ', c: 'op', e: 'Guarda 1.2 en ley_cu_pct.' },
    { t: '1.2', c: 'num', e: 'La ley, en porcentaje: 1.2 significa 1.2 %.' },
    { t: '\n' },
    { t: 'cobre_t', c: 'var', e: 'Aquí se guardará el resultado, en toneladas de cobre.' },
    { t: ' = ', c: 'op', e: 'Calcula lo de la derecha y lo guarda en cobre_t.' },
    { t: 'tonelaje_t', c: 'var', e: 'Python reemplaza el nombre por su valor: 1000.' },
    { t: ' * ', c: 'op', e: 'El asterisco multiplica.' },
    { t: 'ley_cu_pct', c: 'var', e: 'Aquí Python usa 1.2.' },
    { t: ' / ', c: 'op', e: 'La barra divide. Se divide entre 100 porque la ley está en porcentaje.' },
    { t: '100', c: 'num', e: 'Convierte el porcentaje en fracción: 1.2 / 100 = 0.012.' },
    { t: '\n' },
    { t: 'print', c: 'fn', e: 'print muestra un resultado debajo de la celda. Sin print, el cálculo se hace pero no se ve.' },
    { t: '(', c: 'op', e: 'Los paréntesis encierran lo que se va a mostrar. Siempre van en pareja.' },
    { t: 'f"Cobre contenido: {cobre_t:.2f} t"', c: 'str', e: 'Un texto entre comillas. La f inicial permite insertar variables entre llaves; :.2f pide dos decimales.' },
    { t: ')', c: 'op', e: 'Cierra el paréntesis de print.' }
  ],

  glosario: [
    ['Cu', 'El símbolo químico del cobre. Ley de Cu quiere decir ley de cobre, y 12 t de Cu son 12 toneladas de cobre.'],
    ['Celda', 'Un recuadro del cuaderno. Las de código se ejecutan; las de texto explican.'],
    ['Ejecutar', 'Pedir a Python que realice las instrucciones de una celda. En Colab: el triángulo o Mayús + Intro.'],
    ['Salida', 'Lo que aparece debajo de la celda después de ejecutarla.'],
    ['Variable', 'Un nombre que guarda un valor, como tonelaje_t = 1000.'],
    ['Lista', 'Varios valores entre corchetes: [0.20, 0.50, 0.80].'],
    ['Condición', 'Una pregunta que se responde con verdadero o falso, como ley >= corte.'],
    ['Función', 'Un cálculo con nombre que se puede usar varias veces, como clasificar(ley).'],
    ['Error', 'Un aviso en rojo que ayuda a ubicar un problema. Se lee y se corrige un paso cada vez.'],
    ['Prompt', 'La petición que se escribe a un chatbot. Una buena petición tiene contexto, datos, regla, salida y prueba.'],
    ['Chatbot', 'Un asistente de inteligencia artificial que responde en lenguaje natural: ChatGPT, Gemini o Claude.'],
    ['Google Colab', 'Un servicio de Google para ejecutar cuadernos de Python en el navegador, sin instalar nada.'],
    ['Cuaderno', 'Un archivo .ipynb que combina texto, código y resultados.'],
    ['pandas', 'Una herramienta de Python para trabajar con tablas, como las de Excel.'],
    ['DataFrame', 'El nombre que pandas da a una tabla con filas y columnas. Se suele llamar df.'],
    ['matplotlib', 'Una herramienta de Python para dibujar gráficos.'],
    ['Ley', 'La concentración de un metal en el material. Una ley de Cu de 1.2 % significa 1.2 t de cobre por cada 100 t.'],
    ['Cobre contenido', 'El cobre presente en el material: tonelaje × ley / 100. No incluye la recuperación.'],
    ['Ley de corte', 'El valor de ley que se usa como umbral para clasificar. En el taller es una regla didáctica.'],
    ['Media simple', 'La suma de las leyes dividida entre el número de muestras. Cada muestra pesa igual.'],
    ['Media ponderada', 'Σ(ley × tonelaje) / Σ(tonelaje). Cada ley pesa según el tonelaje que representa.'],
    ['Histograma', 'Un gráfico que cuenta cuántos datos caen en cada intervalo.'],
    ['Recuperación', 'El porcentaje del metal contenido que se obtiene en el proceso.'],
    ['Evidencia', 'Lo que guardas para demostrar tu práctica: cuaderno, tabla, gráfico y comprobación.']
  ]
};

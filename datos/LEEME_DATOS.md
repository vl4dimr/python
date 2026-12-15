# Datos del curso
Todos los valores son simulados para enseñanza. No provienen de una mina, un yacimiento o una campaña real.

muestras_geologia.xlsx: hoja Muestras, 12 lotes. La hoja Diccionario explica columnas y unidades. CSV equivalente con coma como separador y punto decimal. En Python se usa punto decimal. En Excel, importa el CSV indicando separador y configuración decimal si fuera necesario.

muestra: código de lote. roca: categoría. ley_cu_pct: porcentaje de Cu, 1.2 equivale a 1.2 %. tonelaje_t: masa seca del lote, en toneladas métricas. Ley y masa están en la misma base.

sondaje.csv: un sondaje simulado de 70 m, en siete tramos de 10 m. desde_m y hasta_m: profundidad donde empieza y donde termina cada tramo, en metros. ley_cu_pct: ley de Cu del tramo, en %. No describe un sondaje real ni permite extrapolar más abajo de 70 m.

muestras_con_errores.csv: desafío deliberado de calidad, no usar como archivo limpio.

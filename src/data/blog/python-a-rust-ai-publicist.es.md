Rust aparece cada vez más en conversaciones sobre rendimiento, consumo de memoria y confiabilidad. Eso puede hacer que la pregunta parezca sencilla: si una parte de Python es lenta, ¿conviene reescribirla en Rust?

En Tooltician decidimos medirlo en AI Publicist antes de responder. No hicimos una migración completa ni elegimos un ejemplo artificial de suma de enteros. Tomamos un cálculo de analítica del Studio, probamos tres implementaciones y las medimos tanto de forma aislada como dentro de la aplicación.

## El proyecto, en breve

AI Publicist es un Studio web para organizar el trabajo editorial y de publicación de varias marcas: contenido y sus versiones por canal, revisión, calendario, aprobaciones, analítica y eventos de comunidad. Su arquitectura es un monolito modular con servicios Python, un ledger SQLite y adaptadores explícitos para proveedores y canales. La base del sistema mantiene en un solo lugar el estado de revisión y publicación; los adaptadores conectan servicios externos.

La evaluación se limitó a una pregunta concreta: ¿qué costo tiene calcular cuántas publicaciones completadas corresponden a cada marca? No medimos inferencia de modelos, llamadas a redes sociales ni latencia de proveedores.

## Primero perfilamos Python

Un perfil exploratorio de la generación de reportes semanales encontró que la función de analítica volvía a recorrer las variantes de cada marca para encontrar las publicaciones correspondientes. En Python 3.13.12, una ejecución con datos sintéticos medianos produjo 3,88 millones de llamadas; alrededor de 1,9 millones correspondían a un generador dentro de ese bucle. El patrón repetía búsquedas que se podían resolver con un índice: primero asociar cada variante a su marca y después recorrer las publicaciones una vez.

Comparamos tres versiones:

1. **Python actual:** el bucle anidado del servicio.
2. **Python con índice:** un diccionario `variant_id → brand_id` y un recorrido de publicaciones.
3. **Rust con PyO3:** la misma estrategia indexada, compilada en Rust y llamada desde Python.

Es una distinción importante: las dos versiones nuevas cambian el algoritmo y la de Rust también cambia el lenguaje. Si una implementación mejorada corre más rápido, no se puede atribuir esa mejora automáticamente a Rust.

## Cómo hicimos la prueba

Ejecutamos los prototipos en un Intel Core i5-12600K, Linux, Python 3.12.3, SQLite 3.45.1, Rust 1.97.0 y PyO3 0.29.0. Usamos conjuntos sintéticos desechables con marcas, variantes, publicaciones y eventos de comunidad. El prototipo Rust se compiló en modo release. Las tres implementaciones produjeron el mismo resultado normalizado en las comparaciones.

Medimos el cálculo aislado, la función de analítica completa y la generación completa de reportes semanales. Los números son medianas de ejecuciones repetidas; los escenarios y cantidades de muestras se indican en cada tabla. Las muestras del flujo completo son pequeñas, por lo que las diferencias de pocos puntos porcentuales no son evidencia de una ventaja estable.

## Resultado 1: el algoritmo ganó la comparación aislada

En el cálculo aislado se generaron 200 publicaciones por escenario. El escenario mediano tuvo 20 marcas y 10.000 variantes; el de estrés, 100 marcas y 100.000 variantes.

<div class="blog-tablewrap">
<table class="blog-table">
<thead><tr>
<th scope="col">Escenario</th>
<th scope="col">Python actual</th>
<th scope="col">Python con índice</th>
<th scope="col">Rust con PyO3</th>
<th scope="col">Muestras</th>
</tr></thead>
<tbody>
<tr><td>Mediano</td><td>52,216 ms</td><td><strong>0,784 ms</strong></td><td>1,387 ms</td><td>40</td></tr>
<tr><td>Estrés</td><td>641,028 ms</td><td><strong>13,269 ms</strong></td><td>25,526 ms</td><td>12</td></tr>
</tbody>
</table>
</div>

El índice en Python fue cerca de 67 veces más rápido que el bucle actual en el caso mediano y 48 veces más rápido en el de estrés. El prototipo Rust, aunque también mejoró mucho frente al código actual, fue 1,8 a 1,9 veces más lento que la versión indexada en Python.

La mejora principal no vino de cambiar de lenguaje. Vino de reemplazar búsquedas repetidas por una tabla de consulta y un solo recorrido. Rust hizo el mismo trabajo algorítmico, pero el cruce de datos entre objetos Python y estructuras Rust tuvo un costo visible en este cálculo aislado.

## Resultado 2: el efecto se redujo al medir el servicio

Al medir `analytics()` completa, las medianas fueron:

<div class="blog-tablewrap">
<table class="blog-table">
<thead><tr>
<th scope="col">Escenario</th>
<th scope="col">Python actual</th>
<th scope="col">Python con índice</th>
<th scope="col">Rust con PyO3</th>
<th scope="col">Muestras por variante</th>
</tr></thead>
<tbody>
<tr><td>Mediano: 20 marcas, 10.000 publicaciones en SQLite y 50.000 eventos (la consulta se limita a 200 publicaciones)</td><td>330,50 ms</td><td><strong>281,95 ms</strong></td><td>284,63 ms</td><td>15</td></tr>
<tr><td>Estrés: 100 marcas, 100.000 publicaciones en SQLite y 500.000 eventos (la consulta se limita a 200 publicaciones)</td><td>3.462,93 ms</td><td><strong>3.135,25 ms</strong></td><td>3.189,44 ms</td><td>5</td></tr>
</tbody>
</table>
</div>

La versión indexada en Python bajó la mediana de la analítica completa un 14,7% en el escenario mediano y un 9,5% en el de estrés. Rust también mejoró frente al código original, pero quedó aproximadamente 1% y 2% más lento que la versión optimizada en Python, respectivamente. El cálculo que cambiamos es solo una parte del recorrido completo; por eso una gran diferencia en la función aislada se convierte en una diferencia pequeña en el servicio.

## Resultado 3: el reporte completo cuenta una historia más cauta

También medimos `generate_weekly_reports()`, que incluye la analítica y otras lecturas y transformaciones del Studio. En el escenario mediano, con 20 marcas, 10.000 publicaciones y 50.000 eventos, las medianas fueron 631,82 ms para Python actual, 585,71 ms para Python indexado y 606,58 ms para Rust (5 muestras por variante). La versión Python indexada fue la más rápida; Rust quedó alrededor de un 4% por detrás. Los rangos de las cinco muestras se superpusieron (Python indexado: 582,21–667,32 ms; Rust: 595,11–683,51 ms), así que esa diferencia tampoco demuestra una ventaja estable.

En la primera exploración del escenario de estrés usamos solo tres muestras por variante; la diferencia observada favoreció a Rust, pero los tiempos variaron bastante. Repetimos la medición con siete muestras nuevas por variante. Las medianas fueron 8.339,64 ms para Python actual, 7.983,89 ms para Python indexado y 7.946,09 ms para Rust. Los rangos observados se superpusieron ampliamente: 8.230,72–8.450,96 ms para Python actual, 7.767,93–8.413,72 ms para Python indexado y 7.805,37–8.045,83 ms para Rust. La diferencia mediana entre Rust y Python indexado fue de apenas 0,5%; con esta variación no hay evidencia de una ventaja práctica estable para ninguno.

## Qué aprendimos sobre Rust y Python

Rust permite escribir código de bajo nivel y ofrece garantías de seguridad de memoria que el compilador comprueba mediante su sistema de propiedad y préstamo. Eso no exige escribir todo el sistema en Rust: un módulo nativo puede convivir con una aplicación Python. La [guía oficial de Rust explica el modelo de propiedad](https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html), y [PyO3 documenta el puente entre Rust y Python](https://pyo3.rs/).

Ese puente también es parte del costo. Hay que diseñar los tipos que cruzan la frontera, empaquetar y compilar el módulo para los entornos de destino, probar compatibilidad entre versiones de Python y mantener herramientas de dos lenguajes. En este prototipo, Rust tuvo que iterar los objetos Python, extraer sus campos, construir sus mapas nativos y devolver un diccionario Python. En esta tarea pequeña, ese trabajo de frontera no se compensó con una ventaja clara en el cálculo nativo. En otra función que trabaje durante más tiempo sobre datos compactos, la relación podría ser distinta.

Python también tenía una ganancia sencilla pendiente: escoger un algoritmo que evitara trabajo repetido. El resultado encaja con una regla práctica: medir antes de migrar y comparar Rust contra el mejor Python razonable, no contra una versión deliberadamente lenta.

## ¿Migraríamos AI Publicist a Rust?

Con estos resultados, **no migraríamos el Studio ni este cálculo a Rust**. La solución con mejor rendimiento medido fue una estructura de datos más adecuada en Python. El prototipo Rust no ofreció una ventaja reproducible en el servicio completo, y agregar una extensión nativa elevaría el costo de empaquetado y mantenimiento.

Sí conservaríamos Rust como opción para un componente acotado si una medición futura muestra un cuello de botella de CPU o memoria que importe para usuarios reales, y si la mejora sobre Python optimizado compensa el costo de integración. La interfaz, los flujos de revisión, el ledger SQLite y los adaptadores de proveedores o canales no se vuelven mejores por estar escritos en otro lenguaje. El lenguaje debe resolver una necesidad observada.



## Datos y reproducción

El archivo de resultados reúne las medianas, rangos y cantidad de muestras de los tres niveles de medición. También dejamos disponible el código sintético del cálculo aislado en Python y Rust para reproducir esa parte. El ensayo completo del Studio depende del código interno de AI Publicist y aquí publicamos sus agregados, no ese código.

- [Resultados completos en JSON](/blog/python-rust-evaluation-2026/results.json)
- [Instrucciones y límites del microbenchmark](/blog/python-rust-evaluation-2026/README.md)
- [Script Python](/blog/python-rust-evaluation-2026/benchmark_kernel.py)
- [Código Rust (`lib.rs`)](/blog/python-rust-evaluation-2026/rust-counts/src/lib.rs)
- [Manifiesto Cargo](/blog/python-rust-evaluation-2026/rust-counts/Cargo.toml)

## Límites de la evaluación

Los datos fueron sintéticos y generados localmente. No medimos consumo de memoria ni energía. No usamos el ledger de producción, publicaciones, credenciales, proveedores de inferencia ni datos privados. Tampoco medimos en el NUC de producción. El prototipo no es una migración lista para desplegar, y estas cifras no predicen automáticamente la latencia de una instalación real. Las muestras pequeñas del reporte semanal, en especial en estrés, requieren interpretarse con cautela.

La conclusión es más modesta y más útil que “Rust es más rápido”: en el caso que medimos, cambiar el algoritmo en Python fue la mejor primera inversión. Si la carga real cambia o aparece otro cuello de botella, repetiremos la medición con datos representativos y el mismo criterio: resultados correctos, mejora apreciable en la aplicación y un costo de mantenimiento que podamos justificar.

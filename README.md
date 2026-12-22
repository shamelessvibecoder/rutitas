# Rutitas

Sitio web estático de rutas de un día desde Sueca por la Comunitat Valenciana. Las rutas están limitadas a un máximo de hora y media en coche desde el centro de Sueca.

Autoría: Shameless Vibecoder.

## Contenido

- `src/index.html`: portada con el listado de trece rutas ordenado por tiempo de viaje desde Sueca, filtros por tipo (incluido Pueblos), sello Pet Friendly, criterios de terrazas, calendario interactivo de ferias y mercados de 2027, una sección de «esmorzar» con los bares visitados y acceso al explorador, consejos antes de salir y fuentes.
- `src/rutas/*.html`: trece rutas (Albufera y El Palmar, Cullera, València, València: Patraix y Sant Isidre, Xàtiva, Anna y el palacio de los Condes de Cervellón, Gandia, Sagunt, Dénia, Simat de la Valldigna, Bocairent, Chulilla y Castellón). Cada una incluye puntos de interés con fotografía, sección «Con tu perro», restaurantes con terraza por 20 € o menos por persona y una sección Bares para «esmorzar» y cremaet con precios orientativos, fuentes y enlaces a Google Maps.
- `src/esmorzar.html`: explorador con cuatro pestañas. «Bares» reúne 24 fichas curadas con filtros de texto, ámbito, terraza, plaza peatonal, parque infantil a menos de 100 m, Pet Friendly y cremaet. «Visitados» reúne las fichas de los locales con visita propia; empieza con Ca Jessi (valoración propia 4,3/5) y El Bravo (Restaurante Bravo, Daimús, con valoración propia 4,9/5 y tres fotos propias). «Rutas» reúne las trece fichas de los bares en ruta agrupadas por ruta, con el texto de los demás bares de cada ruta y enlace a su página. «Premiados» incluye el mapa oficial de Cacau d'Or, 126 fichas y filtros de búsqueda, premio, año, distancia, ruta y provincia. Los enlaces antiguos `#bares-premiados`, `#seleccion-esmorzar` y `#rutas-esmorzar` siguen funcionando.
- `ContextoIA/generar_catalogo_premios.py`: genera el panel de premios a partir de `ContextoIA/premios-datos.json` y escribe `ContextoIA/catalogo-premios-fragmento.html`. El fragmento ya está integrado en `src/esmorzar.html`.
- `src/creditos.html`: autoría y licencia de las imágenes (incluidas las de bocadillos, cremaet, Patraix, Castellón y Anna) y de las paletas de color, además de las fuentes gastronómicas.
- `src/valorar.html` y `src/valorar-sw.js`: formulario local para PC y Android con los dos cuestionarios de valoración, fotos, guardado en el navegador y exportación en ZIP. No está enlazado desde la navegación del sitio y lleva `noindex`.
- `src/styles.css`: estilos responsive con temas claro y oscuro, pestañas del explorador, filtros, sellos Pet Friendly, tarjetas de restaurantes y tarjetas de «esmorzar».
- `src/main.js`: selector de tema, filtros de rutas, filtros de bares curados, filtros de premios, navegación por pestañas con enlaces profundos y calendario de ferias y mercados.
- `src/assets/img/`: fotografías descargadas de Wikimedia Commons y fotografías propias de Ca Jessi y El Bravo.
- `.github/workflows/deploy-pages.yml`: publicación automática en GitHub Pages desde la carpeta `src`.

## Crecimiento del catálogo

El objetivo del sitio es conocer la zona de Sueca y las comarcas vecinas como locales, no cerrar una lista de rutas. El plan es que cada año se publiquen entre 10 y 12 rutas de escapada nuevas y que entren en el catálogo las ferias tradicionales, los mercados agrícolas, los mercados medievales y las fiestas de temporada. Las trece rutas actuales son la primera tanda.

El plan editorial completo, con zonas candidatas, criterios para ferias y lista de comprobación de cada ruta nueva, está en `ContextoIA/plan-editorial.md`.

## Paletas

- Modo claro: [Celadon & Unbleached](https://colorcombinations.org/palettes/seiji-kinari/) de colorcombinations.org.
- Modo oscuro: [Bitter Orange & Navy](https://colorcombinations.org/palettes/daidai-kon/) de colorcombinations.org.

## Desarrollo local

No requiere dependencias ni compilación. Abre `src/index.html` en el navegador o sirve la carpeta con cualquier servidor estático, por ejemplo:

```bash
python3 -m http.server 8000 --directory src
```

## Formulario de valoración

El formulario se publica con el sitio en `https://shamelessvibecoder.github.io/rutitas/valorar.html`. No necesita servidor ni cuenta: los datos y las fotos se guardan en el almacenamiento local del navegador (IndexedDB). El service worker guarda la página en caché para poder abrirla sin cobertura después de la primera visita.

1. Abre la página en el PC o en Android y elige el cuestionario: bar de «esmorzar» o punto de interés.
2. Rellena los datos de la visita, las 15 preguntas (1 a 5), los comentarios y las fotos. Las fotos se reducen a 1280 px y se guardan como JPEG.
3. Pulsa «Guardar» para conservar cada valoración en el dispositivo. Se pueden guardar varias y editarlas después.
4. Al terminar, pulsa «Exportar ZIP». El archivo `rutitas-valoraciones-AAAA-MM-DD.zip` contiene:
   - `valoraciones.json`: datos completos, respuestas, totales, notas medias y pies de foto.
   - `valoraciones.csv`: una fila por valoración con las tuplas, listo para abrir en LibreOffice Calc.
   - `fotos/`: las imágenes reducidas con un nombre estable.

Para cargar las valoraciones en las fichas, hay que llevar el ZIP al ordenador y pasarlo al agente. El formulario no envía datos a ningún servicio externo.

## Publicación en GitHub Pages

1. Sube el proyecto a un repositorio de GitHub con la rama principal llamada `main`.
2. En el repositorio, entra en Settings > Pages y elige Source: GitHub Actions.
3. El flujo `Publicar Rutitas en GitHub Pages` se lanza con cada push a `main` y publica el contenido de `src`.

## Mantenimiento

- Los tiempos de coche son orientativos y se calcularon con OSRM desde Sueca. Si se añade una ruta, conviene comprobar el trayecto en Google Maps y enlazarlo.
- En las fichas de la pestaña Premiados, cada ficha muestra siempre el tiempo y los kilómetros desde el centro de Sueca en una insignia visible. Si el trayecto supera los 90 minutos, se añade la clase `insignia-distancia-larga` para mostrarla en rojo.
- Los horarios de monumentos cambian según la temporada; las páginas enlazan a las fuentes oficiales en lugar de fijar horarios.
- Las imágenes nuevas deben proceder de Wikimedia Commons o de una fuente con licencia libre y añadirse a `src/creditos.html`.
- Las rutas de pueblo llevan varias categorías separadas por espacios en `data-category` (por ejemplo, `patrimonio pueblos`) para que funcionen con el filtro Pueblos.
- Los precios de restaurantes y la admisión de perros son orientativos: proceden de TheFork, guías y reseñas, y deben confirmarse con el local. No se incluyen restaurantes cuyo precio medio o menú supere los 20 € por persona.
- Los precios de «esmorzar» salen de cartas, guías y reseñas enlazadas en cada tarjeta. En el explorador de `src/esmorzar.html` las fichas de bares no llevan fotos de apoyo, salvo las cuatro fotografías propias de Ca Jessi y las tres de El Bravo; las fotos reales del resto de locales se consultan en el enlace a Google Maps. La pestaña «Bares» incluye un local por cada una de las trece rutas y once locales fuera de ruta; cada ficha indica qué servicios están confirmados y cuáles quedan por verificar.
- La pestaña «Premiados» se regenera con `python3 ContextoIA/generar_catalogo_premios.py`. Después hay que copiar el contenido de `ContextoIA/catalogo-premios-fragmento.html` en el panel `id="premiados"` de `src/esmorzar.html`, sin perder el ancla `id="bares-premiados"`. Los años de premio solo se asignan cuando constan en una fuente; el resto queda como «Sin año publicado».
- Las tarjetas de «esmorzar» incluyen la valoración media y el número de reseñas de Google cuando hay una fuente enlazada. Esos datos cambian con el tiempo: conviene revisarlos antes de publicar cambios.
- Los puntos de interés de cada ruta siguen el orden mañana, mediodía y tarde que marca el itinerario. Si se reordena una etapa, hay que actualizar también el número de parada y el texto del itinerario.
- Las distancias a plazas peatonales y parques infantiles se calcularon en línea recta con datos de OpenStreetMap. Si se añade o cambia un bar, conviene revisar esas distancias y el estado actual del local.
- Las 13 fichas de la pestaña «Rutas» y las dos fichas de la pestaña «Visitados» son copias de las fichas de la pestaña «Bares», sin `id` ni atributos `data-*` para evitar identificadores duplicados. Si cambias una ficha en «Bares», actualiza también sus copias en «Rutas» y «Visitados». Para añadir un bar a «Visitados», márcalo en «Bares» con `data-visitado="si"` y la insignia «Visitado», copia la ficha en `#lista-visitados` y actualiza el contador de la pestaña y del resumen.
- Las estadísticas de la portada (`hero-datos`) incluyen 13 rutas, 34 puntos de interés, 24 bares de «esmorzar» y 126 fichas de bares premiados. Si cambia el catálogo de `esmorzar.html`, hay que ajustar esos contadores.
- Las tarjetas de ruta de la portada están ordenadas de menor a mayor tiempo de viaje desde Sueca. Si se añade una ruta, colócala en su lugar según el tiempo.
- El calendario de ferias y mercados de `src/index.html` usa el listado `eventosCalendario` de `src/main.js` y muestra siempre la referencia de hoy, el mes visible y el día seleccionado. Solo se asigna un día a las citas con fecha publicada o fija; las pendientes quedan en su mes como «Por confirmar» con la última edición documentada. Al confirmar una fecha, actualiza el evento y su fuente enlazada.
- La navegación por pestañas usa enlaces con hash (`#bares`, `#visitados`, `#rutas`, `#premiados`) y `history.pushState`. Los enlaces profundos a fichas (`#ficha-...`) abren la pestaña que contiene la ficha antes de desplazarse.
- Texto visible: «esmorzar» va entre comillas angulares y no se usan «almuerzo», «almuerzos» ni «almorzar» fuera de la nota de origen de `src/esmorzar.html`. Las URLs y los títulos originales de Wikimedia Commons se conservan en créditos.

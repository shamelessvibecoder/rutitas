# Rutitas

Sitio web estático de rutas de un día desde Sueca por la Comunitat Valenciana. Las rutas están limitadas a un máximo de hora y media en coche desde el centro de Sueca.

Autoría: Shameless Vibecoder.

## Contenido

- `src/index.html`: portada con el listado de veinte rutas ordenado por tiempo de viaje desde Sueca, filtros por tipo (incluido Pueblos), sello Pet Friendly, criterios de terrazas, calendario interactivo de ferias y mercados de 2027, secciones de «esmorzar», restaurantes y cafeterías con acceso a sus exploradores, consejos antes de salir y fuentes.
- `src/rutas/*.html`: veinte rutas (Sueca, Benicull, Polinyà y Albalat de la Ribera, Sollana y Almussafes, Riola, Fortaleny, Llaurí y Favara, Alzira, Carcaixent, Algemesí, Albufera y El Palmar, Cullera, València, València: Patraix y Sant Isidre, Xàtiva, Anna y el palacio de los Condes de Cervellón, Gandia, Sagunt, Dénia, Simat de la Valldigna, Bocairent, Chulilla y Castellón). Cada una incluye puntos de interés con fotografía, sección «Con tu perro», restaurantes con terraza y precio orientativo (hasta 20 € cuando consta en la fuente) y una sección Bares para «esmorzar» y cremaet con precios orientativos, fuentes y enlaces a Google Maps.
- `src/esmorzar.html`: explorador con cuatro pestañas. «Bares» reúne 28 fichas curadas con filtros de texto, ámbito, terraza, plaza peatonal, parque infantil a menos de 100 m, Pet Friendly y cremaet. «Visitados» reúne las fichas de los locales con visita propia; empieza con Ca Jessi (valoración propia 4,3/5) y El Bravo (Restaurante Bravo, Daimús, con valoración propia 4,9/5 y tres fotos propias). «Rutas» reúne las fichas de los bares en ruta agrupadas por ruta, con el texto de los demás bares de cada ruta y enlace a su página. «Premiados» incluye el mapa oficial de Cacau d'Or, 126 fichas y filtros de búsqueda, premio, año, distancia, ruta y provincia. Los enlaces antiguos `#bares-premiados`, `#seleccion-esmorzar` y `#rutas-esmorzar` siguen funcionando.
- `src/restaurantes.html`: explorador con dos pestañas. «Restaurantes» reúne 31 fichas en ruta y fuera de ruta; «Visitados» reúne las fichas con visita propia, empieza con Hokkaido Sushi (valoración propia 3,9/5) y enlaza a `src/restaurantes/`. Las tarjetas y las fichas detalladas siguen la misma organización que `esmorzar.html`.
- `src/cafeterias.html`: explorador de cafeterías con dos pestañas. «Cafeterías» y «Visitados» arrancan vacíos; las fichas se crean al publicar valoraciones desde el formulario privado. Incluye criterios, filtros de ámbito, plaza peatonal y parque infantil a menos de 100 m, y enlaces a las fichas de `src/cafeterias/`.
- `src/bares/ca-jessi.html` y `src/bares/el-bravo.html`: fichas detalladas de los bares visitados. Las tarjetas de `src/esmorzar.html` muestran dos fotos cuadradas y el enlace «Leer más» lleva a estas páginas, donde todas las fotos se ven en formato 1:1 y se amplían en la misma página al pulsarlas.
- `ContextoIA/generar_catalogo_premios.py`: genera el panel de premios a partir de `ContextoIA/premios-datos.json` y escribe `ContextoIA/catalogo-premios-fragmento.html`. El fragmento ya está integrado en `src/esmorzar.html`.
- `src/creditos.html`: autoría y licencia de las imágenes (incluidas las de bocadillos, cremaet, Patraix, Castellón y Anna) y de las paletas de color, además de las fuentes gastronómicas.
- `src/styles.css`: estilos responsive con temas claro y oscuro, pestañas del explorador, filtros, sellos Pet Friendly, tarjetas de restaurantes y tarjetas de «esmorzar».
- `src/main.js`: selector de tema, filtros de rutas, filtros de bares, restaurantes y cafeterías, filtros de premios, navegación por pestañas con enlaces profundos y calendario de ferias y mercados.
- `src/assets/img/`: fotografías descargadas de Wikimedia Commons y fotografías propias de Ca Jessi y El Bravo.
- `.github/workflows/deploy-pages.yml`: publicación automática en GitHub Pages desde la carpeta `src`.

## Crecimiento del catálogo

El objetivo del sitio es conocer la zona de Sueca y las comarcas vecinas como locales, no cerrar una lista de rutas. El plan es que cada año se publiquen entre 10 y 12 rutas de escapada nuevas y que entren en el catálogo las ferias tradicionales, los mercados agrícolas, los mercados medievales y las fiestas de temporada. Las veinte rutas actuales son la primera tanda.

El plan editorial completo, con zonas candidatas, criterios para ferias y lista de comprobación de cada ruta nueva, está en `ContextoIA/plan-editorial.md`.

## Paletas

- Modo claro: [Celadon & Unbleached](https://colorcombinations.org/palettes/seiji-kinari/) de colorcombinations.org.
- Modo oscuro: [Bitter Orange & Navy](https://colorcombinations.org/palettes/daidai-kon/) de colorcombinations.org.

## Desarrollo local

No requiere dependencias ni compilación. Abre `src/index.html` en el navegador o sirve la carpeta con cualquier servidor estático, por ejemplo:

```bash
python3 -m http.server 8000 --directory src
```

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
- Los precios de «esmorzar» salen de cartas, guías y reseñas enlazadas en cada tarjeta. En el explorador de `src/esmorzar.html` las fichas de bares no llevan fotos de apoyo, salvo las cuatro fotografías propias de Ca Jessi y las tres de El Bravo; las fotos reales del resto de locales se consultan en el enlace a Google Maps. Las tarjetas con ficha detallada muestran dos fotos cuadradas y ocultan los datos largos; el enlace «Leer más» abre su archivo en `src/bares/`, con todas las fotos en 1:1 y un visor a tamaño completo. La pestaña «Bares» incluye 20 locales en ruta (con Bar España repetido en Albufera y Sueca y dos bares en la ruta de Benicull, Polinyà y Albalat) y 8 fuera de ruta; cada ficha indica qué servicios están confirmados y cuáles quedan por verificar.
- El formulario de valoración ya no se publica en Rutitas: los visitantes podrían alterar sus respuestas. Vive en el repositorio privado `rutitas-valorar`, con Cloudflare Access delante, y su exportación ZIP se sube a la carpeta `valoraciones/` de ese repositorio.
- La pestaña «Premiados» se regenera con `python3 ContextoIA/generar_catalogo_premios.py`. Después hay que copiar el contenido de `ContextoIA/catalogo-premios-fragmento.html` en el panel `id="premiados"` de `src/esmorzar.html`, sin perder el ancla `id="bares-premiados"`. Los años de premio solo se asignan cuando constan en una fuente; el resto queda como «Sin año publicado».
- Las tarjetas de «esmorzar» incluyen la valoración media y el número de reseñas de Google cuando hay una fuente enlazada. Esos datos cambian con el tiempo: conviene revisarlos antes de publicar cambios.
- Los puntos de interés de cada ruta siguen el orden mañana, mediodía y tarde que marca el itinerario. Si se reordena una etapa, hay que actualizar también el número de parada y el texto del itinerario.
- Las distancias a plazas peatonales y parques infantiles se calcularon en línea recta con datos de OpenStreetMap. Si se añade o cambia un bar, conviene revisar esas distancias y el estado actual del local.
- Las 21 fichas de la pestaña «Rutas» y las dos fichas de la pestaña «Visitados» son copias de las fichas de la pestaña «Bares», sin `id` ni atributos `data-*` para evitar identificadores duplicados. Si cambias una ficha en «Bares», actualiza también sus copias en «Rutas» y «Visitados». Para añadir un bar a «Visitados», márcalo en «Bares» con `data-visitado="si"` y la insignia «Visitado», copia la ficha en `#lista-visitados` y actualiza el contador de la pestaña y del resumen.
- Las estadísticas de la portada (`hero-datos`) incluyen 20 rutas, 58 puntos de interés, 28 bares de «esmorzar» y 126 fichas de bares premiados. Si cambia el catálogo de `esmorzar.html`, hay que ajustar esos contadores. Las cafeterías se publican en `src/cafeterias.html` y sus fichas en `src/cafeterias/`; el formulario privado actualiza sus contadores y el catálogo al procesar una valoración.
- Las tarjetas de ruta de la portada están ordenadas de menor a mayor tiempo de viaje desde Sueca. Si se añade una ruta, colócala en su lugar según el tiempo.
- El calendario de ferias y mercados de `src/index.html` usa el listado `eventosCalendario` de `src/main.js` y muestra siempre la referencia de hoy, el mes visible y el día seleccionado. Solo se asigna un día a las citas con fecha publicada o fija; las pendientes quedan en su mes como «Por confirmar» con la última edición documentada. Al confirmar una fecha, actualiza el evento y su fuente enlazada.
- La navegación por pestañas usa enlaces con hash (`#bares`, `#visitados`, `#rutas`, `#premiados`) y `history.pushState`. Los enlaces profundos a fichas (`#ficha-...`) abren la pestaña que contiene la ficha antes de desplazarse.
- Texto visible: «esmorzar» va entre comillas angulares y no se usan «almuerzo», «almuerzos» ni «almorzar» fuera de la nota de origen de `src/esmorzar.html`. Las URLs y los títulos originales de Wikimedia Commons se conservan en créditos.

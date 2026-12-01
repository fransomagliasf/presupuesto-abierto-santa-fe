# Presupuesto Abierto Santa Fe

Sitio estático para explorar la ejecución presupuestaria municipal. Actualmente
incluye los informes mensuales de gastos por objeto y fuente de financiamiento,
recursos por rubro y Fondos Especiales de enero a noviembre de 2026.

La interfaz usa JavaScript y CSS nativos. Las visualizaciones se renderizan con
**Chart.js 4.4.7**, cargado desde jsDelivr con una versión fijada en
`index.html`.

## Ejecutarlo en una computadora

Desde la raíz del proyecto:

```sh
python3 -m http.server 8000
```

Luego abrir `http://localhost:8000`. El servidor local es necesario porque el
sitio carga los CSV con `fetch`.

## Incorporar un nuevo mes

1. Conservar el PDF original recibido.
2. Generar el CSV con el extractor correspondiente de `scripts/`.
3. Agregar el nuevo nombre de archivo a `DATA_FILES` en `app.js`.
4. Verificar que las filas no tengan `revision_requerida=si`.
5. Publicar los cambios en la rama principal. GitHub Pages se actualiza solo.

El formato y las reglas de validación están explicados en
[`data/README.md`](data/README.md).

## Fuentes documentales

Los PDF originales disponibles se conservan en [`recursos/fuentes`](recursos/fuentes)
y están inventariados en [`recursos/README.md`](recursos/README.md). GitHub Pages
publica únicamente la aplicación y los datos procesados: los PDF quedan en el
repositorio para poder auditarlos y volver a ejecutar los extractores sin
recargarlos en una conversación futura.

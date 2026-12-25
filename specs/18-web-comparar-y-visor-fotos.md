# Spec 18 — Web: comparar dos fechas y visor de fotos

- **Estado:** Approved
- **Dependencias:** Spec 17. El backend no cambia.
- **Fecha:** 2026-12-23

**Objetivo:** Ver juntos el mismo documento (o las fotos) de dos fechas distintas, y
abrir las fotos dentro de la página en lugar de en otra pestaña.

---

## Alcance

### Incluye

- Página `/comparar`: dos PDF del mismo tipo, o dos fotos, lado a lado.
- Visor de fotos a pantalla completa, en celular y computador, con zoom.
- Accesos desde el historial y desde el detalle de un registro.

### No incluye

- Leer los datos del InBody ni calcular diferencias entre meses.
- Ver los PDF dentro de la página en el celular: se siguen abriendo en otra pestaña.
- Comparar más de dos fechas.

## Comparar

| Parámetro | Valor                                     | Si falta o no es válido                          |
| --------- | ----------------------------------------- | ------------------------------------------------ |
| `tipo`    | `diet`, `inbody`, `routine` o `photos`    | El primero que tengan al menos dos registros     |
| `a`       | `id` del registro de la izquierda         | El inmediatamente anterior al de la derecha      |
| `b`       | `id` del registro de la derecha           | El más reciente                                  |

- Solo se ofrecen los registros que tienen el tipo elegido, y nunca el mismo en los
  dos lados.
- Si solo llega `b` y es el más antiguo, a la izquierda va el más reciente.
- Con menos de dos registros del tipo se explica qué falta, y se puede cambiar de tipo.

## Visor de fotos

- Anterior, Siguiente, Cerrar y un contador. Teclado: ← → y Esc.
- En pantallas táctiles se cambia de foto deslizando un dedo, salvo si hay zoom.
- Tocar la foto la amplía o la ajusta. Tocar fuera cierra el visor.

## Decisiones

- **Sí:** la comparación vive en la URL, para que recargar y volver atrás funcionen.
- **Sí:** los PDF se comparan solo en computador. **No:** pdf.js, que haría falta para
  mostrarlos en el celular; allí cada lado ofrece "Abrir en otra pestaña".
- **Sí:** las fotos se comparan también en el celular, en dos columnas.
- **Sí:** visor propio sobre `<dialog>`. **No:** una librería, porque son pocas
  interacciones.
- **Sí:** "Primera fecha" y "Segunda fecha". **No:** "Antes" y "Después", porque se
  puede elegir cualquier orden.

## Límites conocidos

- Los dos PDF se desplazan por separado: el visor del navegador no permite
  sincronizarlos.
- En iPhone, el gesto de volver atrás sale del registro en vez de cerrar solo el visor.

# Spec 20 — Web: listas de porciones fijas en la portada

- **Estado:** Implemented
- **Dependencias:** Spec 19. El backend no cambia.
- **Fecha:** 2026-12-29

**Objetivo:** Abrir las listas de porciones con un solo toque desde la portada, igual que
la última dieta.

---

## Comportamiento

- Tarjeta "Listas de porciones" junto a "Ver mi dieta": al lado en computador, debajo en
  celular. Al tocarla se abre el PDF en otra pestaña.
- Aparece siempre: también sin registros, mientras cargan o si fallan.

## Decisiones

- **Sí:** el PDF va dentro de la web (`web/public/listas-de-porciones.pdf`), porque no
  cambia. Para actualizarlo se reemplaza el archivo y se despliega.
- **No:** subir el PDF a git, porque es material de un tercero y el repositorio es público.
  Se copia a mano al VPS, en esa misma ruta, antes de construir la imagen. Si falta, la
  tarjeta abre la propia web en vez del PDF.
- **No:** guardarlo en el backend o permitir subirlo desde la web; no hace falta para un
  archivo fijo.
- **A tener en cuenta:** al ser un archivo estático, se abre sin iniciar sesión si se
  conoce la dirección.

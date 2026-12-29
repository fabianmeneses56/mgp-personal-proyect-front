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

- **Sí:** el PDF está en el bucket de R2 y la web tiene su dirección fija
  (`PORTIONS_PDF_URL` en `TrackingListScreen.tsx`), porque no cambia. La dirección del
  bucket sale de `VITE_BUCKET_URL`: en el VPS, de `web/.env`. Para actualizarlo se
  reemplaza el archivo en R2 con el mismo nombre, sin desplegar.
- **No:** subir el PDF a git, porque es material de un tercero y el repositorio es público.
- **No:** gestionarlo desde el backend o permitir subirlo desde la web; no hace falta para
  un archivo fijo.
- **A tener en cuenta:** la dirección es pública: se abre sin iniciar sesión.

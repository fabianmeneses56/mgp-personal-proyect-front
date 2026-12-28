# Spec 19 — Web: acceso rápido a la última dieta

- **Estado:** Approved
- **Dependencias:** Spec 17. El backend no cambia.
- **Fecha:** 2026-12-28

**Objetivo:** Abrir la dieta más reciente con un solo toque desde la portada, sin pasar
por el InBody ni por el registro. Pensado para el celular y con afán.

---

## Comportamiento

- Tarjeta "Ver mi dieta" con la fecha del registro, debajo del título y antes que
  cualquier otro botón de la portada.
- Al tocarla se abre el PDF en otra pestaña.
- Usa el registro más reciente que tenga dieta, aunque haya otros más nuevos sin ella.
- Si ningún registro tiene dieta, la tarjeta no aparece.
- En computador ocupa todo el ancho y los botones siguen al lado del título.

## Decisiones

- **Sí:** abrir el PDF directamente. **No:** llevar al registro, porque agrega un toque.
- **No:** mostrar el PDF dentro de la portada, porque los celulares no lo muestran bien.

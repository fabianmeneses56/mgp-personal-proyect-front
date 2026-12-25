# Spec 17 — Versión web: seguimiento mensual

- **Estado:** Approved
- **Dependencias:**
  - Backend: `POST /api/auth/login` y `GET /api/auth/check-status` (ya existen).
  - Backend: endpoints de seguimiento (`/api/tracking-records`, ver "Contrato").
- **Fecha:** 2026-12-22

**Objetivo:** Crear una web en React donde el usuario entra con la misma cuenta de
la app y guarda, por fecha, los PDF de su dieta, su test InBody y su rutina, junto
con comentarios.

---

## Alcance

### Incluye

- Proyecto Vite + React + TypeScript en `web/`, con sus propias dependencias y su
  job de CI.
- Login, sesión persistente y cierre de sesión.
- Historial del más reciente al más antiguo. Puede haber varios registros en un mes.
- Crear, editar y eliminar registros. Solo la fecha es obligatoria.
- Ver los PDF dentro de la página, o en otra pestaña desde el celular.
- Fotos del cuerpo: agregar varias, quitarlas y verlas en el detalle.
- InBody en la portada: un cuerpo de músculo y otro de grasa con los valores de cada
  zona, y la gráfica del historial de composición corporal.
- Los colores y la tipografía de la app, en claro y oscuro según el sistema.
- `constants/palette.ts`: la paleta se separa de `constants/theme.ts` para que la
  web pueda compararse con ella sin cargar `react-native`.

### No incluye

- Roles, registro de cuentas nuevas y recuperación de contraseña.
- Leer los datos del InBody a partir del PDF: el usuario los escribe a mano.
- Mostrar el seguimiento en la app móvil.
- Publicar la web en un hosting.

## Modelo de datos

```ts
type TrackingFileKind = "diet" | "inbody" | "routine";

interface TrackingFile {
  url: string;
  fileName?: string;
}

interface TrackingPhoto {
  id: string;
  url: string;
}

interface TrackingRecord {
  id: string;
  date: string; // "YYYY-MM-DD"
  comments: string;
  files: Record<TrackingFileKind, TrackingFile | null>;
  photos: TrackingPhoto[]; // en el orden guardado
  inbodyValues: InbodyValues | null;
}

// Valores copiados de la hoja del InBody. null = dato sin escribir
interface InbodyValues {
  weight: number | null; // kg
  muscleMass: number | null; // kg
  bodyFatPercentage: number | null;
  lean: InbodySegments;
  fat: InbodySegments;
}

type InbodySegments = Record<
  "leftArm" | "rightArm" | "leftLeg" | "rightLeg" | "trunk",
  {
    kg: number | null;
    percent: number | null;
    level: "low" | "normal" | "high" | null;
  }
>;

interface TrackingRecordInput {
  date: string;
  comments: string;
  // ausente = sin cambios · null = quitar · File = subir o reemplazar
  files: Partial<Record<TrackingFileKind, File | null>>;
  newPhotos: File[];
  removedPhotoIds: string[]; // solo al editar
  inbodyValues?: InbodyValues | null; // ausente = sin cambios · null = quitar
}
```

Es la forma que usa la web. El backend envía `comments: null` cuando no hay
comentario; la conversión está en `web/src/core/tracking/tracking-record.mapper.ts`.

## Rutas

| Ruta                    | Pantalla                                         |
| ----------------------- | ------------------------------------------------ |
| `/login`                | Ingreso. Después vuelve a la página solicitada   |
| `/`                     | Último InBody, su gráfica e historial            |
| `/registros/nuevo`      | Crear                                            |
| `/registros/:id`        | Detalle, visor de PDF y eliminar                 |
| `/registros/:id/editar` | Editar                                           |

## Decisiones

- **Sí:** Vite + React en `web/`. **No:** Expo Web, porque mezcla las dos
  navegaciones y `expo-secure-store` no funciona en web. **No:** Next.js, porque
  el renderizado en servidor no aporta en una app privada.
- **Sí:** cada usuario ve solo lo suyo. **No:** roles de entrenador y cliente.
- **Sí:** un 400 al pedir un registro se trata como "no existe", porque significa que
  el `:id` de la URL no es un UUID.
- **Sí:** un 404 al eliminar cuenta como éxito: el registro ya no está.
- **Sí:** la fecha es un texto `YYYY-MM-DD`. Como `Date` en UTC mostraría el día
  anterior en América.
- **Sí:** token en `localStorage`, para que la sesión sobreviva a una recarga.
- **Sí:** si `check-status` falla por red se conserva el token y se ofrece
  "Reintentar". La app móvil, en cambio, cierra la sesión.
- **Sí:** visor nativo del navegador en un `iframe`. **No:** pdf.js, porque añade
  peso para algo que el navegador ya hace.
- **Sí:** máximo 5 MB por PDF, el mismo límite del backend. La web lo valida antes de
  enviar.
- **Sí:** la web reduce cada foto a 2000 px y la convierte a JPEG antes de subirla. Así
  no llega al límite de 5 MB y pierde la ubicación GPS, que el backend no elimina.
- **Sí:** las fotos se procesan una por una, para no agotar la memoria de un celular. Si
  una no se puede leer, las demás se agregan igual.
- **Sí:** los valores del InBody se escriben a mano. El PDF es una foto de la hoja, sin
  texto. **No:** leerla con IA, porque enviaría datos de salud a un tercero, ni con OCR,
  porque falla con fotos torcidas o con sombras.
- **Sí:** cada zona del cuerpo tiene un solo color, aunque se dibujen sus músculos: el
  InBody mide 5 zonas, no músculos. El color es la evaluación que trae la hoja; la web no
  la calcula.
- **Sí:** la gráfica usa la fecha del registro y muestra todos los que tienen valores.

## Riesgos

| Riesgo                                                             | Mitigación                                                                 |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| El backend no permite el dominio de la web (CORS)                  | Hay que configurarlo antes de publicar. En desarrollo lo evita el proxy    |
| El servidor de archivos impide mostrar el PDF dentro de la página  | Siempre está el enlace "Abrir en otra pestaña"                             |
| La paleta de la app cambia y la web no                             | `tokens.test.ts` compara las dos y falla                                   |

## Contrato

Todos los endpoints llevan `Authorization: Bearer <token>` y solo ven los registros
del usuario autenticado.

| Método   | Ruta                        | Respuesta                                 |
| -------- | --------------------------- | ----------------------------------------- |
| `GET`    | `/api/tracking-records`     | `200`, lista por fecha descendente        |
| `GET`    | `/api/tracking-records/:id` | `200`, el registro                        |
| `POST`   | `/api/tracking-records`     | `201`, el registro creado                 |
| `PATCH`  | `/api/tracking-records/:id` | `200`, el registro actualizado            |
| `DELETE` | `/api/tracking-records/:id` | `204`; elimina también sus archivos       |

`POST` y `PATCH` reciben `multipart/form-data`:

| Campo                       | `POST`            | `PATCH`                                |
| --------------------------- | ----------------- | -------------------------------------- |
| `date` (`YYYY-MM-DD`)       | Obligatorio       | Opcional                               |
| `comments`                  | Opcional          | Opcional; vacío lo borra               |
| `diet`, `inbody`, `routine` | Opcionales        | Opcionales; reemplazan al anterior     |
| `removeFiles`               | No se acepta (400)| Opcional; p. ej. `diet,routine`        |
| `inbodyValues` (JSON)       | Opcional          | Opcional; vacío los borra              |
| `photos` (una vez por foto) | Opcional          | Opcional; se añaden al final           |
| `removePhotos`              | No se acepta (400)| Opcional; `id1,id2`                    |

- Errores: `400` datos o `:id` inválidos, `401` sesión, `404` no existe o es de otro
  usuario, `413` archivo de más de 5 MB, `429` más de 100 peticiones por minuto.
- Fotos: JPEG, PNG o WebP, máximo 10 por petición. Si no, `400`.
- Las URL de los PDF no caducan.

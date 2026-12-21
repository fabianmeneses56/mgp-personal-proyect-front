# Spec 16 — Sección de estiramiento y movilidad

- **Estado:** Approved
- **Dependencias:**
  - Backend: `POST`, `GET` y `DELETE /api/mobility-exercises/files` y
    `GET /api/mobility-exercises/files/:id` (ya desplegados).
  - Spec `15-estados-error-vacio-centralizados.md` — se usan `ErrorState` y
    `EmptyState`.
- **Fecha:** 2026-12-21

**Objetivo:** Añadir una sección general (no ligada a ninguna categoría) donde el
usuario sube PDFs y fotos de rutinas de estiramiento y movilidad, los ve y los
borra.

---

## Contrato del backend

Todas las rutas requieren `Authorization: Bearer <token>`. El interceptor de
`mgpApi` ya lo agrega, y también maneja el 401.

| Método | Ruta                                | Notas                                                                                                                                  |
| ------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/mobility-exercises/files`         | multipart con **solo** el campo `file`. Acepta `application/pdf`, `image/jpeg`, `image/png` e `image/webp`. Máximo 5 MiB. Responde 201 `{ id, url, mimeType }` |
| DELETE | `/mobility-exercises/files/:id`     | Responde 204 sin body. Devuelve 404 si el archivo no existe o es de otro usuario                                                        |
| GET    | `/mobility-exercises/files`         | Responde `[{ id, url, mimeType, sizeBytes, createdAt }]`. `createdAt` es ISO 8601                                                       |
| GET    | `/mobility-exercises/files/:id`     | Un solo archivo, con la misma forma. La app no lo usa: la lista ya trae la `url` para abrirlo                                            |

El backend valida que el `type` coincida con el contenido real: una foto HEIC
enviada como `image/jpeg` recibe un 400. La URL que devuelve es pública.

`sizeBytes` y `createdAt` son opcionales en `MobilityFile`, porque el POST no los
devuelve. El archivo recién subido se agrega al caché sin ellos y los recibe
cuando la lista se vuelve a pedir.

## Alcance

**Core** (`core/mobility/`)

- `interfaces/mobility-file.interface.ts`: `MobilityFile`, `PickedMobilityFile` e
  `isImageFile()`.
- `actions/get-mobility-files.action.ts`, `upload-mobility-file.action.ts` y
  `delete-mobility-file.action.ts`.
  - En la subida, el 400 y el 413 se traducen a mensajes en español: "Formato no
    soportado. Usa PDF, JPG, PNG o WebP." y "El archivo supera 5 MB.". El resto
    de los errores pasa por `throwApiError`.
  - El DELETE trata el 404 como éxito, porque el archivo ya no existe y basta con
    quitarlo de la lista.

**Helpers**

- `helpers/files/picked-file.ts`: validación compartida con el picker de imagen
  de ejercicios.
  - Rechaza archivos de más de 5 MB.
  - Solo acepta los tipos de imagen permitidos.
  - Convierte HEIC/HEIF a JPEG, también en el nombre del archivo.
  - `usePickExerciseImage` se refactorizó para usarlo, sin cambiar su
    comportamiento.

**Presentation** (`presentation/mobility/`)

- `useMobilityFiles`: `useQuery` sobre `["mobility-files"]`.
- `useUploadMobilityFile`: `useMutation` con `mutationKey`
  `["upload-mobility-file"]`.
  - En `onSuccess` agrega el archivo al caché con `setQueryData` y además
    invalida la lista.
- `useDeleteMobilityFile`: quita el archivo del caché e invalida la lista.
- `usePickMobilityFile`: expone `pickImage()` y `pickPdf()`.
  - `pickImage()` usa `expo-image-picker` con `quality: 0.8` y sin
    `allowsEditing`, para no recortar la foto.
  - Sin `allowsEditing`, iOS usa PHPicker, que por defecto entrega las fotos
    HEIC tal cual (con HEIC adentro aunque se etiqueten como JPEG) y el
    backend responde 400. Por eso se pasa
    `preferredAssetRepresentationMode: Compatible`, que las convierte a JPEG.
  - `pickPdf()` usa `expo-document-picker`.
- Componentes:
  - `MobilityHomeCard`: la tarjeta del home.
  - `MobilityFileItem`: una celda de la cuadrícula. Muestra la miniatura si es
    imagen y una tarjeta "PDF" si es PDF.
  - `MobilityUploadHeaderButton`: el "+" de la cabecera. Ofrece Foto o PDF y
    muestra un spinner mientras sube.

**App**

- `app/(mgp-app)/mobility.tsx`, con el título "Movilidad".
  - Es una cuadrícula de 2 columnas con pull-to-refresh.
  - Usa los estados centralizados de carga, vacío y error, y muestra un aviso de
    "Subiendo…".
  - Al tocar una foto se abre en un `Modal` a pantalla completa. Al tocar un PDF
    se abre con `WebBrowser.openBrowserAsync`.
  - Una pulsación larga borra el archivo, tras una confirmación destructiva.
- `app/(mgp-app)/(home)/index.tsx`: `MobilityHomeCard` va entre la tarjeta de
  bienvenida y "Explora categorías".
- `app/(mgp-app)/_layout.tsx`: se agrega `Stack.Screen name="mobility"`.

**Dependencia nueva:** `expo-document-picker`. Es un módulo nativo, así que
requiere recompilar el dev client y una versión nueva para TestFlight.

### No incluye

- **Nombre o título de cada archivo.** El backend no los guarda. El `GET` ya
  trae `createdAt` y `sizeBytes`, pero la celda todavía no los muestra.
- **Visor de PDF dentro de la app.** Se usa el navegador integrado, que ya trae
  zoom, compartir y guardar.
- **Subir varios archivos a la vez, tomar fotos con la cámara o reordenar.**
- **Flow E2E de Maestro.** Los pickers del sistema son difíciles de automatizar.

## Tests

- `core/mobility/actions/__tests__/`:
  - El `FormData` lleva solo el campo `file`.
  - El 400 y el 413 se traducen a sus mensajes.
  - El 404 del DELETE cuenta como éxito.
  - El GET devuelve la lista.
- `presentation/mobility/hooks/__tests__/useUploadMobilityFile.test.tsx`: el
  archivo subido se agrega al caché, y si la subida falla se muestra una alerta.
- `helpers/files/__tests__/picked-file.test.ts`: límite de tamaño, tipos
  permitidos y conversión de HEIC a JPEG.

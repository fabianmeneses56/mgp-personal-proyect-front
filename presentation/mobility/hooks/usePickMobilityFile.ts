import type * as DocumentPickerModule from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";

import { PickedMobilityFile } from "@/core/mobility/interfaces/mobility-file.interface";
import { showAlert } from "@/helpers/alerts/alert.service";
import { isTooLarge, normalizePickedImage } from "@/helpers/files/picked-file";

const PDF_MIME_TYPE = "application/pdf";

// Loaded lazily: `expo-document-picker` throws at import time when the
// installed binary was built without its native module (e.g. a dev client
// older than this feature). A top-level import would take down every screen
// that imports the layout; this way only "Subir PDF" is affected.
const loadDocumentPicker = (): typeof DocumentPickerModule | null => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- must stay lazy, see above
    return require("expo-document-picker");
  } catch {
    return null;
  }
};

const alertTooLarge = () =>
  showAlert("Archivo demasiado grande", "El archivo debe pesar 5 MB o menos.");

export const usePickMobilityFile = () => {
  const pickImage = async (): Promise<PickedMobilityFile | null> => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert(
        "Permiso requerido",
        "Debes habilitar el acceso a tus fotos desde la configuración del dispositivo para seleccionar una imagen.",
      );
      return null;
    }

    // No `allowsEditing`: a routine photo should not be cropped. That makes
    // iOS use PHPicker, which by default hands HEIC photos over as raw HEIC
    // bytes (`quality` does not transcode them) and the backend rejects them.
    // "compatible" makes the system transcode them to JPEG.
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      preferredAssetRepresentationMode:
        ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
    });

    if (result.canceled) return null;

    const asset = result.assets[0];
    const image = normalizePickedImage({
      uri: asset.uri,
      mimeType: asset.mimeType,
      fileName: asset.fileName,
      fallbackBaseName: "mobility-image",
    });

    if (!image) {
      showAlert(
        "Formato no soportado",
        "Selecciona una imagen en formato JPEG, PNG o WebP.",
      );
      return null;
    }

    if (isTooLarge(asset.fileSize)) {
      alertTooLarge();
      return null;
    }

    return { uri: asset.uri, ...image };
  };

  const pickPdf = async (): Promise<PickedMobilityFile | null> => {
    const DocumentPicker = loadDocumentPicker();
    if (!DocumentPicker) {
      showAlert(
        "No disponible",
        "Esta versión de la app no permite subir PDF. Actualízala para usar esta opción.",
      );
      return null;
    }

    const result = await DocumentPicker.getDocumentAsync({
      type: PDF_MIME_TYPE,
      copyToCacheDirectory: true,
    });

    if (result.canceled) return null;

    const asset = result.assets[0];

    if (asset.mimeType && asset.mimeType !== PDF_MIME_TYPE) {
      showAlert("Formato no soportado", "Selecciona un archivo PDF.");
      return null;
    }

    if (isTooLarge(asset.size)) {
      alertTooLarge();
      return null;
    }

    return {
      uri: asset.uri,
      mimeType: PDF_MIME_TYPE,
      fileName: asset.name || "mobility-file.pdf",
    };
  };

  return { pickImage, pickPdf };
};

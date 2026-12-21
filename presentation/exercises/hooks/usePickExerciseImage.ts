import { PickedExerciseImage } from "@/core/exercises/interfaces/picked-exercise-image.interface";
import { showAlert } from "@/helpers/alerts/alert.service";
import { isTooLarge, normalizePickedImage } from "@/helpers/files/picked-file";
import * as ImagePicker from "expo-image-picker";

export const usePickExerciseImage = () => {
  const pickImage = async (): Promise<PickedExerciseImage | null> => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert(
        "Permiso requerido",
        "Debes habilitar el acceso a tus fotos desde la configuración del dispositivo para seleccionar una imagen.",
      );
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: true,
    });

    if (result.canceled) return null;

    const asset = result.assets[0];
    const image = normalizePickedImage({
      uri: asset.uri,
      mimeType: asset.mimeType,
      fileName: asset.fileName,
      fallbackBaseName: "exercise-image",
    });

    if (!image) {
      showAlert(
        "Formato no soportado",
        "Selecciona una imagen en formato JPEG, PNG o WEBP.",
      );
      return null;
    }

    if (isTooLarge(asset.fileSize)) {
      showAlert("Imagen demasiado grande", "La imagen debe pesar 5MB o menos.");
      return null;
    }

    return { uri: asset.uri, ...image };
  };

  return { pickImage };
};

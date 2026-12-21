import { ActivityIndicator } from "react-native";

import { showOptions } from "@/helpers/alerts/alert.service";
import AddNewButton from "@/presentation/common/components/AddNewButton";
import { useThemeColors } from "@/presentation/theme/hooks/use-theme-colors";
import { usePickMobilityFile } from "../hooks/usePickMobilityFile";
import { useUploadMobilityFile } from "../hooks/useUploadMobilityFile";

const MobilityUploadHeaderButton = () => {
  const colors = useThemeColors();
  const { pickImage, pickPdf } = usePickMobilityFile();
  const { upload, isUploading } = useUploadMobilityFile();

  if (isUploading) {
    return <ActivityIndicator color={colors.primary} />;
  }

  const pickAndUpload = async (pick: typeof pickImage) => {
    const file = await pick();
    if (file) upload(file);
  };

  return (
    <AddNewButton
      testID="mobility-upload-button"
      onPressAction={() =>
        showOptions("Subir archivo", "¿Qué quieres subir?", [
          { text: "Foto", onPress: () => pickAndUpload(pickImage) },
          { text: "PDF", onPress: () => pickAndUpload(pickPdf) },
          { text: "Cancelar", style: "cancel" },
        ])
      }
    />
  );
};

export default MobilityUploadHeaderButton;

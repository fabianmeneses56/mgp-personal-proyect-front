import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  isImageFile,
  MobilityFile,
} from "@/core/mobility/interfaces/mobility-file.interface";
import { Fonts } from "@/presentation/theme/fonts";
import { useThemeColors } from "@/presentation/theme/hooks/use-theme-colors";

interface props {
  file: MobilityFile;
  size: number;
  onPress: (file: MobilityFile) => void;
  onLongPress: (file: MobilityFile) => void;
}

const MobilityFileItem = ({ file, size, onPress, onLongPress }: props) => {
  const colors = useThemeColors();
  const isImage = isImageFile(file);

  return (
    <Pressable
      testID={`mobility-file-${file.id}`}
      accessibilityRole="button"
      accessibilityLabel={isImage ? "Abrir foto" : "Abrir PDF"}
      accessibilityHint="Mantén presionado para eliminar"
      onPress={() => onPress(file)}
      onLongPress={() => onLongPress(file)}
      style={({ pressed }) => [
        styles.cell,
        {
          width: size,
          height: size,
          backgroundColor: colors.surface,
          borderColor: colors.surfaceBorder,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      {isImage ? (
        <Image
          source={{ uri: file.url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View style={styles.pdf}>
          <Ionicons
            name="document-text-outline"
            size={40}
            color={colors.primary}
          />
          <View
            style={[styles.pdfBadge, { backgroundColor: colors.primarySoft }]}
          >
            <Text style={[styles.pdfBadgeText, { color: colors.primary }]}>
              PDF
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
};

export default MobilityFileItem;

const styles = StyleSheet.create({
  cell: {
    borderWidth: 1,
    borderRadius: 20,
    overflow: "hidden",
  },
  pdf: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  pdfBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pdfBadgeText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
});

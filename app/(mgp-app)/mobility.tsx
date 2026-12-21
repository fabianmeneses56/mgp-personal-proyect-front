import { Ionicons } from "@expo/vector-icons";
import { useIsMutating } from "@tanstack/react-query";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  isImageFile,
  MobilityFile,
} from "@/core/mobility/interfaces/mobility-file.interface";
import { showAlert, showConfirm } from "@/helpers/alerts/alert.service";
import EmptyState from "@/presentation/common/components/EmptyState";
import ErrorState from "@/presentation/common/components/ErrorState";
import MobilityFileItem from "@/presentation/mobility/components/MobilityFileItem";
import { useDeleteMobilityFile } from "@/presentation/mobility/hooks/useDeleteMobilityFile";
import { useMobilityFiles } from "@/presentation/mobility/hooks/useMobilityFiles";
import { UPLOAD_MOBILITY_FILE_MUTATION_KEY } from "@/presentation/mobility/hooks/useUploadMobilityFile";
import { Fonts } from "@/presentation/theme/fonts";
import { useThemeColors } from "@/presentation/theme/hooks/use-theme-colors";

const HORIZONTAL_PADDING = 20;
const GRID_GAP = 12;

const MobilityScreen = () => {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const { mobilityFilesQuery } = useMobilityFiles();
  const { remove } = useDeleteMobilityFile();
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_MOBILITY_FILE_MUTATION_KEY }) > 0;

  const [viewingImageUrl, setViewingImageUrl] = useState<string | null>(null);

  const cellSize = (width - HORIZONTAL_PADDING * 2 - GRID_GAP) / 2;

  const openFile = async (file: MobilityFile) => {
    if (isImageFile(file)) {
      setViewingImageUrl(file.url);
      return;
    }

    try {
      await WebBrowser.openBrowserAsync(file.url);
    } catch {
      showAlert("Error", "No pudimos abrir el PDF.");
    }
  };

  const confirmDelete = (file: MobilityFile) => {
    showConfirm({
      title: "Eliminar archivo",
      message: `¿Seguro que quieres eliminar ${isImageFile(file) ? "esta foto" : "este PDF"}? No se puede deshacer.`,
      confirmText: "Eliminar",
      destructive: true,
      onConfirm: () => remove(file.id),
    });
  };

  if (mobilityFilesQuery.isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size={32} color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {isUploading && (
        <View
          testID="mobility-uploading-banner"
          style={[styles.uploadingBanner, { backgroundColor: colors.primarySoft }]}
        >
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.uploadingText, { color: colors.primary }]}>
            Subiendo…
          </Text>
        </View>
      )}

      <FlatList
        data={mobilityFilesQuery.data ?? []}
        keyExtractor={(file) => file.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={mobilityFilesQuery.isRefetching}
            onRefresh={() => mobilityFilesQuery.refetch()}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <MobilityFileItem
            file={item}
            size={cellSize}
            onPress={openFile}
            onLongPress={confirmDelete}
          />
        )}
        ListEmptyComponent={
          mobilityFilesQuery.isError ? (
            <ErrorState
              message="No pudimos cargar tus archivos."
              onRetry={() => mobilityFilesQuery.refetch()}
            />
          ) : (
            <EmptyState
              title="Aún no hay archivos"
              description="Sube un PDF o una foto con el botón superior."
            />
          )
        }
      />

      <Modal
        visible={viewingImageUrl !== null}
        animationType="fade"
        onRequestClose={() => setViewingImageUrl(null)}
      >
        <View style={styles.viewer}>
          {viewingImageUrl && (
            <Image
              source={{ uri: viewingImageUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="contain"
            />
          )}
          <Pressable
            testID="mobility-viewer-close"
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            hitSlop={12}
            onPress={() => setViewingImageUrl(null)}
            style={[styles.closeButton, { top: insets.top + 12 }]}
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </Pressable>
        </View>
      </Modal>
    </View>
  );
};

export default MobilityScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  uploadingBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: HORIZONTAL_PADDING,
    marginTop: 12,
    borderRadius: 999,
    paddingVertical: 8,
  },
  uploadingText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  listContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 28,
    gap: GRID_GAP,
  },
  row: {
    gap: GRID_GAP,
  },
  viewer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  closeButton: {
    position: "absolute",
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
});

import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ThemedText } from "@/presentation/theme/components/themed-text";
import { Fonts } from "@/presentation/theme/fonts";
import { useThemeColors } from "@/presentation/theme/hooks/use-theme-colors";

const MobilityHomeCard = () => {
  const colors = useThemeColors();

  return (
    <Pressable
      testID="home-mobility-card"
      accessibilityRole="button"
      onPress={() => {
        Haptics.selectionAsync();
        router.push("/mobility");
      }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.surfaceBorder,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <View style={[styles.iconBadge, { backgroundColor: colors.primarySoft }]}>
        <Ionicons name="body-outline" size={22} color={colors.primary} />
      </View>

      <View style={styles.info}>
        <ThemedText type="defaultSemiBold" style={styles.title}>
          Estiramiento y movilidad
        </ThemedText>
        <Text style={[styles.subtitle, { color: colors.textFaint }]}>
          Tus rutinas en PDF y fotos
        </Text>
      </View>

      <View
        style={[
          styles.chevronCircle,
          {
            backgroundColor: colors.background,
            borderColor: colors.surfaceBorder,
          },
        ]}
      >
        <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
      </View>
    </Pressable>
  );
};

export default MobilityHomeCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderRadius: 20,
    padding: 15,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    letterSpacing: -0.2,
  },
  subtitle: {
    marginTop: 3,
    fontSize: 12.5,
    fontFamily: Fonts.semibold,
  },
  chevronCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

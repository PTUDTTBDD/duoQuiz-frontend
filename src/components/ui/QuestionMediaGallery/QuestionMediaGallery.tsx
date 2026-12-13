import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Image as ExpoImage } from "expo-image";
import { X } from "@/components/ui/Icons/LucideIcons";
import type { QuestionMediaAsset } from "@/features/quizzes/api/quizzes.api";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./QuestionMediaGallery.styles";

interface QuestionMediaGalleryProps {
  assets?: QuestionMediaAsset[] | null;
}

function formatKindLabel(kind: QuestionMediaAsset["kind"]): string {
  if (kind === "table") return "Bảng minh họa";
  if (kind === "formula") return "Công thức gốc";
  return "Hình minh họa";
}

export function QuestionMediaGallery({ assets }: QuestionMediaGalleryProps) {
  const { colors } = useAppTheme();
  const [preview, setPreview] = useState<QuestionMediaAsset | null>(null);

  if (!assets || assets.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      {assets.map((asset, idx) => (
        <Pressable
          key={`${asset.imageUrl}-${idx}`}
          accessibilityRole="button"
          onPress={() => setPreview(asset)}
          style={[
            styles.card,
            { backgroundColor: colors.canvas, borderColor: colors.border },
          ]}
        >
          <ExpoImage
            source={{ uri: asset.imageUrl }}
            style={styles.image}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={120}
          />
          <View style={styles.captionRow}>
            <Text style={[styles.captionText, { color: colors.textMuted }]} numberOfLines={1}>
              {asset.caption || `${formatKindLabel(asset.kind)} · Trang ${asset.pageNumber}`}
            </Text>
            <Text style={[styles.zoomHint, { color: colors.primaryDark }]}>Phóng to</Text>
          </View>
        </Pressable>
      ))}

      <Modal
        visible={Boolean(preview)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreview(null)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {preview
                  ? preview.caption || `${formatKindLabel(preview.kind)} · Trang ${preview.pageNumber}`
                  : ""}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng ảnh minh họa"
                onPress={() => setPreview(null)}
                style={styles.closeButton}
              >
                <X size={20} strokeWidth={2} color={colors.textPrimary} />
              </Pressable>
            </View>
            {preview ? (
              <ExpoImage
                source={{ uri: preview.imageUrl }}
                style={styles.modalImage}
                contentFit="contain"
                cachePolicy="memory-disk"
              />
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}


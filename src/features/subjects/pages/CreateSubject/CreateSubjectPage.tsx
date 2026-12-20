import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizInput, type DuoQuizInputRef } from "@/components/ui/DuoQuizInput/DuoQuizInput";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { KeyboardAwareScrollView } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { useCreateSubjectMutation } from "@/features/subjects/hooks/useSubjects";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./CreateSubjectPage.styles";

export function CreateSubjectPage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const createMutation = useCreateSubjectMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const descriptionInputRef = useRef<DuoQuizInputRef | null>(null);

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMessage("Vui lòng nhập tên môn học.");
      return;
    }

    setErrorMessage(null);
    try {
      await createMutation.mutateAsync({
        name: trimmed,
        description: description.trim() || null,
        color: "#675ED0",
      });
      void trackEvent("subject_created", {
        source: "standalone_page",
        has_description: Boolean(description.trim()),
      });
      safeGoBack(router, "/(tabs)/subjects" as Href);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tạo môn học. Vui lòng thử lại.");
      }
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <KeyboardAwareScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        <ResponsiveContainer variant="form">
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.title, { color: colors.textPrimary }]}>Tạo môn học</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Nhập tên môn để quản lý tài liệu và quiz của bạn.
              </Text>

              {errorMessage ? (
                <InfoCallout tone="error" body={errorMessage} style={styles.errorBox} />
              ) : null}

              <DuoQuizInput
                label="Tên môn học"
                value={name}
                onChangeText={setName}
                placeholder="Ví dụ: Công nghệ phần mềm"
                autoCapitalize="sentences"
                maxLength={120}
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => descriptionInputRef.current?.focus()}
                helperText="Có thể tải tài liệu PDF sau khi tạo môn."
                editable={!createMutation.isPending}
              />

              <DuoQuizInput
                label="Mô tả (tùy chọn)"
                inputRef={descriptionInputRef}
                value={description}
                onChangeText={setDescription}
                placeholder="Slide bài giảng, ghi chú..."
                autoCapitalize="sentences"
                maxLength={200}
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (!createMutation.isPending) {
                    void handleSubmit();
                  }
                }}
                editable={!createMutation.isPending}
              />

              <View style={styles.actions}>
                <DuoQuizButton
                  label="Hủy"
                  variant="secondary"
                  disabled={createMutation.isPending}
                  onPress={() => safeGoBack(router, "/(tabs)/subjects" as Href)}
                  style={styles.btnFlex}
                />
                <DuoQuizButton
                  label="Tạo môn"
                  variant="primary"
                  loading={createMutation.isPending}
                  onPress={() => {
                    void handleSubmit();
                  }}
                  style={styles.btnFlex}
                />
              </View>
            </View>
          </ResponsiveContainer>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

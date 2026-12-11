import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizInput } from "@/components/ui/DuoQuizInput/DuoQuizInput";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { useCreateSubjectMutation } from "@/features/subjects/hooks/useSubjects";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./CreateSubjectPage.styles";

export function CreateSubjectPage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const createMutation = useCreateSubjectMutation();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
      router.back();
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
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
                helperText="Có thể tải tài liệu PDF sau khi tạo môn."
                editable={!createMutation.isPending}
              />

              <DuoQuizInput
                label="Mô tả (tùy chọn)"
                value={description}
                onChangeText={setDescription}
                placeholder="Slide bài giảng, ghi chú..."
                autoCapitalize="sentences"
                maxLength={200}
                editable={!createMutation.isPending}
              />

              <View style={styles.actions}>
                <DuoQuizButton
                  label="Hủy"
                  variant="secondary"
                  disabled={createMutation.isPending}
                  onPress={() => router.back()}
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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

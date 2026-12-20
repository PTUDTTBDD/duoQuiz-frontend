import { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { BookOpen, Pencil, Plus, Trash2 } from "@/components/ui/Icons/LucideIcons";
import { ApiClientError } from "@/api/client";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal/BottomSheetModal";
import { CourseCard } from "@/components/ui/CourseCard/CourseCard";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizInput, type DuoQuizInputRef } from "@/components/ui/DuoQuizInput/DuoQuizInput";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { SearchField } from "@/components/ui/SearchField/SearchField";
import type { Subject } from "@/features/subjects/api/subjects.api";
import {
  useCreateSubjectMutation,
  useDeleteSubjectMutation,
  useSubjectsQuery,
  useUpdateSubjectMutation,
} from "@/features/subjects/hooks/useSubjects";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./SubjectsPage.styles";

const SUBJECT_COLOR_PRESETS = ["#675ED0", "#3187F6", "#18845D", "#A7650F", "#C9364D"];

export function SubjectsPage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isTablet, gridColumns } = useResponsive();

  const { data: subjects = [], isLoading, isRefetching, error, refetch } = useSubjectsQuery();
  const createMutation = useCreateSubjectMutation();
  const updateMutation = useUpdateSubjectMutation();
  const deleteMutation = useDeleteSubjectMutation();

  const [query, setQuery] = useState("");
  const [formSheetVisible, setFormSheetVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [descriptionInput, setDescriptionInput] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>(SUBJECT_COLOR_PRESETS[0]);
  const [sheetError, setSheetError] = useState<string | null>(null);

  const [actionSubject, setActionSubject] = useState<Subject | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const descriptionInputRef = useRef<DuoQuizInputRef | null>(null);

  const filteredSubjects = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return subjects;
    return subjects.filter(
      (item) =>
        item.name.toLowerCase().includes(trimmed) ||
        (item.description ?? "").toLowerCase().includes(trimmed)
    );
  }, [query, subjects]);

  const openCreateSheet = () => {
    setEditingSubject(null);
    setNameInput("");
    setDescriptionInput("");
    setSelectedColor(SUBJECT_COLOR_PRESETS[0]);
    setSheetError(null);
    setFormSheetVisible(true);
  };

  const openEditSheet = (subject: Subject) => {
    setActionSubject(null);
    setEditingSubject(subject);
    setNameInput(subject.name);
    setDescriptionInput(subject.description ?? "");
    setSelectedColor(subject.color ?? SUBJECT_COLOR_PRESETS[0]);
    setSheetError(null);
    setFormSheetVisible(true);
  };

  const handleSaveSubject = async () => {
    const trimmedName = nameInput.trim();
    if (!trimmedName) {
      setSheetError("Vui lòng nhập tên môn học.");
      return;
    }
    if (trimmedName.length > 120) {
      setSheetError("Tên môn học tối đa 120 ký tự.");
      return;
    }

    setSheetError(null);
    const trimmedDesc = descriptionInput.trim();
    try {
      if (editingSubject) {
        await updateMutation.mutateAsync({
          subjectId: editingSubject.id,
          payload: {
            name: trimmedName,
            description: trimmedDesc || null,
            color: selectedColor,
          },
        });
      } else {
        await createMutation.mutateAsync({
          name: trimmedName,
          description: trimmedDesc || null,
          color: selectedColor,
        });
        void trackEvent("subject_created", {
          source: "subjects_sheet",
          has_description: Boolean(trimmedDesc),
        });
      }
      setFormSheetVisible(false);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setSheetError(err.message);
      } else {
        setSheetError("Không thể lưu môn học. Vui lòng thử lại.");
      }
    }
  };

  const handleDeleteSubject = async (subject: Subject) => {
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(subject.id);
      setActionSubject(null);
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.code === "SUBJECT_NOT_EMPTY") {
          const count = err.details.documentCount;
          setDeleteError(
            typeof count === "number"
              ? `Môn học đang có ${count} tài liệu PDF. Vui lòng xóa tài liệu trước khi xóa môn.`
              : err.message
          );
          return;
        }
        setDeleteError(err.message);
      } else {
        setDeleteError("Không thể xóa môn học. Vui lòng thử lại.");
      }
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const stickyHeader = (
    <View
      style={[
        styles.headerBlock,
        { backgroundColor: colors.canvas, borderBottomColor: colors.border },
      ]}
    >
      <Text style={[styles.title, { color: colors.textPrimary }]}>Môn học</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Sắp xếp tài liệu và câu hỏi theo từng môn.
      </Text>

      <View style={[styles.toolbarRow, isTablet ? styles.toolbarRowTablet : null]}>
        <View style={isTablet ? styles.searchFlex : undefined}>
          <SearchField value={query} onChangeText={setQuery} placeholder="Tìm môn học" />
        </View>
        <DuoQuizButton
          label="Tạo môn"
          variant="primary"
          leftIcon={<Plus size={18} strokeWidth={2.2} color={colors.onPrimary} />}
          onPress={openCreateSheet}
          style={isTablet ? styles.createBtnTablet : undefined}
        />
      </View>

      {!isLoading && subjects.length > 0 ? (
        <Text style={[styles.countLabel, { color: colors.textMuted }]}>
          {filteredSubjects.length} MÔN HỌC
        </Text>
      ) : null}

      {error ? (
        <InfoCallout
          tone="error"
          title="Không tải được danh sách môn học"
          body={
            error instanceof ApiClientError
              ? error.message
              : "Kiểm tra kết nối mạng và kéo xuống để thử lại."
          }
        />
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ResponsiveContainer variant="content" style={{ flex: 1 }} contentStyle={{ flex: 1 }}>
        {stickyHeader}
        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ color: colors.textMuted }}>Đang tải môn học...</Text>
          </View>
        ) : (
          <FlatList
            style={styles.listFlex}
            key={`subjects-grid-${gridColumns}`}
            data={filteredSubjects}
            numColumns={gridColumns}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={gridColumns > 1 ? styles.columnWrapper : undefined}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => {
                  void refetch();
                }}
                tintColor={colors.primary}
              />
            }
            renderItem={({ item }) => (
              <View style={gridColumns > 1 ? { flex: 1 } : styles.singleItemWrap}>
                <CourseCard
                  title={item.name}
                  subtitle={item.description || "Chưa có mô tả • Sẵn sàng tải PDF"}
                  statusLabel="Chạm để xem tài liệu"
                  accentColor={item.color}
                  onPress={() => router.push(`/subjects/${item.id}`)}
                  onMorePress={() => {
                    setDeleteError(null);
                    setActionSubject(item);
                  }}
                />
              </View>
            )}
            ListEmptyComponent={
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={[styles.emptyIconBox, { backgroundColor: colors.primarySoft }]}>
                  <BookOpen size={26} strokeWidth={2} color={colors.primaryDark} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  {query.trim() ? "Không tìm thấy môn học phù hợp" : "Chưa có môn học nào"}
                </Text>
                <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                  {query.trim()
                    ? "Thử tìm bằng từ khóa khác hoặc tạo môn học mới."
                    : "Tạo môn học đầu tiên để bắt đầu tải slide PDF và sinh bộ câu hỏi."}
                </Text>
                <DuoQuizButton
                  label="Tạo môn học đầu tiên"
                  variant="primary"
                  onPress={openCreateSheet}
                />
              </View>
            }
            ListFooterComponent={
              filteredSubjects.length > 0 ? (
                <Text style={[styles.footerHint, { color: colors.textMuted }]}>
                  Chạm vào môn để xem và tải thêm tài liệu.
                </Text>
              ) : undefined
            }
          />
        )}
      </ResponsiveContainer>

      <BottomSheetModal
        visible={formSheetVisible}
        onClose={() => {
          if (!isSaving) setFormSheetVisible(false);
        }}
        title={editingSubject ? "Chỉnh sửa môn học" : "Tạo môn học"}
        subtitle="Nhập tên môn để quản lý tài liệu và quiz của bạn."
      >
        {sheetError ? (
          <InfoCallout tone="error" body={sheetError} style={styles.sheetError} />
        ) : null}

        <DuoQuizInput
          label="Tên môn học"
          value={nameInput}
          onChangeText={setNameInput}
          placeholder="Ví dụ: Mạng máy tính"
          autoCapitalize="sentences"
          maxLength={120}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => descriptionInputRef.current?.focus()}
          helperText="Có thể tải tài liệu PDF sau khi tạo môn."
          editable={!isSaving}
        />

        <DuoQuizInput
          label="Mô tả ngắn (tùy chọn)"
          inputRef={descriptionInputRef}
          value={descriptionInput}
          onChangeText={setDescriptionInput}
          placeholder="Ví dụ: Slide học kỳ 1"
          autoCapitalize="sentences"
          maxLength={200}
          returnKeyType="done"
          onSubmitEditing={() => {
            if (!isSaving) {
              void handleSaveSubject();
            }
          }}
          editable={!isSaving}
        />

        <View style={styles.colorRow}>
          {SUBJECT_COLOR_PRESETS.map((hex) => (
            <Pressable
              key={hex}
              accessibilityRole="button"
              accessibilityLabel={`Chọn màu ${hex}`}
              onPress={() => setSelectedColor(hex)}
              style={[
                styles.colorDot,
                {
                  backgroundColor: hex,
                  borderColor: selectedColor === hex ? colors.textPrimary : "transparent",
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.sheetButtonsRow}>
          <DuoQuizButton
            label="Hủy"
            variant="secondary"
            disabled={isSaving}
            onPress={() => setFormSheetVisible(false)}
            style={styles.sheetBtnFlex}
          />
          <DuoQuizButton
            label={editingSubject ? "Lưu thay đổi" : "Tạo môn"}
            variant="primary"
            loading={isSaving}
            onPress={() => {
              void handleSaveSubject();
            }}
            style={styles.sheetBtnFlex}
          />
        </View>
      </BottomSheetModal>

      <BottomSheetModal
        visible={Boolean(actionSubject)}
        onClose={() => {
          if (!deleteMutation.isPending) setActionSubject(null);
        }}
        title={actionSubject?.name}
        subtitle="Chọn thao tác cho môn học này."
      >
        {deleteError ? (
          <InfoCallout tone="error" body={deleteError} style={styles.sheetError} />
        ) : null}

        <View style={styles.actionSheetList}>
          <DuoQuizButton
            label="Đổi tên / Chỉnh sửa môn học"
            variant="secondary"
            disabled={deleteMutation.isPending}
            leftIcon={<Pencil size={18} strokeWidth={2} color={colors.primaryDark} />}
            onPress={() => {
              if (actionSubject) openEditSheet(actionSubject);
            }}
          />
          <DuoQuizButton
            label="Xóa môn học"
            variant="danger"
            loading={deleteMutation.isPending}
            leftIcon={<Trash2 size={18} strokeWidth={2} color={colors.onPrimary} />}
            onPress={() => {
              if (actionSubject) {
                void handleDeleteSubject(actionSubject);
              }
            }}
          />
          <DuoQuizButton
            label="Đóng"
            variant="ghost"
            disabled={deleteMutation.isPending}
            onPress={() => setActionSubject(null)}
          />
        </View>
      </BottomSheetModal>
    </SafeAreaView>
  );
}

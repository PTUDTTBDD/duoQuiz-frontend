import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowRight, BellRing, BookOpenCheck, CheckCircle2, FileText, Sparkles } from "@/components/ui/Icons/LucideIcons";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./OnboardingPage.styles";

interface OnboardingSlide {
  stepLabel: string;
  heading: string;
  tagline: string;
  description: string;
  exampleTitle: string;
  exampleMetric: string;
  exampleNote: string;
  LeftIcon: typeof FileText;
  RightIcon: typeof CheckCircle2;
}

const SLIDES: OnboardingSlide[] = [
  {
    stepLabel: "DUOQUIZ • 01 / 03",
    heading: "Từ slide thành quiz",
    tagline: "Tải lên một lần, ôn nhiều lần.",
    description:
      "PDF được chia theo trang, từ đó hệ thống tạo câu hỏi để bạn ôn lại những gì đã học.",
    exampleTitle: "Ví dụ: Cấu trúc dữ liệu.pdf",
    exampleMetric: "24 trang → 18 câu hỏi",
    exampleNote: "Câu hỏi tạo từ nội dung trong bài, không bắt bạn tự viết flashcard.",
    LeftIcon: FileText,
    RightIcon: CheckCircle2,
  },
  {
    stepLabel: "DUOQUIZ • 02 / 03",
    heading: "Đối chiếu trang nguồn ngay",
    tagline: "Học chắc, không lo đáp án ảo.",
    description:
      "Mỗi câu hỏi gắn trực tiếp với số trang và vùng nội dung trên slide để bạn mở kiểm chứng chỉ với một chạm.",
    exampleTitle: "Nguồn trích dẫn trực quan",
    exampleMetric: "Trang 12 • Highlight vùng nguồn",
    exampleNote: "Phát hiện câu chưa chuẩn? Báo lỗi ngay để cải thiện chất lượng bộ đề.",
    LeftIcon: BookOpenCheck,
    RightIcon: Sparkles,
  },
  {
    stepLabel: "DUOQUIZ • 03 / 03",
    heading: "Ôn đúng lúc trước khi quên",
    tagline: "Nhắc ôn thông minh theo Leitner 4 hộp.",
    description:
      "Câu làm sai sẽ quay lại ôn tập đúng thời điểm. Nhắc học nhẹ nhàng tối đa 1 lần mỗi ngày vào giờ bạn chọn.",
    exampleTitle: "Lịch nhắc mặc định",
    exampleMetric: "20:00 mỗi tối • Tùy chỉnh linh hoạt",
    exampleNote: "Bạn có thể đổi giờ nhắc hoặc tắt thông báo bất kỳ lúc nào trong Cài đặt.",
    LeftIcon: BellRing,
    RightIcon: CheckCircle2,
  },
];

export function OnboardingPage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const markOnboardingSeen = useAuthStore((state) => state.markOnboardingSeen);
  const accessToken = useAuthStore((state) => state.accessToken);
  const [stepIndex, setStepIndex] = useState(0);

  const slide = SLIDES[stepIndex];
  const isLast = stepIndex === SLIDES.length - 1;
  const LeftIcon = slide.LeftIcon;
  const RightIcon = slide.RightIcon;

  const finishOnboarding = async () => {
    await markOnboardingSeen();
    if (accessToken) {
      router.replace("/(tabs)/home");
    } else {
      router.replace("/(auth)/sign-in");
    }
  };

  const handleNext = () => {
    if (isLast) {
      void finishOnboarding();
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer variant="form">
          <Text style={[styles.overline, { color: colors.primaryDark }]}>{slide.stepLabel}</Text>

          <View
            style={[
              styles.heroCard,
              { backgroundColor: colors.primaryTintSurface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.illustrationBox, { backgroundColor: colors.primarySoft }]}>
              <View
                style={[
                  styles.iconBadge,
                  { backgroundColor: colors.surface, borderColor: colors.primary },
                ]}
              >
                <LeftIcon size={28} strokeWidth={2} color={colors.primaryDark} />
              </View>
              <ArrowRight size={26} strokeWidth={2} color={colors.primaryDark} />
              <View
                style={[
                  styles.iconBadge,
                  { backgroundColor: colors.surface, borderColor: colors.primary },
                ]}
              >
                <RightIcon size={28} strokeWidth={2} color={colors.primary} />
              </View>
            </View>

            <View style={styles.titleRow}>
              <Text style={[styles.cardHeading, { color: colors.textPrimary }]}>
                {slide.heading}
              </Text>
            </View>
            <Text style={[styles.tagline, { color: colors.primaryDark }]}>{slide.tagline}</Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {slide.description}
            </Text>
          </View>

          <View
            style={[
              styles.exampleCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.exampleLabel, { color: colors.textPrimary }]}>
              {slide.exampleTitle}
            </Text>
            <Text style={[styles.exampleMetric, { color: colors.textPrimary }]}>
              {slide.exampleMetric}
            </Text>
            <Text style={[styles.exampleNote, { color: colors.textSecondary }]}>
              {slide.exampleNote}
            </Text>
          </View>

          <View style={styles.dotsRow}>
            {SLIDES.map((item, idx) => (
              <View
                key={item.stepLabel}
                style={[
                  styles.dot,
                  {
                    borderColor: colors.primary,
                    backgroundColor: idx === stepIndex ? colors.primary : "transparent",
                  },
                ]}
              />
            ))}
          </View>

          <View style={styles.actions}>
            <DuoQuizButton
              label={isLast ? "Bắt đầu với DuoQuiz" : "Tiếp theo"}
              variant="primary"
              onPress={handleNext}
            />
            <DuoQuizButton
              label="Bỏ qua"
              variant="ghost"
              onPress={() => {
                void finishOnboarding();
              }}
            />
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

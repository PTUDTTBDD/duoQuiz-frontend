import { Tabs } from "expo-router";
import { DuoQuizBottomNav } from "@/components/ui/DuoQuizBottomNav/DuoQuizBottomNav";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <DuoQuizBottomNav {...props} />}
    >
      <Tabs.Screen name="home/index" options={{ title: "Trang chủ" }} />
      <Tabs.Screen name="subjects/index" options={{ title: "Môn học" }} />
      <Tabs.Screen name="review/index" options={{ title: "Làm quiz" }} />
      <Tabs.Screen name="profile/index" options={{ title: "Cài đặt" }} />
    </Tabs>
  );
}

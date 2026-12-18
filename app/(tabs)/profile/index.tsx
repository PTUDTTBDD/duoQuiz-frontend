import { useLocalSearchParams } from "expo-router";
import { ProfilePage, type SettingsSection } from "@/features/profile/pages/Profile/ProfilePage";

export default function ProfileRoute() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const initialSection: SettingsSection =
    section === "reminder" || section === "account" || section === "theme" ? section : "menu";

  return <ProfilePage initialSection={initialSection} />;
}

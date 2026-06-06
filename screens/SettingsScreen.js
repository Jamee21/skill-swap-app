import { useRef, useState } from "react";
import {
  Alert, Animated, Pressable, ScrollView,
  StatusBar,
  Switch, Text, TextInput, View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RADIUS, SHADOW } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import API from "../services/api";

function AnimatedBtn({ onPress, color, children, style }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 70,  useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1,    duration: 110, useNativeDriver: true }),
    ]).start();
    onPress?.();
  };
  return (
    <Pressable onPress={press}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <View style={[{ backgroundColor: color }, style]}>
          {children}
        </View>
      </Animated.View>
    </Pressable>
  );
}

function InfoRow({ label, value, theme }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.border }}>
      <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{label}</Text>
      <Text style={{ color: theme.textPrimary, fontSize: 14, fontWeight: "500" }}>{value}</Text>
    </View>
  );
}

export default function SettingsScreen({ navigation, route }) {
  const { theme, isDark, toggleTheme } = useTheme();
  const user = route?.params?.user;

  const [name, setName]           = useState(user?.name || "");
  const [editingName, setEditing] = useState(false);
  const [saving, setSaving]       = useState(false);
  const [focused, setFocused]     = useState(false);

  const logout = () => {
    Alert.alert("Logout", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: () => navigation.getParent()?.replace("Auth") },
    ]);
  };

  const saveName = async () => {
    if (!name.trim()) { Alert.alert("Error", "Name cannot be empty"); return; }
    if (!user?.id)    { Alert.alert("Error", "User ID not found. Please login again."); return; }
    setSaving(true);
    try {
      await API.patch(`/users/${user.id}`, { firstName: name.trim() });
      setEditing(false);
      Alert.alert("✅ Saved", "Name updated!");
    } catch { Alert.alert("Error", "Could not update name."); }
    finally  { setSaving(false); }
  };

  const initials = name
    ? name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={["top"]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={{ color: theme.textPrimary, fontSize: 26, fontWeight: "800", marginBottom: 20 }}>Settings</Text>

        {/* ── Profile card ── */}
        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: theme.surface, borderRadius: RADIUS.lg, padding: 16, marginBottom: 24, gap: 14, borderWidth: 1, borderColor: theme.border, ...SHADOW.card }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: theme.primaryD, justifyContent: "center", alignItems: "center" }}>
            <Text style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: "700" }}>{name || "—"}</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 2 }}>{user?.email || "—"}</Text>
          </View>
        </View>

        {/* ── Appearance ── */}
        <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 8, marginLeft: 4 }}>Appearance</Text>
        <View style={{ backgroundColor: theme.surface, borderRadius: RADIUS.md, marginBottom: 20, borderWidth: 1, borderColor: theme.border, overflow: "hidden" }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text style={{ fontSize: 20 }}>{isDark ? "🌙" : "☀️"}</Text>
              <View>
                <Text style={{ color: theme.textPrimary, fontSize: 15, fontWeight: "600" }}>{isDark ? "Dark Mode" : "Light Mode"}</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 1 }}>Tap to switch theme</Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={isDark ? "#fff" : "#fff"}
            />
          </View>
        </View>

        {/* ── Account ── */}
        <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 8, marginLeft: 4 }}>Account</Text>
        <View style={{ backgroundColor: theme.surface, borderRadius: RADIUS.md, marginBottom: 20, borderWidth: 1, borderColor: theme.border, overflow: "hidden" }}>

          {/* Editable name row */}
          <View style={{ paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ color: theme.textSecondary, fontSize: 14 }}>Full Name</Text>
              {!editingName ? (
                <Pressable onPress={() => setEditing(true)} style={{ backgroundColor: theme.primary + "22", borderWidth: 1, borderColor: theme.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full }}>
                  <Text style={{ color: theme.primary, fontSize: 12, fontWeight: "700" }}>✏  Edit</Text>
                </Pressable>
              ) : (
                <Pressable onPress={() => { setName(user?.name || ""); setEditing(false); }}>
                  <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Cancel</Text>
                </Pressable>
              )}
            </View>

            {!editingName ? (
              <Text style={{ color: theme.textPrimary, fontSize: 14, fontWeight: "500" }}>{name || "—"}</Text>
            ) : (
              <>
                <TextInput
                  style={{ backgroundColor: theme.surface2, borderWidth: 1.5, borderColor: focused ? theme.borderFocus : theme.border, borderRadius: RADIUS.sm, paddingHorizontal: 12, paddingVertical: 10, color: theme.textPrimary, fontSize: 15 }}
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  placeholderTextColor={theme.textMuted}
                  autoFocus
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                />
                <AnimatedBtn onPress={saveName} color={theme.primary} style={{ borderRadius: RADIUS.sm, paddingVertical: 11, alignItems: "center" }}>
                  <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>{saving ? "Saving…" : "Save Name"}</Text>
                </AnimatedBtn>
              </>
            )}
          </View>

          <InfoRow label="Email" value={user?.email || "—"} theme={theme} />
        </View>

        {/* ── App Info ── */}
        <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 8, marginLeft: 4 }}>App Info</Text>
        <View style={{ backgroundColor: theme.surface, borderRadius: RADIUS.md, marginBottom: 20, borderWidth: 1, borderColor: theme.border, overflow: "hidden" }}>
          <InfoRow label="Version"    value="1.0.0"                  theme={theme} />
          <InfoRow label="Built with" value="React Native + Expo"    theme={theme} />
          <InfoRow label="Backend"    value="json-server"            theme={theme} />
        </View>

        {/* ── Logout ── */}
        <Pressable
          style={({ pressed }) => [{ backgroundColor: theme.danger, padding: 16, borderRadius: RADIUS.md, alignItems: "center", opacity: pressed ? 0.8 : 1, ...SHADOW.card }]}
          onPress={logout}
        >
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>🚪  Logout</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

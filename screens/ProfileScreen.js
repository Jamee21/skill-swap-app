import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";
import {
  Alert,
  Animated, FlatList, Pressable, RefreshControl,
  StatusBar, Text, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RADIUS, SHADOW } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import API from "../services/api";

function AnimatedBtn({ onPress, color, children, style }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.95, duration: 70,  useNativeDriver: true }),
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

export default function ProfileScreen({ navigation, route }) {
  const { theme } = useTheme();
  const user = route?.params?.user;
  const [mySkills, setMySkills]     = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { if (user?.email) fetchMySkills(); }, [user]));

  const fetchMySkills = async () => {
    try {
      const res = await API.get("/skills");
      setMySkills(res.data.filter((s) => s.email === user.email));
    } catch { Alert.alert("Error", "Could not load your skills"); }
  };

  const onRefresh = async () => { setRefreshing(true); await fetchMySkills(); setRefreshing(false); };

  const deleteSkill = async (id) => {
    try {
      await API.delete(`/skills/${id}`);
      setMySkills((prev) => prev.filter((s) => s.id !== id));
    } catch { Alert.alert("Error", "Delete failed"); }
  };

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={["top"]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />

      <FlatList
        data={mySkills}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={
          <>
            {/* Hero */}
            <View style={{ alignItems: "center", paddingVertical: 28, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: theme.border, marginBottom: 8 }}>
              <View style={{ width: 92, height: 92, borderRadius: 46, borderWidth: 3, borderColor: theme.primary, justifyContent: "center", alignItems: "center", marginBottom: 12, ...SHADOW.fab }}>
                <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: theme.primaryD, justifyContent: "center", alignItems: "center" }}>
                  <Text style={{ color: "#fff", fontSize: 28, fontWeight: "800" }}>{initials}</Text>
                </View>
              </View>
              <Text style={{ color: theme.textPrimary, fontSize: 22, fontWeight: "700" }}>{user?.name || "Unknown"}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4 }}>{user?.email || ""}</Text>
              <View style={{ flexDirection: "row", marginTop: 16 }}>
                <View style={{ alignItems: "center", backgroundColor: theme.surface, paddingHorizontal: 24, paddingVertical: 10, borderRadius: RADIUS.md, borderWidth: 1, borderColor: theme.border }}>
                  <Text style={{ color: theme.primary, fontSize: 22, fontWeight: "800" }}>{mySkills.length}</Text>
                  <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>Skills</Text>
                </View>
              </View>
            </View>

            {/* Section header */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12 }}>
              <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: "700" }}>My Skills</Text>
              <AnimatedBtn onPress={() => navigation.navigate("AddSkill")} color={theme.primary} style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.full }}>
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>+ Add</Text>
              </AnimatedBtn>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 60, paddingHorizontal: 40 }}>
            <Text style={{ fontSize: 44, marginBottom: 12 }}>🧠</Text>
            <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: "700" }}>No skills added yet</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 14, marginTop: 4, textAlign: "center" }}>Tap "+ Add" to get started</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={{ flexDirection: "row", backgroundColor: theme.surface, borderRadius: RADIUS.md, marginHorizontal: 16, marginBottom: 10, overflow: "hidden", borderWidth: 1, borderColor: theme.border, ...SHADOW.card }}>
            <View style={{ width: 4, backgroundColor: theme.primary }} />
            <View style={{ flex: 1, padding: 14 }}>
              <Text style={{ color: theme.textPrimary, fontSize: 16, fontWeight: "700" }}>{item.skill}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4 }}>⏱  {item.experience}</Text>
              <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
                <AnimatedBtn
                  onPress={() => navigation.navigate("AddSkill", { editData: item })}
                  color={theme.warning}
                  style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 14, borderRadius: RADIUS.sm, alignItems: "center" }}
                >
                  <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>✏  Edit</Text>
                </AnimatedBtn>
                <AnimatedBtn
                  onPress={() => deleteSkill(item.id)}
                  color={theme.danger}
                  style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 14, borderRadius: RADIUS.sm, alignItems: "center" }}
                >
                  <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>🗑  Delete</Text>
                </AnimatedBtn>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";
import {
  Alert,
  Animated, FlatList, Modal, Platform, Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput, View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CATEGORIES, RADIUS, SHADOW } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import API from "../services/api";

// ── Animated button ──────────────────────────────────────────────────────────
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
      {/* transform on Animated.View, backgroundColor on inner View — fixes Android text not rendering */}
      <Animated.View style={{ transform: [{ scale }] }}>
        <View style={[{ backgroundColor: color }, style]}>
          {children}
        </View>
      </Animated.View>
    </Pressable>
  );
}

// ── Skeleton card ────────────────────────────────────────────────────────────
function SkeletonCard() {
  const { theme } = useTheme();
  const pulse = useRef(new Animated.Value(0.4)).current;
  Animated.loop(
    Animated.sequence([
      Animated.timing(pulse, { toValue: 1,   duration: 800, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.4, duration: 800, useNativeDriver: true }),
    ])
  ).start();

  return (
    <Animated.View style={[{
      backgroundColor: theme.surface, borderRadius: RADIUS.md,
      marginBottom: 12, height: 110, opacity: pulse,
      borderWidth: 1, borderColor: theme.border,
    }]} />
  );
}

// ── Category pill ────────────────────────────────────────────────────────────
function CategoryPill({ cat, selected, onPress }) {
  const { theme } = useTheme();
  const isAll = cat.label === "All";
  const bg          = selected ? (isAll ? theme.primary : cat.color) : theme.surface2;
  const borderColor = selected ? (isAll ? theme.primary : cat.color) : theme.border;
  const textColor   = selected ? "#fff" : theme.textSecondary;

  return (
    <Pressable onPress={onPress}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 5,
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: RADIUS.full,
          marginRight: 8,
          backgroundColor: bg,
          borderWidth: 1.5,
          borderColor: borderColor,
        }}
      >
        {!isAll && (
          <Text style={{ fontSize: 13, color: textColor }}>{cat.icon}</Text>
        )}
        <Text style={{ color: textColor, fontWeight: "700", fontSize: 13 }}>
          {cat.label}
        </Text>
      </View>
    </Pressable>
  );
}

// ── Skill card ───────────────────────────────────────────────────────────────
function SkillCard({ item, user, onEdit, onDelete, onSwap, theme }) {
  const isOwn = item.email === user?.email;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();

  const cat = CATEGORIES.find((c) => c.label === item.category);

  return (
    <Animated.View style={[{
      backgroundColor: theme.surface, borderRadius: RADIUS.md,
      marginBottom: 12, flexDirection: "row", overflow: "hidden",
      borderWidth: 1, borderColor: theme.border, opacity: fadeAnim,
      ...SHADOW.card,
    }]}>
      <View style={{ width: 4, backgroundColor: isOwn ? theme.primary : theme.accent }} />
      <View style={{ flex: 1, padding: 14 }}>
        {/* Top row */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <Text style={{ color: theme.textPrimary, fontSize: 17, fontWeight: "700", flex: 1 }}>{item.skill}</Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {cat && (
              <View style={{ backgroundColor: cat.color + "22", borderWidth: 1, borderColor: cat.color, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full }}>
                <Text style={{ color: cat.color, fontSize: 10, fontWeight: "700" }}>{cat.icon} {cat.label}</Text>
              </View>
            )}
            {isOwn && (
              <View style={{ backgroundColor: theme.primaryD, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full }}>
                <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>Mine</Text>
              </View>
            )}
          </View>
        </View>
        <Text style={{ color: theme.textSecondary, fontSize: 13, marginBottom: 3 }}>⏱  {item.experience}</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 13, marginBottom: 3 }}>✉  {item.email}</Text>

        <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
          {isOwn ? (
            <>
              <AnimatedBtn onPress={onEdit}   color={theme.warning} style={{ flex: 1, paddingVertical: 9, paddingHorizontal: 14, borderRadius: RADIUS.sm, alignItems: "center" }}>
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>✏  Edit</Text>
              </AnimatedBtn>
              <AnimatedBtn onPress={onDelete} color={theme.danger}  style={{ flex: 1, paddingVertical: 9, paddingHorizontal: 14, borderRadius: RADIUS.sm, alignItems: "center" }}>
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>🗑  Delete</Text>
              </AnimatedBtn>
            </>
          ) : (
            <AnimatedBtn onPress={onSwap} color={theme.accent} style={{ flex: 1, paddingVertical: 9, paddingHorizontal: 14, borderRadius: RADIUS.sm, alignItems: "center" }}>
              <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>⇄  Request Swap</Text>
            </AnimatedBtn>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

// ── Main screen ──────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation, route }) {
  const { theme } = useTheme();
  const user = route?.params?.user;

  const [skills, setSkills]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [refreshing, setRefreshing]   = useState(false);
  const [search, setSearch]           = useState("");
  const [activeCategory, setCategory] = useState("All");
  const [modalVisible, setModal]      = useState(false);
  const [selectedSkill, setSelected]  = useState(null);
  const [offersSkill, setOffers]      = useState("");

  useFocusEffect(useCallback(() => { getSkills(); }, []));

  const getSkills = async () => {
    try {
      const res = await API.get("/skills");
      setSkills(res.data);
    } catch { Alert.alert("Error", "Skills not loaded"); }
    finally { setLoading(false); }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getSkills();
    setRefreshing(false);
  };

  const deleteSkill = async (id) => {
    try {
      await API.delete(`/skills/${id}`);
      setSkills((prev) => prev.filter((i) => i.id !== id));
    } catch { Alert.alert("Error", "Delete failed"); }
  };

  const openSwapModal = (skill) => {
    if (!user?.email) { Alert.alert("Error", "Please login again."); return; }
    if (skill.email === user.email) { Alert.alert("Oops", "Can't swap with yourself."); return; }
    setSelected(skill); setOffers(""); setModal(true);
  };

  const sendSwapRequest = async () => {
    if (!offersSkill.trim()) { Alert.alert("Error", "Enter the skill you offer."); return; }
    try {
      const usersRes = await API.get("/users");
      const receiver = usersRes.data.find((u) => u.email === selectedSkill.email);
      await API.post("/swapRequests", {
        fromEmail: user.email, fromName: user.name,
        toEmail: selectedSkill.email,
        toName: receiver ? receiver.firstName + " " + receiver.lastName : selectedSkill.email,
        offersSkill: offersSkill.trim(), wantsSkill: selectedSkill.skill, status: "pending",
      });
      setModal(false);
      Alert.alert("✅ Sent!", "Swap request sent.");
    } catch { Alert.alert("Error", "Could not send request."); }
  };

  // Filter logic
  const allCats = [{ label: "All", color: theme.primary, icon: "" }, ...CATEGORIES];
  const filtered = skills.filter((s) => {
    const matchSearch = s.skill?.toLowerCase().includes(search.toLowerCase()) ||
                        s.name?.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === "All" || s.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={["top"]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />

      {/* ── Header ── */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: 18, paddingTop: Platform.OS === "android" ? 8 : 4, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <View>
          <Text style={{ color: theme.textSecondary, fontSize: 13 }}>Hello, {user?.name?.split(" ")[0] || "there"} 👋</Text>
          <Text style={{ color: theme.textPrimary, fontSize: 26, fontWeight: "800" }}>Skill Feed</Text>
        </View>
        <View style={{ backgroundColor: theme.surface, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: theme.border }}>
          <Text style={{ color: theme.primary, fontWeight: "700", fontSize: 13 }}>{filtered.length} skills</Text>
        </View>
      </View>

      {/* ── Search bar ── */}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: theme.surface, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: theme.border, paddingHorizontal: 12, gap: 8 }}>
          <Text style={{ fontSize: 16 }}>🔍</Text>
          <TextInput
            style={{ flex: 1, paddingVertical: 11, color: theme.textPrimary, fontSize: 15 }}
            placeholder="Search skills…"
            placeholderTextColor={theme.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Text style={{ color: theme.textMuted, fontSize: 18 }}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* ── Category chips ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10 }}
        style={{ flexGrow: 0 }}
      >
        {allCats.map((cat) => (
          <CategoryPill
            key={cat.label}
            cat={cat}
            selected={activeCategory === cat.label}
            onPress={() => setCategory(cat.label)}
          />
        ))}
      </ScrollView>

      {/* ── List ── */}
      {loading ? (
        <View style={{ padding: 16 }}>
          {[1, 2, 3, 4].map((k) => <SkeletonCard key={k} />)}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <SkillCard
              item={item} user={user} theme={theme}
              onEdit={() => navigation.navigate("AddSkill", { editData: item })}
              onDelete={() => deleteSkill(item.id)}
              onSwap={() => openSwapModal(item)}
            />
          )}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
          ListEmptyComponent={
            <View style={{ alignItems: "center", marginTop: 80 }}>
              <Text style={{ fontSize: 48, marginBottom: 12 }}>🎯</Text>
              <Text style={{ color: theme.textPrimary, fontSize: 18, fontWeight: "700" }}>No skills found</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 14, marginTop: 4 }}>
                {search ? "Try a different search" : "Be the first to add one!"}
              </Text>
            </View>
          }
        />
      )}

      {/* ── FAB ── */}
      <AnimatedBtn onPress={() => navigation.navigate("AddSkill")} color={theme.primary} style={{ position: "absolute", right: 20, bottom: 24, paddingHorizontal: 22, paddingVertical: 14, borderRadius: RADIUS.full, ...SHADOW.fab }}>
        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}>+ Add Skill</Text>
      </AnimatedBtn>

      {/* ── Swap Modal ── */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModal(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.65)", justifyContent: "flex-end" }} onPress={() => setModal(false)}>
          <Pressable style={{ backgroundColor: theme.surface, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: theme.border }} onPress={() => {}}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: theme.border, alignSelf: "center", marginBottom: 20 }} />
            <Text style={{ color: theme.textPrimary, fontSize: 20, fontWeight: "700", marginBottom: 6 }}>Request Swap</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 14, marginBottom: 18 }}>
              They offer: <Text style={{ color: theme.primary, fontWeight: "700" }}>{selectedSkill?.skill}</Text>
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 11, fontWeight: "600", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>What do you offer in return?</Text>
            <TextInput
              style={{ backgroundColor: theme.surface2, borderWidth: 1.5, borderColor: theme.border, borderRadius: RADIUS.md, padding: 13, color: theme.textPrimary, fontSize: 15, marginBottom: 18 }}
              placeholder="e.g. Graphic Design, Python…"
              placeholderTextColor={theme.textMuted}
              value={offersSkill}
              onChangeText={setOffers}
              autoFocus
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <AnimatedBtn onPress={sendSwapRequest} color={theme.accent} style={{ flex: 1, paddingVertical: 14, borderRadius: RADIUS.md, alignItems: "center" }}>
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}>Send Request</Text>
              </AnimatedBtn>
              <AnimatedBtn onPress={() => setModal(false)} color={theme.surface2} style={{ flex: 1, paddingVertical: 14, borderRadius: RADIUS.md, alignItems: "center" }}>
                <Text style={{ color: theme.textSecondary, fontWeight: "700", fontSize: 15 }}>Cancel</Text>
              </AnimatedBtn>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

import { useEffect, useRef, useState } from "react";
import {
    Alert,
    Animated, KeyboardAvoidingView, Platform, Pressable,
    ScrollView, StatusBar,
    Text, TextInput, View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CATEGORIES, RADIUS, SHADOW } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import API from "../services/api";

function AnimatedBtn({ onPress, color, children, style }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80,  useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1,    duration: 120, useNativeDriver: true }),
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

function Field({ label, icon, theme, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: "600", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>
        {icon}  {label}
      </Text>
      <TextInput
        style={{ backgroundColor: theme.surface2, borderWidth: 1.5, borderColor: focused ? theme.borderFocus : theme.border, borderRadius: RADIUS.md, padding: 13, color: theme.textPrimary, fontSize: 15 }}
        placeholderTextColor={theme.textMuted}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
    </View>
  );
}

export default function AddSkillScreen({ route, navigation }) {
  const { theme } = useTheme();
  const { editData } = route.params || {};
  const isEdit = !!editData;

  const [name,       setName]       = useState("");
  const [skill,      setSkill]      = useState("");
  const [experience, setExperience] = useState("");
  const [email,      setEmail]      = useState("");
  const [category,   setCategory]   = useState("");

  const slideAnim = useRef(new Animated.Value(40)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, { toValue: 0, duration: 350, useNativeDriver: true }),
      Animated.timing(fadeAnim,  { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (editData) {
      setName(editData.name || "");
      setSkill(editData.skill || "");
      setExperience(editData.experience || "");
      setEmail(editData.email || "");
      setCategory(editData.category || "");
    }
  }, [editData]);

  const handleSave = async () => {
    if (!name || !skill || !experience || !email) {
      Alert.alert("Error", "Fill all fields"); return;
    }
    try {
      const payload = { name, skill, experience, email, category };
      if (isEdit) {
        await API.put(`/skills/${editData.id}`, payload);
        Alert.alert("✅ Updated", "Skill updated!");
      } else {
        await API.post("/skills", payload);
        Alert.alert("✅ Added", "Skill added!");
      }
      navigation.goBack();
    } catch { Alert.alert("Error", "Something went wrong"); }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={["bottom"]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* Header */}
            <View style={{ alignItems: "center", marginBottom: 24, marginTop: 8 }}>
              <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: theme.primary, justifyContent: "center", alignItems: "center", marginBottom: 12, ...SHADOW.fab }}>
                <Text style={{ fontSize: 28, color: "#fff" }}>{isEdit ? "✏" : "+"}</Text>
              </View>
              <Text style={{ color: theme.textPrimary, fontSize: 22, fontWeight: "800" }}>{isEdit ? "Edit Skill" : "Add New Skill"}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4 }}>{isEdit ? "Update your skill details" : "Share what you can teach"}</Text>
            </View>

            <View style={{ backgroundColor: theme.surface, borderRadius: RADIUS.lg, padding: 20, borderWidth: 1, borderColor: theme.border, ...SHADOW.card }}>
              <Field label="Your Name"  icon="👤" theme={theme} placeholder="e.g. John Doe"           value={name}       onChangeText={setName} />
              <Field label="Skill"      icon="🧠" theme={theme} placeholder="e.g. React Native…"      value={skill}      onChangeText={setSkill} />
              <Field label="Experience" icon="⏱" theme={theme} placeholder="e.g. 2 years, Beginner…" value={experience} onChangeText={setExperience} />
              <Field label="Email"      icon="✉" theme={theme} placeholder="you@example.com"          value={email}      onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

              {/* ── Category picker ── */}
              <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: "600", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.8 }}>
                🏷  Category
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
                {CATEGORIES.map((cat) => {
                  const selected = category === cat.label;
                  return (
                    <Pressable
                      key={cat.label}
                      onPress={() => setCategory(cat.label)}
                      style={{
                        flexDirection: "row", alignItems: "center", gap: 4,
                        paddingHorizontal: 12, paddingVertical: 8,
                        borderRadius: RADIUS.full,
                        backgroundColor: selected ? cat.color : theme.surface2,
                        borderWidth: 1.5,
                        borderColor: selected ? cat.color : theme.border,
                      }}
                    >
                      <Text style={{ fontSize: 13 }}>{cat.icon}</Text>
                      <Text style={{ color: selected ? "#fff" : theme.textSecondary, fontWeight: "700", fontSize: 13 }}>
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <AnimatedBtn onPress={handleSave} color={theme.primary} style={{ borderRadius: RADIUS.md, padding: 16, alignItems: "center", marginTop: 4, marginBottom: 12 }}>
                <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>{isEdit ? "Update Skill" : "Save Skill"}</Text>
              </AnimatedBtn>

              <Pressable onPress={() => navigation.goBack()} style={{ alignItems: "center", paddingVertical: 10 }}>
                <Text style={{ color: theme.textSecondary, fontSize: 14 }}>Cancel</Text>
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

import { useRef, useState } from "react";
import {
  Alert,
  Animated, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StatusBar, Text, TextInput, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RADIUS, SHADOW } from "../constants/theme";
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

export default function LoginScreen({ navigation }) {
  const { theme } = useTheme();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [focused, setFocused]   = useState(null);

  const login = async () => {
    if (!email || !password) { Alert.alert("Error", "Fill all fields"); return; }
    setLoading(true);
    try {
      const res  = await API.get("/users");
      const user = res.data.find((u) => u.email === email);
      if (!user)                      { Alert.alert("Error", "Email not found");  return; }
      if (user.password !== password) { Alert.alert("Error", "Wrong password");   return; }
      navigation.reset({ index: 0, routes: [{ name: "Main", params: { user: { id: user.id, name: user.firstName + " " + user.lastName, email: user.email } } }] });
    } catch { Alert.alert("Error", "Server not responding"); }
    finally  { setLoading(false); }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: theme.primary, justifyContent: "center", alignItems: "center", marginBottom: 12, ...SHADOW.fab }}>
              <Text style={{ fontSize: 32, color: "#fff" }}>⇄</Text>
            </View>
            <Text style={{ color: theme.textPrimary, fontSize: 28, fontWeight: "800", letterSpacing: 1 }}>SkillSwap</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4 }}>Learn. Teach. Grow.</Text>
          </View>

          {/* Card */}
          <View style={{ backgroundColor: theme.surface, borderRadius: RADIUS.lg, padding: 24, borderWidth: 1, borderColor: theme.border, ...SHADOW.card }}>
            <Text style={{ color: theme.textPrimary, fontSize: 22, fontWeight: "700", marginBottom: 20 }}>Welcome Back</Text>

            <Text style={{ color: theme.textSecondary, fontSize: 11, fontWeight: "600", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>Email</Text>
            <TextInput
              style={{ backgroundColor: theme.surface2, borderWidth: 1.5, borderColor: focused === "email" ? theme.borderFocus : theme.border, borderRadius: RADIUS.md, padding: 14, color: theme.textPrimary, fontSize: 15, marginBottom: 16 }}
              placeholder="you@example.com" placeholderTextColor={theme.textMuted}
              value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"
              onFocus={() => setFocused("email")} onBlur={() => setFocused(null)}
            />

            <Text style={{ color: theme.textSecondary, fontSize: 11, fontWeight: "600", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>Password</Text>
            <TextInput
              style={{ backgroundColor: theme.surface2, borderWidth: 1.5, borderColor: focused === "pass" ? theme.borderFocus : theme.border, borderRadius: RADIUS.md, padding: 14, color: theme.textPrimary, fontSize: 15, marginBottom: 20 }}
              placeholder="••••••••" placeholderTextColor={theme.textMuted}
              secureTextEntry value={password} onChangeText={setPassword}
              onFocus={() => setFocused("pass")} onBlur={() => setFocused(null)}
            />

            <AnimatedBtn onPress={login} color={theme.primary} style={{ borderRadius: RADIUS.md, padding: 16, alignItems: "center", marginBottom: 20 }}>
              <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>{loading ? "Logging in…" : "Login"}</Text>
            </AnimatedBtn>

            <Pressable onPress={() => navigation.navigate("Signup")}>
              <Text style={{ textAlign: "center", color: theme.textSecondary, fontSize: 14 }}>
                Don't have an account? <Text style={{ color: theme.primary, fontWeight: "700" }}>Sign Up</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

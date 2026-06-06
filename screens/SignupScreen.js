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

function Field({ label, theme, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ color: theme.textSecondary, fontSize: 11, fontWeight: "600", marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</Text>
      <TextInput
        style={{ backgroundColor: theme.surface2, borderWidth: 1.5, borderColor: focused ? theme.borderFocus : theme.border, borderRadius: RADIUS.md, padding: 13, color: theme.textPrimary, fontSize: 15 }}
        placeholderTextColor={theme.textMuted}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        {...props}
      />
    </View>
  );
}

export default function SignupScreen({ navigation }) {
  const { theme } = useTheme();
  const [firstName, setFirstName]             = useState("");
  const [lastName,  setLastName]              = useState("");
  const [email,     setEmail]                 = useState("");
  const [password,  setPassword]              = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading]                 = useState(false);

  const handleSignup = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!firstName || !lastName || !email || !password || !confirmPassword) { Alert.alert("Error", "Please fill all fields"); return; }
    if (!emailRegex.test(email))          { Alert.alert("Invalid Email", "Email format is not valid"); return; }
    if (password.length < 6)              { Alert.alert("Weak Password", "Min 6 characters"); return; }
    if (password !== confirmPassword)     { Alert.alert("Error", "Passwords do not match"); return; }

    setLoading(true);
    try {
      const res = await API.post("/users", { firstName, lastName, email, password });
      const newUser = res.data;
      navigation.reset({ index: 0, routes: [{ name: "Main", params: { user: { id: newUser.id, name: firstName + " " + lastName, email } } }] });
    } catch { Alert.alert("Error", "Something went wrong!"); }
    finally  { setLoading(false); }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={{ alignItems: "center", marginBottom: 28 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.primary, justifyContent: "center", alignItems: "center", marginBottom: 10, ...SHADOW.fab }}>
              <Text style={{ fontSize: 28, color: "#fff" }}>⇄</Text>
            </View>
            <Text style={{ color: theme.textPrimary, fontSize: 26, fontWeight: "800", letterSpacing: 1 }}>SkillSwap</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4 }}>Create your account</Text>
          </View>

          {/* Card */}
          <View style={{ backgroundColor: theme.surface, borderRadius: RADIUS.lg, padding: 22, borderWidth: 1, borderColor: theme.border, ...SHADOW.card }}>
            <Text style={{ color: theme.textPrimary, fontSize: 20, fontWeight: "700", marginBottom: 18 }}>Sign Up</Text>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}><Field label="First Name" theme={theme} placeholder="John" value={firstName} onChangeText={setFirstName} /></View>
              <View style={{ flex: 1 }}><Field label="Last Name"  theme={theme} placeholder="Doe"  value={lastName}  onChangeText={setLastName} /></View>
            </View>

            <Field label="Email"            theme={theme} placeholder="you@example.com" value={email}           onChangeText={setEmail}           autoCapitalize="none" keyboardType="email-address" />
            <Field label="Password"         theme={theme} placeholder="••••••••"        value={password}        onChangeText={setPassword}        secureTextEntry />
            <Field label="Confirm Password" theme={theme} placeholder="••••••••"        value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />

            <AnimatedBtn onPress={handleSignup} color={theme.primary} style={{ borderRadius: RADIUS.md, padding: 16, alignItems: "center", marginTop: 6, marginBottom: 18 }}>
              <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>{loading ? "Creating…" : "Create Account"}</Text>
            </AnimatedBtn>

            <Pressable onPress={() => navigation.navigate("Login")}>
              <Text style={{ textAlign: "center", color: theme.textSecondary, fontSize: 14 }}>
                Already have an account? <Text style={{ color: theme.primary, fontWeight: "700" }}>Login</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

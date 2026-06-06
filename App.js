import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { ThemeProvider, useTheme } from "./context/ThemeContext";

// ── Auth Screens ──
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";

// ── Main Screens ──
import HomeScreen from "./screens/HomeScreen";
import ProfileScreen from "./screens/ProfileScreen";
import RequestsScreen from "./screens/RequestsScreen";
import SettingsScreen from "./screens/SettingsScreen";

// ── Stack-only Screens ──
import AddSkillScreen from "./screens/AddSkillScreen";
import ChatListScreen from "./screens/ChatList";
import ChatScreen from "./screens/ChatScreen";

const Stack  = createNativeStackNavigator();
const Tab    = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// ─────────────────────────────────────────────
// TAB NAVIGATOR
// ─────────────────────────────────────────────
function MainTabs({ route }) {
  const { theme } = useTheme();
  const user = route?.params?.user;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          height: Platform.OS === "android" ? 64 : 60,
          paddingBottom: Platform.OS === "android" ? 10 : 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor:   theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
      }}
    >
      <Tab.Screen
        name="Feed"
        component={HomeScreen}
        initialParams={{ user }}
        options={{ tabBarLabel: "Feed", tabBarIcon: ({ color }) => <TabIcon label="🏠" color={color} /> }}
      />
      <Tab.Screen
        name="Requests"
        component={RequestsScreen}
        initialParams={{ user }}
        options={{ tabBarLabel: "Requests", tabBarIcon: ({ color }) => <TabIcon label="⇄" color={color} /> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        initialParams={{ user }}
        options={{ tabBarLabel: "Profile", tabBarIcon: ({ color }) => <TabIcon label="👤" color={color} /> }}
      />
    </Tab.Navigator>
  );
}

function TabIcon({ label, color }) {
  return <Text style={{ fontSize: 18, color }}>{label}</Text>;
}

// ─────────────────────────────────────────────
// DRAWER CONTENT
// ─────────────────────────────────────────────
function DrawerContent({ navigation, user }) {
  const { theme } = useTheme();

  const ds = StyleSheet.create({
    container:  { flex: 1, backgroundColor: theme.bg, paddingTop: 50 },
    header:     { alignItems: "center", paddingVertical: 28, borderBottomWidth: 1, borderBottomColor: theme.border, marginBottom: 8 },
    avatar:     { width: 68, height: 68, borderRadius: 34, backgroundColor: theme.primaryD, justifyContent: "center", alignItems: "center", marginBottom: 12, shadowColor: theme.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
    avatarText: { color: "#fff", fontSize: 26, fontWeight: "800" },
    name:       { color: theme.textPrimary, fontSize: 16, fontWeight: "700" },
    email:      { color: theme.textSecondary, fontSize: 12, marginTop: 4 },
    nav:        { flex: 1, paddingHorizontal: 12, paddingTop: 8 },
    item:       { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: 12, borderRadius: 10, marginBottom: 2 },
    itemText:   { color: theme.textPrimary, fontSize: 15, fontWeight: "500" },
    logout:     { margin: 12, padding: 14, borderRadius: 12, backgroundColor: theme.danger + "18", borderWidth: 1, borderColor: theme.danger + "44", alignItems: "center" },
    logoutText: { color: theme.danger, fontSize: 15, fontWeight: "700" },
  });

  const initials = user?.name ? user.name.charAt(0).toUpperCase() : "?";

  return (
    <View style={ds.container}>
      <View style={ds.header}>
        <View style={ds.avatar}>
          <Text style={ds.avatarText}>{initials}</Text>
        </View>
        <Text style={ds.name}>{user?.name || "User"}</Text>
        <Text style={ds.email}>{user?.email || ""}</Text>
      </View>

      <View style={ds.nav}>
        {[
          { label: "🏠  Home Feed",      action: () => navigation.navigate("MainTabs", { screen: "Feed", user }) },
          { label: "⇄  Swap Requests",  action: () => navigation.navigate("MainTabs", { screen: "Requests", user }) },
          { label: "👤  My Profile",     action: () => navigation.navigate("MainTabs", { screen: "Profile", user }) },
          { label: "💬  Chat",           action: () => { navigation.closeDrawer(); navigation.getParent()?.navigate("ChatList", { user }); } },
          { label: "⚙️  Settings",       action: () => navigation.navigate("Settings") },
        ].map((item) => (
          <TouchableOpacity key={item.label} style={ds.item} onPress={item.action}>
            <Text style={ds.itemText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={ds.logout} onPress={() => navigation.getParent()?.replace("Auth")}>
        <Text style={ds.logoutText}>🚪  Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─────────────────────────────────────────────
// DRAWER NAVIGATOR
// ─────────────────────────────────────────────
function MainDrawer({ route }) {
  const { theme } = useTheme();
  const user = route?.params?.user;

  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} user={user} />}
      screenOptions={{
        headerStyle:      { backgroundColor: theme.surface },
        headerTintColor:  theme.primary,
        headerTitleStyle: { fontWeight: "bold", color: theme.textPrimary },
        drawerStyle:      { backgroundColor: theme.bg, width: 270 },
      }}
    >
      <Drawer.Screen name="MainTabs" component={MainTabs} initialParams={{ user }} options={{ title: "SkillSwap", drawerLabel: "Home" }} />
      <Drawer.Screen name="Settings" component={SettingsScreen} initialParams={{ user }} options={{ title: "Settings" }} />
    </Drawer.Navigator>
  );
}

// ─────────────────────────────────────────────
// ROOT STACK
// ─────────────────────────────────────────────
function RootNavigator() {
  const { theme } = useTheme();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Auth" component={AuthStack} />
        <Stack.Screen name="Main" component={MainDrawer} />
        <Stack.Screen
          name="AddSkill"
          component={AddSkillScreen}
          options={{ headerShown: true, headerStyle: { backgroundColor: theme.surface }, headerTintColor: theme.primary, title: "Add / Edit Skill" }}
        />
        <Stack.Screen
          name="ChatList"
          component={ChatListScreen}
          options={{ headerShown: true, headerStyle: { backgroundColor: theme.surface }, headerTintColor: theme.primary, title: "Messages" }}
        />
        <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="Login"  component={LoginScreen} />
    </Stack.Navigator>
  );
}

// ─────────────────────────────────────────────
// ROOT EXPORT — wrapped in ThemeProvider
// ─────────────────────────────────────────────
export default function App() {
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}

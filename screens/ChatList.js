import { useEffect, useRef, useState } from "react";
import { Alert, Animated, FlatList, Pressable, StatusBar, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RADIUS, SHADOW } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import API from "../services/api";

function UserCard({ item, onPress, theme }) {
  const scale = useRef(new Animated.Value(1)).current;
  const handlePressIn  = () => Animated.timing(scale, { toValue: 0.97, duration: 80,  useNativeDriver: true }).start();
  const handlePressOut = () => Animated.timing(scale, { toValue: 1,    duration: 120, useNativeDriver: true }).start();
  const initials = ((item.firstName?.[0] || "") + (item.lastName?.[0] || "")).toUpperCase();

  return (
    <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View style={[{ flexDirection: "row", alignItems: "center", backgroundColor: theme.surface, borderRadius: RADIUS.md, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: theme.border, gap: 12, transform: [{ scale }], ...SHADOW.card }]}>
        <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: theme.primaryD, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.textPrimary, fontSize: 15, fontWeight: "700" }}>{item.firstName} {item.lastName}</Text>
          <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>{item.email}</Text>
        </View>
        <Text style={{ color: theme.textMuted, fontSize: 22 }}>›</Text>
      </Animated.View>
    </Pressable>
  );
}

export default function ChatListScreen({ navigation, route }) {
  const { theme } = useTheme();
  const user = route?.params?.user;
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!user) { Alert.alert("Error", "User not found"); return; }
    API.get("/users").then((res) => setUsers(res.data.filter((u) => u.email !== user.email))).catch(() => {});
  }, []);

  const openChat = (item) => {
    navigation.navigate("Chat", {
      myUser: { id: user.id, name: user.name || user.firstName + " " + user.lastName, email: user.email },
      receiverEmail: item.email,
      receiverName:  item.firstName + " " + item.lastName,
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={["bottom"]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListHeaderComponent={
          <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12 }}>
            {users.length} user{users.length !== 1 ? "s" : ""} available
          </Text>
        }
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 80 }}>
            <Text style={{ fontSize: 44, marginBottom: 12 }}>👥</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 16 }}>No other users yet</Text>
          </View>
        }
        renderItem={({ item }) => <UserCard item={item} onPress={() => openChat(item)} theme={theme} />}
      />
    </SafeAreaView>
  );
}

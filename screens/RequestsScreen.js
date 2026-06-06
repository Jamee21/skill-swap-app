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

const STATUS_META = {
  pending:  { icon: "⏳", label: "PENDING"  },
  accepted: { icon: "✅", label: "ACCEPTED" },
  declined: { icon: "❌", label: "DECLINED" },
};

export default function RequestsScreen({ route }) {
  const { theme } = useTheme();
  const user = route?.params?.user;

  const [incoming, setIncoming]     = useState([]);
  const [outgoing, setOutgoing]     = useState([]);
  const [tab, setTab]               = useState("incoming");
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { if (user?.email) fetchRequests(); }, [user]));

  const fetchRequests = async () => {
    try {
      const res = await API.get("/swapRequests");
      setIncoming(res.data.filter((r) => r.toEmail   === user.email));
      setOutgoing(res.data.filter((r) => r.fromEmail === user.email));
    } catch { Alert.alert("Error", "Could not load requests"); }
  };

  const onRefresh = async () => { setRefreshing(true); await fetchRequests(); setRefreshing(false); };

  const updateStatus = async (id, status) => {
    try { await API.patch(`/swapRequests/${id}`, { status }); fetchRequests(); }
    catch { Alert.alert("Error", "Could not update request"); }
  };

  const deleteRequest = async (id) => {
    try { await API.delete(`/swapRequests/${id}`); fetchRequests(); }
    catch { Alert.alert("Error", "Could not delete request"); }
  };

  const statusColor = (status) => {
    if (status === "accepted") return theme.success;
    if (status === "declined") return theme.danger;
    return theme.warning;
  };

  const renderCard = ({ item, isIncoming }) => {
    const meta  = STATUS_META[item.status] || STATUS_META.pending;
    const color = statusColor(item.status);
    return (
      <View style={{ flexDirection: "row", backgroundColor: theme.surface, borderRadius: RADIUS.md, marginBottom: 12, overflow: "hidden", borderWidth: 1, borderColor: theme.border, ...SHADOW.card }}>
        <View style={{ width: 4, backgroundColor: color }} />
        <View style={{ flex: 1, padding: 14 }}>
          {/* Top */}
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <Text style={{ color: theme.textPrimary, fontSize: 15, fontWeight: "700", flex: 1 }}>
              {isIncoming ? item.fromName : `To: ${item.toName}`}
            </Text>
            <View style={{ backgroundColor: color + "22", borderWidth: 1, borderColor: color, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full }}>
              <Text style={{ color, fontSize: 11, fontWeight: "700" }}>{meta.icon} {meta.label}</Text>
            </View>
          </View>

          {/* Swap pills */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ flex: 1, backgroundColor: theme.surface2, borderRadius: RADIUS.sm, padding: 10, borderWidth: 1, borderColor: theme.border }}>
              <Text style={{ color: theme.textMuted, fontSize: 10, fontWeight: "600", textTransform: "uppercase", marginBottom: 3 }}>{isIncoming ? "Offers" : "You offer"}</Text>
              <Text style={{ color: theme.textPrimary, fontSize: 13, fontWeight: "700" }}>{item.offersSkill}</Text>
            </View>
            <Text style={{ color: theme.accent, fontSize: 20, fontWeight: "800" }}>⇄</Text>
            <View style={{ flex: 1, backgroundColor: theme.surface2, borderRadius: RADIUS.sm, padding: 10, borderWidth: 1, borderColor: theme.border }}>
              <Text style={{ color: theme.textMuted, fontSize: 10, fontWeight: "600", textTransform: "uppercase", marginBottom: 3 }}>{isIncoming ? "Wants" : "You want"}</Text>
              <Text style={{ color: theme.textPrimary, fontSize: 13, fontWeight: "700" }}>{item.wantsSkill}</Text>
            </View>
          </View>

          {/* Actions */}
          {item.status === "pending" && isIncoming && (
            <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
              <AnimatedBtn onPress={() => updateStatus(item.id, "accepted")} color={theme.success} style={{ flex: 1, paddingVertical: 10, borderRadius: RADIUS.sm, alignItems: "center" }}>
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>✓  Accept</Text>
              </AnimatedBtn>
              <AnimatedBtn onPress={() => updateStatus(item.id, "declined")} color={theme.danger} style={{ flex: 1, paddingVertical: 10, borderRadius: RADIUS.sm, alignItems: "center" }}>
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>✕  Decline</Text>
              </AnimatedBtn>
            </View>
          )}
          {item.status === "pending" && !isIncoming && (
            <AnimatedBtn onPress={() => deleteRequest(item.id)} color={theme.danger} style={{ marginTop: 12, paddingVertical: 10, borderRadius: RADIUS.sm, alignItems: "center" }}>
              <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13 }}>Cancel Request</Text>
            </AnimatedBtn>
          )}
        </View>
      </View>
    );
  };

  const pendingCount = incoming.filter((r) => r.status === "pending").length;
  const data = tab === "incoming" ? incoming : outgoing;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={["top"]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.bg} />

      {/* Header */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.border }}>
        <Text style={{ color: theme.textPrimary, fontSize: 24, fontWeight: "800" }}>Swap Requests</Text>
        {pendingCount > 0 && (
          <View style={{ backgroundColor: theme.warning + "22", borderWidth: 1, borderColor: theme.warning, paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full }}>
            <Text style={{ color: theme.warning, fontSize: 12, fontWeight: "700" }}>{pendingCount} pending</Text>
          </View>
        )}
      </View>

      {/* Toggle */}
      <View style={{ flexDirection: "row", margin: 14, backgroundColor: theme.surface, borderRadius: RADIUS.md, padding: 4, borderWidth: 1, borderColor: theme.border }}>
        {["incoming", "outgoing"].map((t) => (
          <Pressable
            key={t}
            style={{ flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: RADIUS.sm, backgroundColor: tab === t ? theme.primaryD : "transparent" }}
            onPress={() => setTab(t)}
          >
            <Text style={{ color: tab === t ? "#fff" : theme.textSecondary, fontWeight: "600", fontSize: 14 }}>
              {t === "incoming" ? `Incoming${incoming.length > 0 ? ` (${incoming.length})` : ""}` : `Sent${outgoing.length > 0 ? ` (${outgoing.length})` : ""}`}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => renderCard({ item, isIncoming: tab === "incoming" })}
        contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 80 }}>
            <Text style={{ fontSize: 44, marginBottom: 12 }}>{tab === "incoming" ? "📭" : "📤"}</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 16 }}>{tab === "incoming" ? "No incoming requests" : "No sent requests"}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

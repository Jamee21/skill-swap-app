import { useCallback, useEffect, useRef, useState } from "react";
import {
    FlatList,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    Text,
    TouchableWithoutFeedback,
    View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import ChatBubble from "../components/ChatBubble";
import MessageInput from "../components/MessageInput";
import API from "../services/api";

export default function ChatScreen({ route }) {
  const myUser = route?.params?.myUser;
  const receiverEmail = route?.params?.receiverEmail;
  const receiverName = route?.params?.receiverName;

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const flatListRef = useRef();
  const isAtBottomRef = useRef(true);

  const insets = useSafeAreaInsets();

  if (!myUser || !receiverEmail) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>User not found / Invalid chat</Text>
      </View>
    );
  }

  const getMessages = useCallback(async () => {
    try {
      const res = await API.get("/messages");

      const filtered = res.data.filter(
        (m) =>
          (m.senderEmail === myUser.email &&
            m.receiverEmail === receiverEmail) ||
          (m.senderEmail === receiverEmail &&
            m.receiverEmail === myUser.email)
      );

      setMessages(filtered);
    } catch (error) {
      console.log("GET MSG ERROR:", error);
    }
  }, [myUser.email, receiverEmail]);

  useEffect(() => {
    getMessages();
    const interval = setInterval(getMessages, 2500);
    return () => clearInterval(interval);
  }, [getMessages]);

  useEffect(() => {
    if (isAtBottomRef.current) {
      requestAnimationFrame(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });
    }
  }, [messages]);

  const handleScroll = (event) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    const threshold = 30;

    const isBottom =
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - threshold;

    isAtBottomRef.current = isBottom;
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    const newMsg = {
      senderEmail: myUser.email,
      receiverEmail,
      senderName: myUser.name || myUser.firstName + " " + myUser.lastName,
      text: message,
      time: new Date().toLocaleTimeString(),
    };

    try {
      await API.post("/messages", newMsg);
      setMessage("");

      getMessages();

      requestAnimationFrame(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });

    } catch (error) {
      console.log("SEND ERROR:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >

        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1 }}>

            <View style={styles.header}>
              <Text style={styles.headerName}>{receiverName}</Text>
              <Text style={styles.headerEmail}>{receiverEmail}</Text>
            </View>

            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              contentContainerStyle={{
                padding: 10,
                paddingBottom: 160,
              }}
              renderItem={({ item }) => (
                <ChatBubble
                  item={item}
                  isMe={item.senderEmail === myUser.email}
                />
              )}
            />

            <View
              style={{
                paddingHorizontal: 10,
                paddingBottom: Math.max(insets.bottom, 12),
                backgroundColor: "#ECE5DD",
                borderTopWidth: 0.5,
                borderColor: "#ddd",
              }}
            >
              <MessageInput
                value={message}
                setValue={setMessage}
                onSend={sendMessage}
              />
            </View>

          </View>
        </TouchableWithoutFeedback>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: "#ECE5DD",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    paddingVertical: 12,
    backgroundColor: "#075E54",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },

  headerName: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  headerEmail: {
    color: "#D9FDD3",
    fontSize: 12,
    marginTop: 2,
  },
};
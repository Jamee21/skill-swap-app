import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function ChatBubble({ item, isMe }) {
  return (
    <View
      style={[
        styles.bubble,
        isMe ? styles.myBubble : styles.otherBubble
      ]}
    >
      <Text style={{ color: isMe ? "#fff" : "#000" }}>
        {item.text}
      </Text>

      <Text style={styles.time}>{item.time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: "75%",
    padding: 10,
    marginVertical: 5,
    borderRadius: 10
  },
  myBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#075E54",
    borderBottomRightRadius: 0
  },
  otherBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderBottomLeftRadius: 0
  },
  time: {
    fontSize: 10,
    marginTop: 5,
    color: "gray",
    alignSelf: "flex-end"
  }
});
import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
} from "react-native";

export default function MessageInput({ value, setValue, onSend }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>

        <TextInput
          value={value}
          onChangeText={setValue}
          placeholder="Type a message..."
          style={styles.input}
          multiline
        />

        <TouchableOpacity onPress={onSend} style={styles.button}>
          <Text style={{ color: "white", fontWeight: "bold" }}>Send</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 10,
    paddingBottom: Platform.OS === "ios" ? 25 : 10,

    // ⭐ FLOATING EFFECT
    backgroundColor: "#ECE5DD",
  },

  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "white",
    borderRadius: 25,
    paddingHorizontal: 12,
    paddingVertical: 8,

    // ⭐ Shadow like WhatsApp
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },

  input: {
    flex: 1,
    maxHeight: 100,
    fontSize: 16,
    paddingHorizontal: 10,
  },

  button: {
    backgroundColor: "#075E54",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginLeft: 8,
  },
});
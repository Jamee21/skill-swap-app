import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert
} from "react-native";
import API from "../services/api"; 
export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Fill all fields");
      return;
    }
    try {
      const res = await API.get("/users");
      const user = res.data.find(
        (u) => u.email === email && u.password === password
      );
      if (user) {
        Alert.alert("Success", "Login Successful!");
        navigation.replace("Home");
      } else {
        Alert.alert("Error", "Invalid Email or Password");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Server not responding");
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#aaa"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#aaa"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TouchableOpacity style={styles.button} onPress={login}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
        <Text style={styles.signupText}>
          Create new account
        </Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
    justifyContent: "center",
    padding: 20
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#FF3B3F"
  },
  input: {
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    borderColor: "#FF3B3F",
    padding: 14,
    marginBottom: 15,
    borderRadius: 10,
    color: "#fff"
  },
  button: {
    backgroundColor: "#FF3B3F",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold"
  },

  signupText: {
    textAlign: "center",
    marginTop: 20,
    color: "#FF3B3F",
    fontSize: 15
  }
});
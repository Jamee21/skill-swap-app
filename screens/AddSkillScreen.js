import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert
} from "react-native";
import API from "../services/api";
export default function AddSkillScreen({ route, navigation }) {
  const { editData } = route.params || {};
  const [skill, setSkill] = useState("");
  const [experience, setExperience] = useState("");
  const [email, setEmail] = useState("");
  useEffect(() => {
    if (editData) {
      setSkill(editData.skill);
      setExperience(editData.experience);
      setEmail(editData.email);
    }
  }, []);
  const handleSave = async () => {
    if (!skill || !experience || !email) {
      Alert.alert("Error", "Fill all fields");
      return;
    }
    try {
      if (editData) {   
        await API.put(`/skills/${editData.id}`, {
          skill,
          experience,
          email
        });
        Alert.alert("Success", "Skill Updated!");
      } else {
        await API.post("/skills", {
          skill,
          experience,
          email
        });
        Alert.alert("Success", "Skill Added!");
      }
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong");
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {editData ? "Edit Skill" : "Add Skill"}
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Skill"
        placeholderTextColor="#aaa"
        value={skill}
        onChangeText={setSkill}
      />
      <TextInput
        style={styles.input}
        placeholder="Experience"
        placeholderTextColor="#aaa"
        value={experience}
        onChangeText={setExperience}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#aaa"
        value={email}
        onChangeText={setEmail}
      />
      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.btnText}>
          {editData ? "Update" : "Save"}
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
    color: "#FF3B3F",
    fontSize: 26,
    textAlign: "center",
    marginBottom: 20
  },
  input: {
    backgroundColor: "#1A1A1A",
    borderColor: "#FF3B3F",
    borderWidth: 1,
    padding: 14,
    marginBottom: 15,
    borderRadius: 10,
    color: "#fff"
  },
  button: {
    backgroundColor: "#FF3B3F",
    padding: 15,
    borderRadius: 10,
    alignItems: "center"
  },
  btnText: { color: "#fff", fontWeight: "bold" }
});
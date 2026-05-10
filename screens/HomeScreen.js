import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert
} from "react-native";
import API from "../services/api";
export default function HomeScreen({ navigation }) {
  const [skills, setSkills] = useState([]);
  useEffect(() => {
    fetchSkills();
  }, []);
  const fetchSkills = async () => {
    try {
      const res = await API.get("/skills");
      setSkills(res.data);
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to load skills");
    }
  };
  const deleteSkill = async (id) => {
    try {
      await API.delete(`/skills/${id}`);
      fetchSkills(); // refresh list
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Delete failed");
    }
  };
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.skill}</Text>
      <Text style={styles.text}>Exp: {item.experience}</Text>
      <Text style={styles.text}>{item.email}</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() =>
            navigation.navigate("AddSkill", {
              editData: item
            })
          }
        >
          <Text style={styles.btnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => deleteSkill(item.id)}
        >
          <Text style={styles.btnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Skills</Text>
      <FlatList
        data={skills}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={{ color: "#aaa", textAlign: "center" }}>
            No Skills Yet
          </Text>
        }
      />
      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => navigation.navigate("AddSkill")}
      >
        <Text style={styles.btnText}>+ Add Skill</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0D0D", padding: 20 },
  heading: {
    color: "#FF3B3F",
    fontSize: 28,
    textAlign: "center",
    marginBottom: 20
  },
  card: {
    backgroundColor: "#1A1A1A",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#FF3B3F"
  },
  title: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  text: { color: "#ccc", marginTop: 5 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10
  },
  editBtn: {
    backgroundColor: "#FFA500",
    padding: 10,
    borderRadius: 8
  },
  deleteBtn: {
    backgroundColor: "#FF3B3F",
    padding: 10,
    borderRadius: 8
  },
  addBtn: {
    backgroundColor: "#FF3B3F",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20
  },

  btnText: { color: "#fff", fontWeight: "bold" }
});
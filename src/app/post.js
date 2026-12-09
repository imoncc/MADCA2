import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { checkPost } from "../filter";

const categories = ["Lost and found", "Help", "Services", "General"];

// The Post screen: a form that saves a new notice or event to Firebase.
export default function Post() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [type, setType] = useState("notice");

  // Runs when Post is tapped: checks the form, runs the scam filter, then saves to Firebase.
  async function handlePost() {
    if (title.trim() === "" || description.trim() === "") {
      Alert.alert("Missing info", "Please enter a title and a description.");
      return;
    }

    const problem = checkPost(title + " " + description);
    if (problem) {
      Alert.alert("Post blocked", problem);
      return;
    }

    try {
      await addDoc(collection(db, "posts"), {
        title: title.trim(),
        description: description.trim(),
        category,
        type,
        createdAt: serverTimestamp(),
      });
      setTitle("");
      setDescription("");
      Alert.alert("Posted", "Your post is now live.");
    } catch (error) {
      Alert.alert("Error", "Could not save your post. Check your connection.");
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>What are you posting?</Text>
      <View style={styles.row}>
        {["notice", "event"].map((t) => (
          <Pressable key={t} onPress={() => setType(t)} style={[styles.chip, type === t && styles.chipActive]}>
            <Text style={[styles.chipText, type === t && styles.chipTextActive]}>{t === "notice" ? "Notice" : "Event"}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Category</Text>
      <View style={styles.row}>
        {categories.map((c) => (
          <Pressable key={c} onPress={() => setCategory(c)} style={[styles.chip, category === c && styles.chipActive]}>
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Title</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="e.g. Lost cat near Elm Park" />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, { height: 110, textAlignVertical: "top" }]}
        value={description}
        onChangeText={setDescription}
        placeholder="Share the facts. Don't name people."
        multiline
      />

      <Pressable style={styles.button} onPress={handlePost}>
        <Text style={styles.buttonText}>Post</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF8F5" },
  label: { fontSize: 15, fontWeight: "bold", color: "#2B2F36", marginTop: 16, marginBottom: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1, borderColor: "#1F7A6D", backgroundColor: "#FFFFFF" },
  chipActive: { backgroundColor: "#1F7A6D" },
  chipText: { color: "#1F7A6D" },
  chipTextActive: { color: "#FFFFFF" },
  input: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5E2DC", borderRadius: 8, padding: 10, fontSize: 15 },
  button: { backgroundColor: "#1F7A6D", borderRadius: 10, padding: 14, alignItems: "center", marginTop: 24 },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
});
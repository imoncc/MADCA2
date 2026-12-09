import { useEffect, useState } from "react";
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "./firebase";

const categories = ["All", "Lost and found", "Help", "Services", "General"];

// The list screen used by both Board and Events; "type" decides which posts it shows.
export default function PostList({ type }) {
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // Runs once when the screen appears and starts listening to Firebase.
  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));

    // Runs now and again every time the posts in Firebase change.
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setPosts(list);
    });
    return unsubscribe;
  }, []);

  // Asks the user to confirm, then deletes one post from Firebase.
  function confirmDelete(id) {
    Alert.alert("Delete post", "Are you sure you want to delete this post?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        // Runs only if the user taps Delete; removes the document from Firebase.
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "posts", id));
          } catch (error) {
            Alert.alert("Error", "Could not delete the post.");
          }
        },
      },
    ]);
  }

  // Keeps only the posts that match the tab type, the category chip and the search text.
  const shown = posts.filter((p) => {
    const matchesType = p.type === type;
    const matchesCategory = filter === "All" || p.category === filter;
    const text = (p.title + " " + p.description).toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    return matchesType && matchesCategory && matchesSearch;
  });

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        value={search}
        onChangeText={setSearch}
        placeholder="Search posts..."
      />

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {categories.map((c) => (
            <Pressable key={c} onPress={() => setFilter(c)} style={[styles.chip, filter === c && styles.chipActive]}>
              <Text style={[styles.chipText, filter === c && styles.chipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>Nothing here yet. Be the first to post.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardCategory}>{item.category}</Text>
            <Text style={styles.cardText}>{item.description}</Text>
            <Pressable onPress={() => confirmDelete(item.id)} style={styles.deleteButton}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF8F5" },
  search: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5E2DC", borderRadius: 8, padding: 10, fontSize: 15, marginHorizontal: 12, marginTop: 12 },
  chipRow: { padding: 12, gap: 8 },
  chip: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1, borderColor: "#1F7A6D", backgroundColor: "#FFFFFF" },
  chipActive: { backgroundColor: "#1F7A6D" },
  chipText: { color: "#1F7A6D" },
  chipTextActive: { color: "#FFFFFF" },
  card: { backgroundColor: "#FFFFFF", borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: "#E5E2DC" },
  cardTitle: { fontSize: 17, fontWeight: "bold", color: "#2B2F36" },
  cardCategory: { fontSize: 12, color: "#F2994A", marginVertical: 4 },
  cardText: { fontSize: 15, color: "#2B2F36" },
  deleteButton: { alignSelf: "flex-end", marginTop: 8 },
  deleteText: { color: "#D64545", fontWeight: "bold" },
  empty: { textAlign: "center", marginTop: 40, color: "#6B6F76" },
});
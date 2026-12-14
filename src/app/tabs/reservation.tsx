import { useAuth } from "@/context/AuthContext";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function ReservationScreen() {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>Please log in to reserve a table</Text>
        <Pressable style={styles.btn} onPress={() => router.push("/login")}>
          <Text style={styles.btnText}>Log In</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <Text style={styles.title}>Reserve a Table</Text>
      <Text style={styles.msg}>Table reservations coming soon.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: "rgb(183,181,182)", justifyContent: "center", alignItems: "center", gap: 16 },
  title: { fontSize: 22, fontWeight: "bold", color: "rgb(97,5,5)" },
  msg: { color: "#555", textAlign: "center", paddingHorizontal: 32 },
  btn: { backgroundColor: "rgb(100,35,5)", paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  btnText: { color: "white", fontWeight: "bold" },
});

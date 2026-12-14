import { useAuth } from "@/context/AuthContext";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.heading}>My Account</Text>
        <Text style={styles.msg}>Sign in to access your profile</Text>
        <Pressable style={styles.btn} onPress={() => router.push("/login")}>
          <Text style={styles.btnText}>Sign In</Text>
        </Pressable>
        <Pressable style={styles.btnOutline} onPress={() => router.push("/signup")}>
          <Text style={styles.btnOutlineText}>Create Account</Text>
        </Pressable>
      </View>
    );
  }

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.username.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user.username}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.role}>{user.role}</Text>
      </View>

      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "rgb(183,181,182)", padding: 20, alignItems: "center" },
  center: { flex: 1, backgroundColor: "rgb(183,181,182)", justifyContent: "center", alignItems: "center", gap: 14 },
  heading: { fontSize: 24, fontWeight: "bold", color: "rgb(97,5,5)" },
  msg: { color: "#555", textAlign: "center", paddingHorizontal: 32 },
  btn: { backgroundColor: "rgb(100,35,5)", paddingHorizontal: 32, paddingVertical: 12, borderRadius: 8, width: 200, alignItems: "center" },
  btnText: { color: "white", fontWeight: "bold", fontSize: 15 },
  btnOutline: { borderWidth: 2, borderColor: "rgb(100,35,5)", paddingHorizontal: 32, paddingVertical: 12, borderRadius: 8, width: 200, alignItems: "center" },
  btnOutlineText: { color: "rgb(100,35,5)", fontWeight: "bold", fontSize: 15 },
  card: { backgroundColor: "white", borderRadius: 16, padding: 24, alignItems: "center", width: "100%", marginTop: 40, elevation: 3, gap: 6 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: "rgb(100,35,5)", justifyContent: "center", alignItems: "center", marginBottom: 8 },
  avatarText: { color: "white", fontSize: 32, fontWeight: "bold" },
  name: { fontSize: 20, fontWeight: "bold", color: "rgb(97,5,5)" },
  email: { fontSize: 14, color: "#555" },
  role: { fontSize: 13, color: "#888", textTransform: "capitalize" },
  logoutBtn: { marginTop: 24, backgroundColor: "rgb(100,35,5)", paddingHorizontal: 40, paddingVertical: 14, borderRadius: 8, width: "100%", alignItems: "center" },
  logoutText: { color: "white", fontWeight: "bold", fontSize: 16 },
});

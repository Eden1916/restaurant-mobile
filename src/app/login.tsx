import { useAuth } from "@/context/AuthContext";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { Eye, EyeOff, Lock, Mail } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    setError("");
    if (!email.trim()) { setError("Email is required."); return; }
    if (!password) { setError("Password is required."); return; }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace((redirect as "/" | "/cart") ?? "/");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to place your order</Text>

        <Text style={styles.label}>Email</Text>
        <View style={styles.inputRow}>
          <Mail size={16} color="#aaa" style={styles.inputIcon} />
          <TextInput
            style={styles.inputFlex}
            placeholder="you@example.com"
            placeholderTextColor="#aaa"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <Text style={styles.label}>Password</Text>
        <View style={styles.inputRow}>
          <Lock size={16} color="#aaa" style={styles.inputIcon} />
          <TextInput
            style={styles.inputFlex}
            placeholder="••••••••"
            placeholderTextColor="#aaa"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <Pressable style={styles.eyeBtn} onPress={() => setShowPassword((v) => !v)}>
            {showPassword
              ? <EyeOff size={18} color="#888" />
              : <Eye size={18} color="#888" />}
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[styles.btn, submitting && styles.btnDisabled]}
          onPress={handleLogin}
          disabled={submitting}
        >
          {submitting
            ? <ActivityIndicator color="white" />
            : <Text style={styles.btnText}>Sign In</Text>}
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <Link href={{ pathname: "/signup", params: { redirect } }} style={styles.link}>
            Sign up
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "rgb(183, 181, 182)", justifyContent: "center", padding: 20 },
  card: { backgroundColor: "white", borderRadius: 12, padding: 24, elevation: 4 },
  title: { fontSize: 24, fontWeight: "bold", color: "rgb(97, 5, 5)", textAlign: "center", marginBottom: 4 },
  subtitle: { textAlign: "center", color: "#666", marginBottom: 24 },
  label: { fontSize: 13, fontWeight: "600", color: "#333", marginBottom: 4, marginTop: 12 },
  inputRow: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#ddd", borderRadius: 8, backgroundColor: "#f9f9f9" },
  inputIcon: { marginLeft: 12 },
  inputFlex: { flex: 1, paddingHorizontal: 10, paddingVertical: 12, fontSize: 15, color: "#111" },
  eyeBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  error: { color: "#c0392b", marginTop: 10, textAlign: "center", fontSize: 13 },
  btn: { backgroundColor: "rgb(100, 35, 5)", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 20 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "white", fontWeight: "bold", fontSize: 16 },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  footerText: { color: "#555" },
  link: { color: "rgb(100, 35, 5)", fontWeight: "bold" },
});

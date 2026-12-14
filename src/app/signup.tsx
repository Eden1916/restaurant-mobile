import { useAuth } from "@/context/AuthContext";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

export default function SignupScreen() {
  const { signup } = useAuth();
  const router = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!username.trim()) e.username = "Username is required.";
    else if (!/^[a-zA-Z\s]+$/.test(username)) e.username = "Username must contain only letters and spaces.";
    else if (username.trim().length < 2) e.username = "Username must be at least 2 characters.";
    if (!email.trim()) e.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Enter a valid email address.";
    if (!password) e.password = "Password is required.";
    else if (password.length < 6) e.password = "Password must be at least 6 characters.";
    if (password !== confirm) e.confirm = "Passwords do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSignup() {
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await signup(username.trim(), email.trim(), password);
      router.replace((redirect as "/" | "/cart") ?? "/");
    } catch (e: unknown) {
      setServerError(e instanceof Error ? e.message : "Signup failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Join us to start ordering</Text>

          <Text style={styles.label}>Username</Text>
          <View style={[styles.inputRow, errors.username && styles.inputRowError]}>
            <User size={16} color="#aaa" style={styles.inputIcon} />
            <TextInput
              style={styles.inputFlex}
              placeholder="Abebe Bikila"
              placeholderTextColor="#aaa"
              value={username}
              onChangeText={setUsername}
            />
          </View>
          {errors.username ? <Text style={styles.fieldError}>{errors.username}</Text> : null}

          <Text style={styles.label}>Email</Text>
          <View style={[styles.inputRow, errors.email && styles.inputRowError]}>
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
          {errors.email ? <Text style={styles.fieldError}>{errors.email}</Text> : null}

          <Text style={styles.label}>Password</Text>
          <View style={[styles.inputRow, errors.password && styles.inputRowError]}>
            <Lock size={16} color="#aaa" style={styles.inputIcon} />
            <TextInput
              style={styles.inputFlex}
              placeholder="At least 6 characters"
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
          {errors.password ? <Text style={styles.fieldError}>{errors.password}</Text> : null}

          <Text style={styles.label}>Confirm password</Text>
          <View style={[styles.inputRow, errors.confirm && styles.inputRowError]}>
            <Lock size={16} color="#aaa" style={styles.inputIcon} />
            <TextInput
              style={styles.inputFlex}
              placeholder="Repeat your password"
              placeholderTextColor="#aaa"
              secureTextEntry={!showConfirm}
              value={confirm}
              onChangeText={setConfirm}
            />
            <Pressable style={styles.eyeBtn} onPress={() => setShowConfirm((v) => !v)}>
              {showConfirm
                ? <EyeOff size={18} color="#888" />
                : <Eye size={18} color="#888" />}
            </Pressable>
          </View>
          {errors.confirm ? <Text style={styles.fieldError}>{errors.confirm}</Text> : null}

          {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

          <Pressable
            style={[styles.btn, submitting && styles.btnDisabled]}
            onPress={handleSignup}
            disabled={submitting}
          >
            {submitting
              ? <ActivityIndicator color="white" />
              : <Text style={styles.btnText}>Create Account</Text>}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href={{ pathname: "/login", params: { redirect } }} style={styles.link}>
              Sign in
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "rgb(183, 181, 182)" },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 20 },
  card: { backgroundColor: "white", borderRadius: 12, padding: 24, elevation: 4 },
  title: { fontSize: 24, fontWeight: "bold", color: "rgb(97, 5, 5)", textAlign: "center", marginBottom: 4 },
  subtitle: { textAlign: "center", color: "#666", marginBottom: 24 },
  label: { fontSize: 13, fontWeight: "600", color: "#333", marginBottom: 4, marginTop: 12 },
  inputRow: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#ddd", borderRadius: 8, backgroundColor: "#f9f9f9" },
  inputRowError: { borderColor: "#c0392b" },
  inputIcon: { marginLeft: 12 },
  inputFlex: { flex: 1, paddingHorizontal: 10, paddingVertical: 12, fontSize: 15, color: "#111" },
  eyeBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  fieldError: { color: "#c0392b", fontSize: 12, marginTop: 2 },
  serverError: { color: "#c0392b", marginTop: 10, textAlign: "center", fontSize: 13 },
  btn: { backgroundColor: "rgb(100, 35, 5)", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 20 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "white", fontWeight: "bold", fontSize: 16 },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  footerText: { color: "#555" },
  link: { color: "rgb(100, 35, 5)", fontWeight: "bold" },
});

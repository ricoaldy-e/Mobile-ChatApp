import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { Ionicons } from "@expo/vector-icons";
import {
  auth,
  db,
  signInWithEmailAndPassword,
  collection,
  query,
  where,
  getDocs,
} from "../firebase";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
    identity: "",
    password: "",
  });

  const handleLogin = async () => {
    setErrors({ identity: "", password: "" });
    let isValid = true;
    let newErrors = { identity: "", password: "" };

    if (!identity.trim()) {
      newErrors.identity = "Username atau Email wajib diisi";
      isValid = false;
    }
    
    if (!password) {
      newErrors.password = "Password wajib diisi";
      isValid = false;
    } else if (password.length < 6) {
        newErrors.password = "Password terlalu pendek";
        isValid = false;
    }

    if (!isValid) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      let emailToLogin = identity;
      const isEmail = identity.includes("@");

      if (!isEmail) {
        const q = query(
          collection(db, "users"),
          where("username", "==", identity.toLowerCase())
        );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setErrors(prev => ({ ...prev, identity: "Username tidak ditemukan" }));
          setLoading(false);
          return;
        }

        const userData = querySnapshot.docs[0].data() as { email: string };
        emailToLogin = userData.email;
      }

      await signInWithEmailAndPassword(auth, emailToLogin, password);

    } catch (error: any) {
      if (error.code === "auth/user-not-found" || error.code === "auth/invalid-credential") {
        setErrors(prev => ({...prev, identity: "Akun tidak ditemukan atau password salah"}));
      } else if (error.code === "auth/wrong-password") {
        setErrors(prev => ({...prev, password: "Kata sandi salah"}));
      } else if (error.code === "auth/invalid-email") {
        setErrors(prev => ({...prev, identity: "Format email tidak valid"}));
      } else if (error.code === "auth/network-request-failed") {
        Alert.alert("Koneksi Error", "Periksa koneksi internet Anda.");
      } else {
        Alert.alert("Gagal", "Terjadi kesalahan sistem.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#F5F7FA" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Ionicons name="chatbubbles" size={42} color="#FFF" />
            </View>
            <View style={styles.logoBlob} />
          </View>
          <Text style={styles.title}>Selamat Datang</Text>
          <Text style={styles.subtitle}>Masuk untuk melanjutkan aktivitas</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Username atau Email</Text>
            <View style={[styles.inputWrapper, errors.identity ? styles.inputError : null]}>
              <Ionicons name="person-outline" size={20} color={errors.identity ? "#FF3B30" : "#A0A0A0"} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Masukkan username/email"
                placeholderTextColor="#B0B0B0"
                value={identity}
                onChangeText={(text) => {
                  setIdentity(text);
                  if (errors.identity) setErrors(prev => ({...prev, identity: ""}));
                }}
                autoCapitalize="none"
                editable={!loading}
              />
            </View>
            {errors.identity ? <Text style={styles.errorText}>{errors.identity}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputWrapper, errors.password ? styles.inputError : null]}>
              <Ionicons name="lock-closed-outline" size={20} color={errors.password ? "#FF3B30" : "#A0A0A0"} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Kata sandi Anda"
                placeholderTextColor="#B0B0B0"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors(prev => ({...prev, password: ""}));
                }}
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color="#B0B0B0" />
              </TouchableOpacity>
            </View>
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Masuk</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Belum memiliki akun? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Register")}>
            <Text style={styles.linkText}>Daftar Sekarang</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FA" },
  scrollContent: { padding: 24, flexGrow: 1, justifyContent: "center" },
  headerContainer: { alignItems: "center", marginBottom: 40 },
  logoContainer: { position: "relative", marginBottom: 24, alignItems: "center", justifyContent: "center" },
  logoCircle: {
    width: 80, height: 80, borderRadius: 26, backgroundColor: "#007AFF",
    justifyContent: "center", alignItems: "center", zIndex: 2,
    elevation: 10, shadowColor: "#007AFF", shadowOpacity: 0.4, shadowOffset: { width: 0, height: 8 },
    transform: [{ rotate: "-5deg" }],
  },
  logoBlob: {
    position: "absolute", width: 70, height: 70, borderRadius: 24, backgroundColor: "#5AC8FA",
    top: 5, right: -5, zIndex: 1, opacity: 0.6, transform: [{ rotate: "10deg" }],
  },
  title: { fontSize: 28, fontWeight: "800", color: "#1C1C1E", marginBottom: 8 },
  subtitle: { fontSize: 15, color: "#8E8E93", textAlign: "center" },
  card: {
    backgroundColor: "#FFFFFF", borderRadius: 24, padding: 24, elevation: 5,
    shadowColor: "#000", shadowOpacity: 0.08, shadowOffset: { width: 0, height: 4 }, marginBottom: 30,
  },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 8, color: "#3A3A3C", marginLeft: 4 },
  inputWrapper: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#F2F4F7",
    borderRadius: 16, paddingHorizontal: 16, borderWidth: 1.5, borderColor: "transparent",
  },
  inputError: { backgroundColor: "#FFF0F0", borderColor: "#FF3B30" },
  errorText: { color: "#FF3B30", fontSize: 12, marginTop: 6, marginLeft: 4, fontWeight: "500" },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, paddingVertical: 16, fontSize: 16, color: "#1C1C1E", fontWeight: "500" },
  button: {
    backgroundColor: "#007AFF", paddingVertical: 18, borderRadius: 16, alignItems: "center",
    marginTop: 12, elevation: 4, shadowColor: "#007AFF", shadowOpacity: 0.3, shadowOffset: { width: 0, height: 4 },
  },
  buttonDisabled: { opacity: 0.7, backgroundColor: "#A0A0A0" },
  buttonText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 10 },
  footerText: { color: "#8E8E93", fontSize: 14 },
  linkText: { color: "#007AFF", fontSize: 14, fontWeight: "700" },
});
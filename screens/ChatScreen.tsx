import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { Ionicons } from "@expo/vector-icons";

import {
  auth,
  signOut,
  messagesCollection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "../firebase";
import { RootStackParamList } from "../App";
import ConfirmModal from "../components/ConfirmModal";

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

export interface Message {
  id: string;
  text: string;
  user: string;
  imageUrl?: string | null;
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  } | null;
}

export default function ChatScreen({ navigation }: Props) {
  const userName = auth.currentUser?.email || "Anonymous";

  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [logoutVisible, setLogoutVisible] = useState(false);

  const storageKey = auth.currentUser
    ? `chatHistory_${auth.currentUser.uid}`
    : "chatHistory_guest";

  useEffect(() => {
    let unsub: (() => void) | undefined;

    const init = async () => {
      try {
        const saved = await AsyncStorage.getItem(storageKey);
        if (saved) {
          setMessages(JSON.parse(saved) as Message[]);
        }
      } catch (e) {}

      const q = query(messagesCollection, orderBy("createdAt", "asc"));
      unsub = onSnapshot(q, async (snapshot) => {
        const list: Message[] = [];
        snapshot.forEach((doc) =>
          list.push({ id: doc.id, ...(doc.data() as Omit<Message, "id">) })
        );
        setMessages(list);

        try {
          await AsyncStorage.setItem(storageKey, JSON.stringify(list));
        } catch (e) {}
      });
    };

    init();

    return () => {
      if (unsub) unsub();
    };
  }, [storageKey]);

  const sendMessage = async () => {
    const trimmedMessage = message.trim();
    
    if (!trimmedMessage && !pendingImage) {
      return;
    }

    if (trimmedMessage.length > 1000) {
      alert("Pesan terlalu panjang. Maksimal 1000 karakter.");
      return;
    }

    try {
      setSending(true);
      await addDoc(messagesCollection, {
        text: trimmedMessage,
        user: userName,
        imageUrl: pendingImage || null,
        createdAt: serverTimestamp(),
      });

      setMessage("");
      setPendingImage(null);
    } catch (e) {
      alert("Gagal mengirim pesan. Silakan coba lagi.");
    } finally {
      setSending(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      alert("Izin akses galeri diperlukan untuk mengirim gambar.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      base64: true,
    });

    if (result.canceled || !result.assets || !result.assets[0]) {
      return;
    }

    const asset = result.assets[0];

    try {
      const manipulated = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 800 } }],
        { compress: 0.6, base64: true }
      );

      if (!manipulated.base64) {
        alert("Gagal memproses gambar.");
        return;
      }

      const dataUrl = `data:image/jpeg;base64,${manipulated.base64}`;
      setPendingImage(dataUrl);
    } catch (e) {
      alert("Gagal memproses gambar.");
    }
  };

  const handleLogoutConfirm = async () => {
    setLogoutVisible(false);
    try {
      await AsyncStorage.removeItem(storageKey);
    } catch {}
    await signOut(auth);
  };

  const renderItem = ({ item }: { item: Message }) => {
    const isMe = item.user === userName;
    return (
      <View
        style={[
          styles.msgRow,
          {
            justifyContent: isMe ? "flex-end" : "flex-start",
          },
        ]}
      >
        <View
          style={[
            styles.msgBox,
            isMe ? styles.myMsg : styles.otherMsg,
          ]}
        >
          {!isMe && <Text style={styles.sender}>{item.user}</Text>}
          {item.text ? <Text style={styles.msgText}>{item.text}</Text> : null}
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.image} />
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F5F7FA" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <StatusBar barStyle="light-content" backgroundColor="#007AFF" />
      
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarContainer}>
            <Ionicons name="chatbubbles" size={24} color="#FFF" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Chat App</Text>
            <Text style={styles.headerSubtitle}>{userName}</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate("Profile")}
          >
            <Ionicons name="person-outline" size={22} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setLogoutVisible(true)}
          >
            <Ionicons name="log-out-outline" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
      />

      {pendingImage && (
        <View style={styles.previewContainer}>
          <Image source={{ uri: pendingImage }} style={styles.previewImage} />
          <TouchableOpacity 
            style={styles.removePreviewBtn}
            onPress={() => setPendingImage(null)}
          >
            <Ionicons name="close-circle" size={24} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.attachBtn} onPress={pickImage}>
          <Ionicons name="image-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          placeholderTextColor="#999"
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!message.trim() && !pendingImage) && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={sending || (!message.trim() && !pendingImage)}
        >
          {sending ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <Ionicons name="send" size={20} color="#FFF" />
          )}
        </TouchableOpacity>
      </View>

      <ConfirmModal
        visible={logoutVisible}
        title="Logout"
        message="Apakah Anda yakin ingin keluar?"
        confirmText="Logout"
        cancelText="Batal"
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: Platform.OS === "ios" ? 50 : 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#007AFF",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFF",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    gap: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  msgRow: {
    flexDirection: "row",
    marginVertical: 6,
  },
  msgBox: {
    padding: 12,
    borderRadius: 16,
    maxWidth: "75%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  myMsg: {
    backgroundColor: "#007AFF",
    borderBottomRightRadius: 4,
  },
  otherMsg: {
    backgroundColor: "#FFF",
    borderBottomLeftRadius: 4,
  },
  sender: {
    fontWeight: "600",
    marginBottom: 4,
    fontSize: 12,
    color: "#007AFF",
  },
  msgText: {
    fontSize: 15,
    lineHeight: 20,
    color: "#000",
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginTop: 6,
  },
  previewContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
  },
  previewImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
  },
  removePreviewBtn: {
    padding: 4,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
  },
  attachBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
    marginBottom: 4,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    backgroundColor: "#F5F7FA",
    fontSize: 15,
  },
  sendBtn: {
    width: 40,
    height: 40,
    backgroundColor: "#007AFF",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  sendBtnDisabled: {
    backgroundColor: "#C7C7CC",
  },
});
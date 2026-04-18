import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import {
    collection,
    doc,
    getDocs,
    query,
    serverTimestamp,
    updateDoc,
    where
} from "firebase/firestore";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../FirebaseConfig";

export default function LogoutScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (user) {
        try {
          const today = new Date().toISOString().split("T")[0];
          const q = query(
            collection(db, "attendance"),
            where("userId", "==", user.uid),
            where("date", "==", today),
          );
          const snapshot = await getDocs(q);
          if (!snapshot.empty) {
            // Sort in memory to find the latest record by timestamp
            const records = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));

            records.sort((a, b) => {
              const timeA = a.timestamp?.seconds || 0;
              const timeB = b.timestamp?.seconds || 0;
              return timeB - timeA;
            });

            const lastDoc = records[0];
            if (!lastDoc.logoutTime) {
              await updateDoc(doc(db, "attendance", lastDoc.id), {
                logoutTime: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                logoutTimestamp: serverTimestamp(),
              });
            }
          }
        } catch (error) {
          console.error("Error recording logout time during sign out:", error);
        }
      }
      await signOut(auth);
      setLoading(false);
      Alert.alert(
        "Logout Successful",
        "You have been safely signed out. See you soon!",
        [{ text: "OK", onPress: () => router.replace("/login") }],
      );
    } catch (error) {
      console.error("Sign out error", error);
      setLoading(false);
      Alert.alert(
        "Error",
        "Failed to sign out. Please check your connection and try again.",
      );
    }
  };

  const handleCancel = () => {
    router.replace("/(tabs)");
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 justify-center items-center p-6">
        <View className="bg-white p-8 rounded-3xl items-center shadow-lg shadow-gray-200 w-full max-w-sm">
          <View className="bg-red-50 p-4 rounded-full mb-6">
            <Ionicons name="log-out-outline" size={60} color="#ef4444" />
          </View>

          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Sign Out?
          </Text>
          <Text className="text-gray-500 text-center mb-8 leading-6">
            Are you sure you want to sign out?
          </Text>

          <TouchableOpacity
            onPress={handleLogout}
            disabled={loading}
            className="bg-red-500 w-full py-4 rounded-xl flex-row justify-center items-center mb-3 shadow-md shadow-red-200"
          >
            {loading ? (
              <ActivityIndicator color="white" className="mr-2" />
            ) : (
              <Ionicons
                name="log-out"
                size={20}
                color="white"
                className="mr-2"
              />
            )}
            <Text className="text-white font-bold text-lg">
              {loading ? "Signing out..." : "Sign Out"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

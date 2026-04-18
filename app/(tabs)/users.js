import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../FirebaseConfig";

export default function UsersScreen() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let unsubscribe = () => {};

    const checkAdminAndFetchUsers = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists() && userDoc.data().role === "admin") {
            setIsAdmin(true);
            const usersCollection = collection(db, "users");

            // Listen for real-time changes
            unsubscribe = onSnapshot(
              usersCollection,
              (snapshot) => {
                const usersList = snapshot.docs.map((doc) => ({
                  id: doc.id,
                  ...doc.data(),
                }));
                setUsers(usersList);
                setLoading(false);
              },
              (error) => {
                console.error("Error listening to users:", error);
                setLoading(false);
              },
            );
          } else {
            setLoading(false);
          }
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error("Error checking admin status:", error);
        setLoading(false);
      }
    };

    checkAdminAndFetchUsers();

    return () => unsubscribe();
  }, []);

  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      onPress={() =>
        router.push({
          pathname: "/userDetails",
          params: { id: item.id },
        })
      }
      className="flex-row items-center bg-white p-4 mb-3 rounded-xl shadow-sm"
    >
      <View className="w-12 h-12 rounded-full bg-teal-600 justify-center items-center mr-4">
        <Text className="text-white text-lg font-bold">
          {item.fullName?.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-lg font-bold text-gray-800">{item.fullName}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  if (!isAdmin) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <Ionicons name="lock-closed" size={64} color="#e5e7eb" />
        <Text className="text-xl font-bold text-gray-800">Access Denied</Text>
        <Text className="text-gray-600 mt-2">
          Only administrators can view the user list.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 px-4">
        <View className="flex-row items-center p-4 border-b border-gray-200">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-800 ml-2">
            User Management
          </Text>
        </View>

        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={renderUserItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      </View>

      <TouchableOpacity
        className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-teal-600 justify-center items-center shadow-lg"
        onPress={() => router.push("/adminAddUser")}
      >
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

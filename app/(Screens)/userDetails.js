import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { deleteDoc, doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../FirebaseConfig";

export default function UserDetails() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe = () => {};

    const fetchUserData = () => {
      try {
        if (params.id) {
          const userRef = doc(db, "users", params.id);
          unsubscribe = onSnapshot(
            userRef,
            (docSnap) => {
              if (docSnap.exists()) {
                setUser({ id: docSnap.id, ...docSnap.data() });
              }
              setLoading(false);
            },
            (error) => {
              console.error("Error listening to user details:", error);
              setLoading(false);
            },
          );
        } else if (params.fullName) {
          // Fallback for cases where full params are passed
          setUser(params);
          setLoading(false);
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
        setLoading(false);
      }
    };

    fetchUserData();

    return () => unsubscribe();
  }, [params.id]);

  const formatDate = (date) => {
    if (!date) return "N/A";
    // Handle Firebase Timestamp
    if (date.toDate) return date.toDate().toDateString();
    // Handle string or Date object
    return new Date(date).toDateString();
  };

  const handleDelete = async () => {
    Alert.alert(
      "Delete User",
      `Are you sure you want to delete ${user.fullName}? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await deleteDoc(doc(db, "users", user.id));
              Alert.alert("Success", "User deleted successfully");
              router.back();
            } catch (error) {
              console.error("Error deleting user:", error);
              Alert.alert("Error", "Failed to delete user");
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  const handleEdit = () => {
    router.push({
      pathname: "/editUser",
      params: { id: user.id },
    });
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <Text>User not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text className="text-[#0D9488]">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const DetailItem =
    label && value && icon
      ? ({ label, value, icon }) => (
          <View className="flex-row items-center py-3 border-b border-gray-100">
            <View className="w-10 h-10 rounded-full bg-teal-50 justify-center items-center mr-4">
              <Ionicons name={icon} size={20} color="#0D9488" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-600 uppercase tracking-wider">
                {label}
              </Text>
              <Text
                style={{ fontSize: 16, color: "#1f2937", fontWeight: "500" }}
              >
                {value || "N/A"}
              </Text>
            </View>
          </View>
        )
      : null;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-800 ml-2">
            User Details
          </Text>
        </View>
        <View className="flex-row">
          <TouchableOpacity onPress={handleEdit} className="p-2 mr-2">
            <Ionicons name="create-outline" size={24} color="#0D9488" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} className="p-2">
            <Ionicons name="trash-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 p-4">
        <View className="items-center my-6">
          <View className="w-24 h-24 rounded-full bg-teal-500 justify-center items-center mb-4">
            <Text className="text-4xl text-white font-bold">
              {user.fullName ? user.fullName.charAt(0).toUpperCase() : "?"}
            </Text>
          </View>
          <Text style={{ fontSize: 24, fontWeight: "bold", color: "#1f2937" }}>
            {user.fullName}
          </Text>
          <Text style={{ fontSize: 16, color: "#6b7280" }}>
            {user.role} | {user.department}
          </Text>
        </View>

        <View className="bg-white rounded-xl p-4 mb-6 border border-gray-100">
          <DetailItem
            label="Employee ID"
            value={user.employeeId}
            icon="id-card-outline"
          />
          <DetailItem
            label="Email Address"
            value={user.email}
            icon="mail-outline"
          />
          <DetailItem
            label="Mobile Number"
            value={user.mobile}
            icon="call-outline"
          />
          <DetailItem
            label="Joining Date"
            value={formatDate(user.joiningDate)}
            icon="calendar-outline"
          />
          <DetailItem
            label="Date of Birth"
            value={formatDate(user.dateOfBirth)}
            icon="gift-outline"
          />
          <DetailItem
            label="Location"
            value={
              user.city ? `${user.city}, ${user.state}, ${user.country}` : "N/A"
            }
            icon="location-outline"
          />
          <DetailItem label="Pincode" value={user.pincode} icon="pin-outline" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

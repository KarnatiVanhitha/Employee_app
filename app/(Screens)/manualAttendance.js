import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    serverTimestamp,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Platform,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../FirebaseConfig";

const ManualAttendance = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [date, setDate] = useState(new Date());
  const [logoutTime, setLogoutTime] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showLogoutTimePicker, setShowLogoutTimePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    checkAdminAndFetchUsers();
  }, []);

  const checkAdminAndFetchUsers = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        router.replace("/login");
        return;
      }

      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists() && userDoc.data().role === "admin") {
        setIsAdmin(true);
        await fetchUsers();
      } else {
        Alert.alert("Access Denied", "Only admins can access this screen.");
        router.back();
      }
    } catch (error) {
      console.error("Error checking permissions:", error);
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const usersRef = collection(db, "users");
      const querySnapshot = await getDocs(usersRef);
      const usersList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(usersList);
    } catch (error) {
      console.error("Error fetching users:", error);
      Alert.alert("Error", "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const onDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === "ios");
    setDate(currentDate);
  };

  const onTimeChange = (event, selectedTime) => {
    const currentTime = selectedTime || date;
    setShowTimePicker(Platform.OS === "ios");
    setDate(currentTime);
  };

  const onLogoutTimeChange = (event, selectedTime) => {
    if (selectedTime) {
      setLogoutTime(selectedTime);
    }
    setShowLogoutTimePicker(Platform.OS === "ios");
  };

  const handleSubmit = async () => {
    if (!selectedUser) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, "attendance"), {
        userId: selectedUser.id,
        userName: selectedUser.fullName || selectedUser.email,
        date: date.toISOString().split("T")[0],
        loginTime: date.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        logoutTime: logoutTime
          ? logoutTime.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "",
        timestamp: serverTimestamp(),
        type: "manual",
      });
      Alert.alert("Success", "Attendance recorded successfully");
      setShowModal(false);
      setLogoutTime(null);
    } catch (error) {
      console.error("Error adding attendance:", error);
      Alert.alert("Error", "Failed to record attendance");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-row items-center p-4 bg-white border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-800 ml-2">
          Add Manual Attendance
        </Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => handleUserSelect(item)}
            className="flex-row items-center bg-white p-4 mb-3 rounded-2xl shadow-sm border border-gray-100"
          >
            <View className="w-12 h-12 bg-teal-100 rounded-full items-center justify-center mr-4">
              <Text className="text-teal-700 font-bold text-lg">
                {(item.fullName || item.email || "?")[0].toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-gray-800">
                {item.fullName || "No Name"}
              </Text>
              <Text className="text-gray-500 text-sm">{item.email}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View className="items-center mt-10">
            <Text className="text-gray-500 italic">No users found</Text>
          </View>
        }
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-800">
                Set Attendance
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text className="text-gray-600 mb-2">Selected User:</Text>
            <Text className="text-lg font-bold text-teal-700 mb-6">
              {selectedUser?.fullName}
            </Text>

            <View className="flex-row gap-4 mb-6">
              <View className="flex-1">
                <Text className="text-gray-700 font-semibold mb-2">Date</Text>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(true)}
                  className="bg-gray-100 p-3 rounded-xl flex-row justify-between items-center"
                >
                  <Text className="text-gray-800 text-sm">
                    {date.toLocaleDateString()}
                  </Text>
                  <Ionicons name="calendar-outline" size={18} color="#0D9488" />
                </TouchableOpacity>
              </View>
            </View>

            <View className="flex-row gap-4 mb-8">
              <View className="flex-1">
                <Text className="text-gray-700 font-semibold mb-2">
                  Login Time
                </Text>
                <TouchableOpacity
                  onPress={() => setShowTimePicker(true)}
                  className="bg-gray-100 p-3 rounded-xl flex-row justify-between items-center"
                >
                  <Text className="text-gray-800 text-sm">
                    {date.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                  <Ionicons name="time-outline" size={18} color="#0D9488" />
                </TouchableOpacity>
              </View>

              <View className="flex-1">
                <Text className="text-gray-700 font-semibold mb-2">
                  Logout Time
                </Text>
                <TouchableOpacity
                  onPress={() => setShowLogoutTimePicker(true)}
                  className="bg-gray-100 p-3 rounded-xl flex-row justify-between items-center"
                >
                  <Text
                    className={`${logoutTime ? "text-gray-800" : "text-gray-400"} text-sm`}
                  >
                    {logoutTime
                      ? logoutTime.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Optional"}
                  </Text>
                  <Ionicons name="time-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>

            {(showDatePicker || showTimePicker || showLogoutTimePicker) && (
              <DateTimePicker
                value={showLogoutTimePicker ? logoutTime || new Date() : date}
                mode={showDatePicker ? "date" : "time"}
                display="default"
                onChange={
                  showDatePicker
                    ? onDateChange
                    : showTimePicker
                      ? onTimeChange
                      : onLogoutTimeChange
                }
              />
            )}

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={submitting}
              className={`w-full ${submitting ? "bg-gray-400" : "bg-teal-600"} p-4 rounded-xl shadow-lg`}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-center font-bold text-lg">
                  Save Attendance
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ManualAttendance;

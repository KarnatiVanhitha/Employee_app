import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../FirebaseConfig";

export default function LeavesScreen() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [userData, setUserData] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // New State Fields
  const [title, setTitle] = useState("Sick Leave");
  const [manager, setManager] = useState("");
  const [description, setDescription] = useState("");

  // Keeping dates as they are usually essential for leaves
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserData(data);
            if (data.role === "admin") {
              setIsAdmin(true);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user || loading) return;

    let leavesQuery;
    if (isAdmin) {
      leavesQuery = query(
        collection(db, "leaves"),
        orderBy("timestamp", "desc"),
      );
    } else {
      leavesQuery = query(
        collection(db, "leaves"),
        where("userId", "==", user.uid),
        orderBy("timestamp", "desc"),
      );
    }

    const unsubscribe = onSnapshot(
      leavesQuery,
      (snapshot) => {
        const records = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // No need for in-memory sort since query orders by timestamp
        setLeaveRequests(records);
      },
      (error) => {
        console.error("Error fetching leaves:", error);
      },
    );

    return () => unsubscribe();
  }, [isAdmin, loading]);

  const handleApplyLeave = async () => {
    if (!title || !manager || !description || !startDate || !endDate) {
      Alert.alert("Error", "Please fill all fields (including dates)");
      return;
    }

    try {
      setSubmitting(true);
      const user = auth.currentUser;
      await addDoc(collection(db, "leaves"), {
        userId: user.uid,
        userName: userData.fullName || user.email,
        title,
        manager,
        description,
        startDate,
        endDate,
        status: "pending",
        timestamp: serverTimestamp(),
      });
      setModalVisible(false);
      setTitle("Sick Leave");
      setManager("");
      setDescription("");
      setStartDate("");
      setEndDate("");
      Alert.alert("Success", "Leave request submitted successfully!");
    } catch (error) {
      console.error("Error submitting leave:", error);
      Alert.alert("Error", "Failed to submit leave request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, "leaves", id), { status });
      Alert.alert("Success", `Leave request ${status}`);
    } catch (error) {
      console.error("Error updating status:", error);
      Alert.alert("Error", "Failed to update status.");
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row justify-between items-center p-4 border-b border-gray-100">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-800 ml-2">Leaves</Text>
        </View>
      </View>

      <View className="flex-row p-5 justify-between items-center">
        <View className="flex-row items-center">
          <Ionicons name="leaf" size={30} color="#0D9488" />
          <Text className="text-2xl font-bold text-gray-800 ml-2">
            {isAdmin ? "All Requests" : "My Leaves"}
          </Text>
        </View>
        {!isAdmin && (
          <TouchableOpacity
            className="bg-teal-600 p-2 rounded-lg"
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={30} color="white" />
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={leaveRequests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View className="bg-gray-50 p-5 rounded-2xl mb-4 border border-gray-100 shadow-sm">
            <View className="flex-row justify-between items-start mb-3">
              <View className="flex-1">
                <Text className="text-lg font-bold text-gray-800">
                  {item.userName}
                </Text>
                <Text className="text-teal-600 font-semibold">
                  {item.title}
                </Text>
                {item.manager && (
                  <Text className="text-gray-500 text-sm italic">
                    Reporting to: {item.manager}
                  </Text>
                )}
              </View>
              <View
                className={`px-3 py-1 rounded-full ${
                  item.status === "approved"
                    ? "bg-emerald-100"
                    : item.status === "rejected"
                      ? "bg-rose-100"
                      : "bg-amber-100"
                }`}
              >
                <Text
                  className={`text-[10px] font-bold uppercase ${
                    item.status === "approved"
                      ? "text-emerald-700"
                      : item.status === "rejected"
                        ? "text-rose-700"
                        : "text-amber-700"
                  }`}
                >
                  {item.status}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center mb-3 bg-white p-2 rounded-lg border border-gray-100">
              <Ionicons name="calendar-outline" size={18} color="#0D9488" />
              <Text className="text-gray-600 ml-2 font-medium">
                {item.startDate} → {item.endDate}
              </Text>
            </View>

            <View className="bg-white/50 p-3 rounded-lg border border-dashed border-gray-200">
              <Text className="text-gray-500 text-xs font-bold uppercase mb-1">
                Description:
              </Text>
              <Text className="text-gray-700 italic">{item.description}</Text>
            </View>

            {isAdmin && item.status === "pending" && (
              <View className="flex-row mt-4 space-x-3">
                <TouchableOpacity
                  onPress={() => handleUpdateStatus(item.id, "approved")}
                  className="flex-1 bg-emerald-600 py-3 rounded-xl items-center shadow-sm"
                >
                  <Text className="text-white font-bold">Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleUpdateStatus(item.id, "rejected")}
                  className="flex-1 bg-rose-500 py-3 rounded-xl items-center shadow-sm"
                >
                  <Text className="text-white font-bold">Reject</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center mt-20">
            <View className="bg-gray-50 p-6 rounded-full mb-4">
              <Ionicons name="leaf-outline" size={60} color="#cbd5e1" />
            </View>
            <Text className="text-gray-500 font-medium italic">
              {isAdmin ? "No leave requests found" : "No leaves applied yet"}
            </Text>
          </View>
        }
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-white rounded-t-[40px] p-8 h-[90%] shadow-2xl">
            <View className="flex-row justify-between items-center mb-6">
              <View>
                <Text className="text-3xl font-bold text-gray-800">
                  Apply Leave
                </Text>
                <Text className="text-teal-600 font-medium mt-1">
                  Submit your request
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                className="bg-gray-100 p-2 rounded-full"
              >
                <Ionicons name="close" size={24} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              <Text className="text-gray-700 font-bold mb-3 ml-1">
                Title (Leave Type)
              </Text>
              <View className="flex-row flex-wrap mb-6">
                {["Sick Leave", "Planned Leave"].map((t) => (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setTitle(t)}
                    className={`mr-2 mb-2 px-5 py-3 rounded-2xl border ${
                      title === t
                        ? "bg-teal-600 border-teal-600 shadow-md shadow-teal-200"
                        : "bg-white border-gray-100"
                    }`}
                  >
                    <Text
                      className={`font-bold ${title === t ? "text-white" : "text-gray-500"}`}
                    >
                      {t}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="text-gray-700 font-bold mb-2 ml-1">Manager</Text>
              <TextInput
                className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-gray-800 mb-6"
                placeholder="Enter Manager's Name"
                placeholderTextColor="#94a3b8"
                value={manager}
                onChangeText={setManager}
              />

              <View className="flex-row r mb-6">
                <View className="flex-1">
                  <Text className="text-gray-700 font-bold mb-2 ml-1">
                    Start Date
                  </Text>
                  <TextInput
                    className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-gray-800"
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#94a3b8"
                    value={startDate}
                    onChangeText={setStartDate}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-700 font-bold mb-2 ml-1">
                    End Date
                  </Text>
                  <TextInput
                    className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-gray-800"
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#94a3b8"
                    value={endDate}
                    onChangeText={setEndDate}
                  />
                </View>
              </View>

              <Text className="text-gray-700 font-bold mb-2 ml-1">
                Description
              </Text>
              <TextInput
                className="bg-gray-50 p-5 rounded-3xl border border-gray-100 text-gray-800 h-32 mb-8"
                placeholder="Briefly describe the reason..."
                placeholderTextColor="#94a3b8"
                multiline
                textAlignVertical="top"
                value={description}
                onChangeText={setDescription}
              />

              <TouchableOpacity
                onPress={handleApplyLeave}
                disabled={submitting}
                className="bg-teal-600 p-5 rounded-[24px] items-center shadow-lg shadow-teal-200 mb-10 overflow-hidden"
              >
                {submitting ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <View className="flex-row items-center">
                    <Text className="text-white font-bold text-xl mr-2">
                      Submit Request
                    </Text>
                    <Ionicons name="send" size={20} color="white" />
                  </View>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

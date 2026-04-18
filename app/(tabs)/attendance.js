import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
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
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth, db } from "../../FirebaseConfig";

export default function AttendanceScreen() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [userData, setUserData] = useState(null);
  const [punchingProcessing, setPunchingProcessing] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            // Optionally record logout time in the latest attendance record before signing out
            const user = auth.currentUser;
            if (user) {
              const today = new Date().toISOString().split("T")[0];
              const lastRecord = attendanceRecords.find(
                (r) =>
                  r.userId === user.uid && r.date === today && !r.logoutTime,
              );
              if (lastRecord) {
                await updateDoc(doc(db, "attendance", lastRecord.id), {
                  logoutTime: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  logoutTimestamp: serverTimestamp(),
                });
              }
            }
            await signOut(auth);
            router.replace("/login");
          } catch (error) {
            console.error("Logout error:", error);
            Alert.alert("Error", "Failed to logout. Please try again.");
          }
        },
      },
    ]);
  };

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

  const handlePunchIn = async () => {
    try {
      setPunchingProcessing(true);
      const user = auth.currentUser;
      if (!user || !userData) return;

      const today = new Date().toISOString().split("T")[0];

      // Double check if already punched in (though button should be hidden)
      const alreadyPunchedIn = attendanceRecords.some(
        (r) => r.userId === user.uid && r.date === today,
      );
      if (alreadyPunchedIn) {
        Alert.alert(
          "Already Punched In",
          "You have already recorded your attendance for today.",
        );
        return;
      }

      await addDoc(collection(db, "attendance"), {
        userId: user.uid,
        userName: userData.fullName || user.email,
        date: today,
        loginTime: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        logoutTime: "",
        timestamp: serverTimestamp(),
        type: "auto",
      });

      Alert.alert("Success", "Punched in successfully!");
    } catch (error) {
      console.error("Error punching in:", error);
      Alert.alert("Error", "Failed to punch in. Please try again.");
    } finally {
      setPunchingProcessing(false);
    }
  };

  const handlePunchOut = async (recordId) => {
    try {
      setPunchingProcessing(true);
      await updateDoc(doc(db, "attendance", recordId), {
        logoutTime: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        logoutTimestamp: serverTimestamp(),
      });
      Alert.alert("Success", "Logout time recorded!");
    } catch (error) {
      console.error("Error punching out:", error);
      Alert.alert("Error", "Failed to record logout time.");
    } finally {
      setPunchingProcessing(false);
    }
  };

  useEffect(() => {
    const user = auth.currentUser;
    if (!user || loading) return;

    let attendanceQuery;

    if (isAdmin) {
      attendanceQuery = query(
        collection(db, "attendance"),
        orderBy("timestamp", "desc"),
      );
    } else {
      attendanceQuery = query(
        collection(db, "attendance"),
        where("userId", "==", user.uid),
      );
    }

    const unsubscribe = onSnapshot(
      attendanceQuery,
      (snapshot) => {
        const records = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (!isAdmin) {
          records.sort((a, b) => {
            const timeA = a.timestamp?.seconds || 0;
            const timeB = b.timestamp?.seconds || 0;
            return timeB - timeA;
          });
        }

        setAttendanceRecords(records);
      },
      (error) => {
        console.error("Error fetching attendance:", error);
      },
    );

    return () => unsubscribe();
  }, [isAdmin, loading]);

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
          <Text className="text-xl font-bold text-gray-800 ml-2">
            Attendance
          </Text>
        </View>
      </View>

      <View className="flex flex-row p-5 justify-between items-center">
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={30} color="#0D9488" />
          <Text className="text-2xl font-bold text-gray-800 ml-2">
            {isAdmin ? "All Records" : "My Attendance"}
          </Text>
        </View>
        {isAdmin && (
          <TouchableOpacity
            className="bg-teal-600 p-2 rounded-lg"
            onPress={() => router.push("/manualAttendance")}
          >
            <Ionicons name="add" size={30} color="white" />
          </TouchableOpacity>
        )}
      </View>

      {!isAdmin && (
        <View className="px-5 mb-4">
          {(() => {
            const today = new Date().toISOString().split("T")[0];
            const todayRecord = attendanceRecords.find(
              (r) => r.userId === auth.currentUser?.uid && r.date === today,
            );

            if (!todayRecord) {
              return (
                <TouchableOpacity
                  onPress={handlePunchIn}
                  disabled={punchingProcessing}
                  className="bg-teal-600 p-5 rounded-2xl flex-row justify-center items-center shadow-md active:bg-teal-700"
                >
                  {punchingProcessing ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <>
                      <Ionicons name="log-in-outline" size={24} color="white" />
                      <Text className="text-white font-bold text-xl ml-2">
                        Punch In for Today
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              );
            } else if (!todayRecord.logoutTime) {
              return (
                <View className="bg-teal-50 p-4 rounded-2xl border border-teal-100">
                  <View className="flex-row justify-between items-center">
                    <View>
                      <Text className="text-teal-600 text-[10px] font-bold uppercase">
                        Punched In At
                      </Text>
                      <Text className="text-teal-800 font-bold text-xl">
                        {todayRecord.loginTime}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handlePunchOut(todayRecord.id)}
                      disabled={punchingProcessing}
                      className="bg-red-500 px-6 py-3 rounded-xl flex-row justify-center items-center shadow-md active:bg-red-600"
                    >
                      <Ionicons
                        name="log-out-outline"
                        size={20}
                        color="white"
                      />
                      <Text className="text-white font-bold ml-2">
                        Punch Out
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            } else {
              return (
                <View className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100">
                  <View className="flex-row justify-center items-center mb-3">
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color="#059669"
                    />
                    <Text className="text-emerald-700 font-bold text-lg ml-2">
                      Attendance Complete
                    </Text>
                  </View>
                  <View className="flex-row justify-around border-t border-emerald-100 pt-3">
                    <View className="items-center">
                      <Text className="text-emerald-600 text-[10px] font-bold uppercase">
                        In Time
                      </Text>
                      <Text className="text-emerald-800 font-bold text-base">
                        {todayRecord.loginTime}
                      </Text>
                    </View>
                    <View className="w-[1px] h-8 bg-emerald-200" />
                    <View className="items-center">
                      <Text className="text-emerald-600 text-[10px] font-bold uppercase">
                        Logout Time
                      </Text>
                      <Text className="text-emerald-800 font-bold text-base">
                        {todayRecord.logoutTime}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            }
          })()}
        </View>
      )}

      <FlatList
        data={attendanceRecords}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        renderItem={({ item }) => {
          const isToday = item.date === new Date().toISOString().split("T")[0];
          const isCurrentUser = item.userId === auth.currentUser?.uid;

          return (
            <TouchableOpacity
              onPress={() =>
                setExpandedId(expandedId === item.id ? null : item.id)
              }
              activeOpacity={0.7}
              className="bg-gray-50 p-4 rounded-xl mb-3 border border-gray-100"
            >
              <View className="flex-row justify-between items-center">
                <View className="flex-1">
                  <Text className="text-lg font-bold text-gray-800">
                    {item.userName}
                  </Text>
                  <Text className="text-gray-500 font-medium">{item.date}</Text>
                </View>
              </View>

              {expandedId === item.id && (
                <View>
                  {!item.logoutTime && isCurrentUser && isToday && (
                    <TouchableOpacity
                      onPress={() => handlePunchOut(item.id)}
                      disabled={punchingProcessing}
                      className="bg-red-500 p-3 rounded-xl flex-row justify-center items-center shadow-sm"
                    >
                      <Ionicons
                        name="log-out-outline"
                        size={20}
                        color="white"
                        className="mr-2"
                      />
                      <Text className="text-white font-bold ml-2">
                        Punch Out Now
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View className="items-center mt-10">
            <Ionicons name="document-text-outline" size={60} color="#cbd5e1" />
            <Text className="text-gray-500 mt-2 italic">
              {isAdmin
                ? "No attendance records found"
                : "No attendance records yet"}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

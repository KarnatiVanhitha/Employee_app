import { View, Text, ActivityIndicator } from 'react-native';
import { auth, db } from '../../FirebaseConfig';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';

export default function TabIndex() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            if (userData.role === 'admin') {
              setIsAdmin(true);
            }
          }
        }
      } catch (error) {
        console.error("Error checking admin status:", error);
      } finally {
        setLoading(false);
      }
    };

    checkAdminStatus();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-4 justify-center items-center">
        <View className="items-center mb-6">
          <Text className="text-2xl font-bold text-gray-800">Home Screen</Text>
          <Text className="text-gray-600 mt-1">Welcome to the Admin Dashboard!</Text>
        </View>

        {isAdmin ? (
          <View className="items-center">
            <Text className="text-lg text-gray-600">Admin Panel</Text>
            <Text className="text-gray-500 mt-2 text-center">Manage your application from the tabs below.</Text>
          </View>
        ) : (
          <View className="items-center">
            <Text className="text-lg text-gray-600">Member Dashboard</Text>
            <Text className="text-gray-500 mt-2">You are logged in as a normal user.</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

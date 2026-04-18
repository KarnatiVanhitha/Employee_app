import { View, Text, TouchableOpacity, ScrollView, FlatList, ActivityIndicator } from 'react-native'
import React, { useState, useEffect } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { auth, db } from '../../FirebaseConfig'
import { doc, getDoc } from 'firebase/firestore'

const Fine = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fines, setFines] = useState([]);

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

  const renderFineItem = ({ item }) => (
    <View className="bg-gray-50 p-4 mb-3 rounded-xl border border-gray-100 flex-row justify-between items-center">
      <View>
        <Text className="font-bold text-gray-800 text-lg">{item.reason}</Text>
        <Text className="text-gray-500 text-sm">{item.date}</Text>
        <Text className={`text-xs mt-1 font-bold ${item.status === 'Paid' ? 'text-green-600' : 'text-red-500'}`}>
          {item.status.toUpperCase()}
        </Text>
      </View>
      <Text className="text-xl font-bold text-teal-700">{item.amount}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return (
    <SafeAreaView className='flex-1 bg-white'>
      <View className="flex-row items-center p-4 border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-800 ml-2">Fine Management</Text>
      </View>

      <View className='flex-1 p-4'>
        <View className='mb-6 flex-row justify-between items-center'>
          <View>
            <Text className='text-gray-500'>{isAdmin ? 'Manage employee fines and penalties.' : 'View your fines and penalties.'}</Text>
            <Text className='text-gray-400 text-xs mt-1'>Total Fines: {fines.length}</Text>
          </View>
          {isAdmin && (
            <TouchableOpacity 
              className='bg-teal-600 p-2 rounded-lg'
              onPress={() => console.log('Add Fine pressed')}
            >
              <Ionicons name="add" size={24} color="white" />
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={fines}
          keyExtractor={(item) => item.id}
          renderItem={renderFineItem}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Ionicons name="documents-outline" size={64} color="#d1d5db" />
              <Text className="text-gray-400 mt-4">No fines found</Text>
            </View>
          }
        />

        {isAdmin && (
          <View className='flex-row gap-3 mt-4'>
            <TouchableOpacity 
              className='bg-blue-600 p-4 rounded-xl flex-1 items-center justify-center'
              onPress={() => console.log('Update Fine pressed')}
            >
              <Text className='text-white font-bold'>Update</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              className='bg-red-600 p-4 rounded-xl flex-1 items-center justify-center'
              onPress={() => console.log('Delete Fine pressed')}
            >
              <Text className='text-white font-bold'>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  )
}

export default Fine


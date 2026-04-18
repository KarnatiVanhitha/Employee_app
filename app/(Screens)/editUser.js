import { View, Text, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView, ScrollView, Alert, Modal, ActivityIndicator } from 'react-native'
import React, { useState, useEffect } from 'react'
import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { db } from '../../FirebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { 
  validateName, 
  validateEmployeeId, 
  validateDepartment, 
  validateCountry,
  validateState, 
  validateCity, 
  validatePincode, 
  validateMobile, 
  validateRole 
} from '../../utils/validation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const countryStateData = {
  'India': [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 
    'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  ],
  'United States': [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 
    'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 
    'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 
    'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 
    'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 
    'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 
    'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
  ],
  'United Kingdom': [
    'England', 'Scotland', 'Wales', 'Northern Ireland',
  ],
};

const countries = Object.keys(countryStateData);

const EditUser = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    fullName: '',
    employeeId: '',
    department: '',
    joiningDate: new Date(),
    dateOfBirth: new Date(),
    country: '',
    state: '',
    city: '',
    pincode: '',
    mobile: '',
    role: 'user'
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [showJoiningDatePicker, setShowJoiningDatePicker] = useState(false);
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [showDepartmentPicker, setShowDepartmentPicker] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showRolePicker, setShowRolePicker] = useState(false);
  const [availableStates, setAvailableStates] = useState([]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (id) {
          const userDoc = await getDoc(doc(db, "users", id));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setFormData({
              fullName: data.fullName || '',
              employeeId: data.employeeId || '',
              department: data.department || '',
              joiningDate: data.joiningDate?.toDate ? data.joiningDate.toDate() : (data.joiningDate ? new Date(data.joiningDate) : new Date()),
              dateOfBirth: data.dateOfBirth?.toDate ? data.dateOfBirth.toDate() : (data.dateOfBirth ? new Date(data.dateOfBirth) : new Date()),
              country: data.country || '',
              state: data.state || '',
              city: data.city || '',
              pincode: data.pincode || '',
              mobile: data.mobile || '',
              role: data.role || 'user'
            });
            if (data.country) {
              setAvailableStates(countryStateData[data.country] || []);
            }
          } else {
            Alert.alert("Error", "User not found");
            router.back();
          }
        }
      } catch (error) {
        console.error("Error fetching user for edit:", error);
        Alert.alert("Error", "Failed to load user data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [id]);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => {
      if (prev[field]) {
        return { ...prev, [field]: '' };
      }
      return prev;
    });
  };

  const onJoiningDateChange = (event, date) => {
    if (Platform.OS === 'android') setShowJoiningDatePicker(false);
    if (date) updateField('joiningDate', date);
  };

  const onDobChange = (event, date) => {
    if (Platform.OS === 'android') setShowDobPicker(false);
    if (date) updateField('dateOfBirth', date);
  };

  const departments = ['Human Resources', 'Web Development', 'QA', 'SAP'];
  const roles = ['user', 'admin'];

  const handleDepartmentSelect = (dept) => {
    updateField('department', dept);
    setShowDepartmentPicker(false);
  };

  const handleRoleSelect = (role) => {
    updateField('role', role);
    setShowRolePicker(false);
  };

  const handleCountrySelect = (country) => {
    updateField('country', country);
    setAvailableStates(countryStateData[country] || []);
    updateField('state', '');
    setShowCountryPicker(false);
  };

  const handleStateSelect = (state) => {
    updateField('state', state);
    setShowStatePicker(false);
  };

  const handleUpdateUser = async () => {
    const validations = {
      fullName: validateName(formData.fullName),
      employeeId: validateEmployeeId(formData.employeeId),
      department: validateDepartment(formData.department),
      country: validateCountry(formData.country),
      state: validateState(formData.state),
      city: validateCity(formData.city),
      pincode: validatePincode(formData.pincode),
      mobile: validateMobile(formData.mobile),
      role: validateRole(formData.role)
    };

    const newErrors = {};
    Object.keys(validations).forEach(key => {
      if (!validations[key].isValid) {
        newErrors[key] = validations[key].error;
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setUpdating(true);
      try {
        await updateDoc(doc(db, "users", id), {
            fullName: formData.fullName,
            employeeId: formData.employeeId,
            department: formData.department,
            joiningDate: formData.joiningDate,
            dateOfBirth: formData.dateOfBirth,
            country: formData.country,
            state: formData.state,
            city: formData.city,
            pincode: formData.pincode,
            mobile: formData.mobile,
            role: formData.role, 
            updatedAt: new Date()
        });

        Alert.alert('Success', 'User updated successfully!', [
            { text: 'OK', onPress: () => router.back() }
        ]);

      } catch (error) {
        console.error("Update user error:", error);
        Alert.alert('Error', error.message);
      } finally {
        setUpdating(false);
      }
    } else {
      Alert.alert('Validation Error', 'Please fix all errors before continuing');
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
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <SafeAreaView className='flex-1 bg-gray-50'>
        <View className="flex-row items-center p-4">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-800 ml-2">Edit User</Text>
        </View>

        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View className="p-4">
            <View className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <Text className="text-gray-500 mb-6">Modify the details for this employee account.</Text>
              
              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Full Name</Text>
                <TextInput
                  placeholder="Enter name"
                  value={formData.fullName}
                  onChangeText={(text) => updateField('fullName', text)}
                  className={`w-full bg-gray-50 border ${errors.fullName ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                />
                {errors.fullName ? <Text className="text-red-500 text-sm mt-1">{errors.fullName}</Text> : null}
              </View>
              
              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Employee-ID</Text>
                <TextInput
                  placeholder="Enter Id"
                  value={formData.employeeId}
                  onChangeText={(text) => updateField('employeeId', text)}
                  className={`w-full bg-gray-50 border ${errors.employeeId ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                />
                {errors.employeeId ? <Text className="text-red-500 text-sm mt-1">{errors.employeeId}</Text> : null}
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Department</Text>
                <TouchableOpacity onPress={() => setShowDepartmentPicker(true)}>
                  <View style={{ pointerEvents: 'none' }}>
                    <TextInput placeholder="Select Department" editable={false} value={formData.department} className={`w-full bg-gray-50 border ${errors.department ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`} />
                  </View>
                </TouchableOpacity>
                {errors.department ? <Text className="text-red-500 text-sm mt-1">{errors.department}</Text> : null}
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Joining Date</Text>
                <TouchableOpacity onPress={() => setShowJoiningDatePicker(true)}>
                  <View style={{ pointerEvents: 'none' }}>
                    <TextInput editable={false} value={formData.joiningDate.toDateString()} className="w-full bg-gray-50 border border-gray-200 text-gray-700 p-4 rounded-xl" />
                  </View>
                </TouchableOpacity>
                {showJoiningDatePicker && <DateTimePicker value={formData.joiningDate} mode="date" display="default" onChange={onJoiningDateChange} />}
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Date of Birth</Text>
                <TouchableOpacity onPress={() => setShowDobPicker(true)}>
                  <View style={{ pointerEvents: 'none' }}>
                    <TextInput editable={false} value={formData.dateOfBirth.toDateString()} className="w-full bg-gray-50 border border-gray-200 text-gray-700 p-4 rounded-xl" />
                  </View>
                </TouchableOpacity>
                {showDobPicker && <DateTimePicker value={formData.dateOfBirth} mode="date" display="default" onChange={onDobChange} />}
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Country</Text>
                <TouchableOpacity onPress={() => setShowCountryPicker(true)}>
                  <View style={{ pointerEvents: 'none' }}>
                    <TextInput placeholder="Select Country" editable={false} value={formData.country} className={`w-full bg-gray-50 border ${errors.country ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl`} />
                  </View>
                </TouchableOpacity>
                {errors.country ? <Text className="text-red-500 text-sm mt-1">{errors.country}</Text> : null}
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">State</Text>
                <TouchableOpacity onPress={() => formData.country ? setShowStatePicker(true) : Alert.alert('Select Country First')}>
                  <View style={{ pointerEvents: 'none' }}>
                    <TextInput placeholder="Select State" editable={false} value={formData.state} className={`w-full bg-gray-50 border ${errors.state ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl`} />
                  </View>
                </TouchableOpacity>
                {errors.state ? <Text className="text-red-500 text-sm mt-1">{errors.state}</Text> : null}
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">City</Text>
                <TextInput placeholder="Enter City" value={formData.city} onChangeText={(text) => updateField('city', text)} className={`w-full bg-gray-50 border ${errors.city ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl`} />
                {errors.city ? <Text className="text-red-500 text-sm mt-1">{errors.city}</Text> : null}
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Pincode</Text>
                <TextInput placeholder="Pincode" keyboardType="numeric" value={formData.pincode} onChangeText={(text) => updateField('pincode', text)} className={`w-full bg-gray-50 border ${errors.pincode ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl`} />
                {errors.pincode ? <Text className="text-red-500 text-sm mt-1">{errors.pincode}</Text> : null}
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Mobile</Text>
                <TextInput placeholder="Mobile" keyboardType="phone-pad" value={formData.mobile} onChangeText={(text) => updateField('mobile', text)} className={`w-full bg-gray-50 border ${errors.mobile ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl`} />
                {errors.mobile ? <Text className="text-red-500 text-sm mt-1">{errors.mobile}</Text> : null}
              </View>

              <View className="mb-8">
                <Text className="text-gray-700 font-semibold mb-2 ml-1">Role</Text>
                <TouchableOpacity onPress={() => setShowRolePicker(true)}>
                  <View style={{ pointerEvents: 'none' }}>
                    <TextInput placeholder="Select Role" editable={false} value={formData.role} className={`w-full bg-gray-50 border ${errors.role ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl`} />
                  </View>
                </TouchableOpacity>
                {errors.role ? <Text className="text-red-500 text-sm mt-1">{errors.role}</Text> : null}
              </View>

              <TouchableOpacity onPress={handleUpdateUser} disabled={updating} className={`w-full ${updating ? 'bg-gray-400' : 'bg-[#0D9488]'} p-4 rounded-xl shadow-lg active:scale-95`}>
                <Text className="text-white text-center font-bold text-lg">{updating ? 'Updating User...' : 'Update User'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Modals from adminAddUser.js */}
          <Modal visible={showDepartmentPicker} transparent={true} animationType="slide">
            <View className="flex-1 justify-end bg-black/50">
              <View className="bg-white rounded-t-3xl p-6 max-h-96">
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="text-xl font-bold text-gray-800">Select Department</Text>
                  <TouchableOpacity onPress={() => setShowDepartmentPicker(false)}><Text className="text-blue-600 font-semibold">Done</Text></TouchableOpacity>
                </View>
                <ScrollView>{departments.map((dept, i) => (
                  <TouchableOpacity key={i} onPress={() => handleDepartmentSelect(dept)} className="p-4 border-b border-gray-100">
                    <Text className={formData.department === dept ? "text-blue-600 font-bold" : "text-gray-700"}>{dept}</Text>
                  </TouchableOpacity>
                ))}</ScrollView>
              </View>
            </View>
          </Modal>

          <Modal visible={showCountryPicker} transparent={true} animationType="slide">
            <View className="flex-1 justify-end bg-black/50">
              <View className="bg-white rounded-t-3xl p-6 max-h-96">
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="text-xl font-bold text-gray-800">Select Country</Text>
                  <TouchableOpacity onPress={() => setShowCountryPicker(false)}><Text className="text-blue-600 font-semibold">Done</Text></TouchableOpacity>
                </View>
                <ScrollView>{countries.map((c, i) => (
                  <TouchableOpacity key={i} onPress={() => handleCountrySelect(c)} className="p-4 border-b border-gray-100">
                    <Text className={formData.country === c ? "text-blue-600 font-bold" : "text-gray-700"}>{c}</Text>
                  </TouchableOpacity>
                ))}</ScrollView>
              </View>
            </View>
          </Modal>

          <Modal visible={showStatePicker} transparent={true} animationType="slide">
            <View className="flex-1 justify-end bg-black/50">
              <View className="bg-white rounded-t-3xl p-6 max-h-96">
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="text-xl font-bold text-gray-800">Select State</Text>
                  <TouchableOpacity onPress={() => setShowStatePicker(false)}><Text className="text-blue-600 font-semibold">Done</Text></TouchableOpacity>
                </View>
                <ScrollView>{availableStates.map((s, i) => (
                  <TouchableOpacity key={i} onPress={() => handleStateSelect(s)} className="p-4 border-b border-gray-100">
                    <Text className={formData.state === s ? "text-blue-600 font-bold" : "text-gray-700"}>{s}</Text>
                  </TouchableOpacity>
                ))}</ScrollView>
              </View>
            </View>
          </Modal>

          <Modal visible={showRolePicker} transparent={true} animationType="slide">
            <View className="flex-1 justify-end bg-black/50">
              <View className="bg-white rounded-t-3xl p-6 max-h-96">
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="text-xl font-bold text-gray-800">Select Role</Text>
                  <TouchableOpacity onPress={() => setShowRolePicker(false)}><Text className="text-blue-600 font-semibold">Done</Text></TouchableOpacity>
                </View>
                <ScrollView>{roles.map((r, i) => (
                  <TouchableOpacity key={i} onPress={() => handleRoleSelect(r)} className="p-4 border-b border-gray-100">
                    <Text className={`capitalize ${formData.role === r ? "text-blue-600 font-bold" : "text-gray-700"}`}>{r}</Text>
                  </TouchableOpacity>
                ))}</ScrollView>
              </View>
            </View>
          </Modal>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

export default EditUser;

import { View, Text, TextInput, TouchableOpacity, Button, Platform, KeyboardAvoidingView, ScrollView, Pressable, Alert, Modal } from 'react-native'
import React, { useState } from 'react'
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { auth, db } from '../../FirebaseConfig';
import { createUserWithEmailAndPassword, deleteUser } from 'firebase/auth';
import { setDoc, doc, collection, query, where, getDocs } from 'firebase/firestore';
import { 
  validateName, 
  validateEmployeeId, 
  validateDepartment, 
  validateCountry,
  validateState, 
  validateCity, 
  validatePincode, 
  validateMobile, 
  validateEmail, 
  validatePassword, 
  validatePasswordMatch,
  validateRole 
} from '../../utils/validation';
import { SafeAreaView } from 'react-native-safe-area-context';

const countryStateData = {
  'India': [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    'Delhi',
    'Jammu and Kashmir',
    'Ladakh',
  ],
  'United States': [
    'Alabama',
    'Alaska',
    'Arizona',
    'Arkansas',
    'California',
    'Colorado',
    'Connecticut',
    'Delaware',
    'Florida',
    'Georgia',
    'Hawaii',
    'Idaho',
    'Illinois',
    'Indiana',
    'Iowa',
    'Kansas',
    'Kentucky',
    'Louisiana',
    'Maine',
    'Maryland',
    'Massachusetts',
    'Michigan',
    'Minnesota',
    'Mississippi',
    'Missouri',
    'Montana',
    'Nebraska',
    'Nevada',
    'New Hampshire',
    'New Jersey',
    'New Mexico',
    'New York',
    'North Carolina',
    'North Dakota',
    'Ohio',
    'Oklahoma',
    'Oregon',
    'Pennsylvania',
    'Rhode Island',
    'South Carolina',
    'South Dakota',
    'Tennessee',
    'Texas',
    'Utah',
    'Vermont',
    'Virginia',
    'Washington',
    'West Virginia',
    'Wisconsin',
    'Wyoming',
  ],
  'United Kingdom': [
    'England',
    'Scotland',
    'Wales',
    'Northern Ireland',
  ],
};

const countries = Object.keys(countryStateData);
const Register = () => {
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
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user'
  });

  
  const [errors, setErrors] = useState({});

 
  const [showJoiningDatePicker, setShowJoiningDatePicker] = useState(false);
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [showDepartmentPicker, setShowDepartmentPicker] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showRolePicker, setShowRolePicker] = useState(false);
  const [availableStates, setAvailableStates] = useState([]);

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
    if (Platform.OS === 'android') {
      setShowJoiningDatePicker(false);
    }
    if (date) {
      updateField('joiningDate', date);
    }
  };

  const onDobChange = (event, date) => {
    if (Platform.OS === 'android') {
      setShowDobPicker(false);
    }
    if (date) {
      updateField('dateOfBirth', date);
    }
  };

  const departments = [
    'Human Resources',
    'Web Development',
    'QA',
    'SAP',
  ];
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

  const handleRegister = async () => {
   
    const validations = {
      fullName: validateName(formData.fullName),
      employeeId: validateEmployeeId(formData.employeeId),
      department: validateDepartment(formData.department),
      country: validateCountry(formData.country),
      state: validateState(formData.state),
      city: validateCity(formData.city),
      pincode: validatePincode(formData.pincode),
      mobile: validateMobile(formData.mobile),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password),
      confirmPassword: validatePasswordMatch(formData.password, formData.confirmPassword),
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
      try {
        
       
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;

       
        const employeesRef = collection(db, "users");
        const q = query(employeesRef, where("employeeId", "==", formData.employeeId));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          
          await deleteUser(user);
          setErrors(prev => ({
            ...prev,
            employeeId: 'This Employee ID is already registered'
          }));
          Alert.alert('Validation Error', 'This Employee ID is already registered');
          return;
        }
        
        
        await setDoc(doc(db, "users", user.uid), {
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
            email: formData.email,
            role: formData.role, 
            createdAt: new Date()
        });

        Alert.alert('Success', 'Registration successful!', [
            { text: 'OK', onPress: () => router.push("/login") }
        ]);

      } catch (error) {
        console.error("Registration error:", error);
        let errorMessage = "An error occurred during registration. " + error.message;
         if (error.code === 'auth/email-already-in-use') {
          errorMessage = "That email address is already in use!";
        } else if (error.code === 'auth/invalid-email') {
          errorMessage = "That email address is invalid!";
        }
        Alert.alert('Registration Error', errorMessage);
      }
    } else {
      Alert.alert('Validation Error', 'Please fix all errors before continuing');
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <SafeAreaView className='flex-1'>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 justify-center items-center bg-gray-100 p-4 m-4">
          <View className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl">
             <Text className="text-3xl font-extrabold text-center text-gray-800 mb-2">Create Your Account</Text>
            <Text className="text-center text-gray-500 mb-8">Join us and start your journey</Text>
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Full Name</Text>
              <TextInput
                placeholder="Enter your name"
                value={formData.fullName}
                onChangeText={(text) => updateField('fullName', text)}
                className={`w-full bg-gray-50 border ${errors.fullName ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                placeholderTextColor="#9ca3af"
              />
              {errors.fullName ? <Text className="text-red-500 text-sm mt-1">{errors.fullName}</Text> : null}
            </View>
            
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Employee-ID</Text>
              <TextInput
                placeholder="Enter your Id"
                value={formData.employeeId}
                onChangeText={(text) => updateField('employeeId', text)}
                className={`w-full bg-gray-50 border ${errors.employeeId ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                placeholderTextColor="#9ca3af"
              />
              {errors.employeeId ? <Text className="text-red-500 text-sm mt-1">{errors.employeeId}</Text> : null}
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Department</Text>
              <TouchableOpacity onPress={() => setShowDepartmentPicker(true)} activeOpacity={0.7}>
                <View style={{ pointerEvents: 'none' }}>
                  <TextInput 
                    placeholder="Select your Department" 
                    editable={false}
                    value={formData.department}
                    className={`w-full bg-gray-50 border ${errors.department ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </TouchableOpacity>
              {errors.department ? <Text className="text-red-500 text-sm mt-1">{errors.department}</Text> : null}
              
              <Modal
                visible={showDepartmentPicker}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowDepartmentPicker(false)}
              >
                <View className="flex-1 justify-end bg-black/50">
                  <View className="bg-white rounded-t-3xl p-6 max-h-96">
                    <View className="flex-row justify-between items-center mb-4">
                      <Text className="text-xl font-bold text-gray-800">Select Department</Text>
                      <TouchableOpacity onPress={() => setShowDepartmentPicker(false)}>
                        <Text className="text-blue-600 font-semibold text-lg">Done</Text>
                      </TouchableOpacity>
                    </View>
                    <ScrollView>
                      {departments.map((dept, index) => (
                        <TouchableOpacity
                          key={index}
                          onPress={() => handleDepartmentSelect(dept)}
                          className={`p-4 border-b border-gray-200 ${formData.department === dept ? 'bg-blue-50' : ''}`}
                        >
                          <Text className={`text-base ${formData.department === dept ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}>
                            {dept}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              </Modal>
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Joining date</Text>
              <TouchableOpacity onPress={() => setShowJoiningDatePicker(true)} activeOpacity={0.7}>
                <View style={{ pointerEvents: 'none' }}>
                  <TextInput 
                    placeholder="Choose Joining Date" 
                    editable={false}
                    value={formData.joiningDate.toDateString()}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </TouchableOpacity>
              {showJoiningDatePicker && (
                <DateTimePicker
                  value={formData.joiningDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onJoiningDateChange}
                />
              )}
              {Platform.OS === 'ios' && showJoiningDatePicker && (
                <Button title="Done" onPress={() => setShowJoiningDatePicker(false)} />
              )}
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Date Of Birth</Text>
              <TouchableOpacity onPress={() => setShowDobPicker(true)} activeOpacity={0.7}>
                <View style={{ pointerEvents: 'none' }}>
                  <TextInput 
                    placeholder="Choose Date Of Birth" 
                    editable={false}
                    value={formData.dateOfBirth.toDateString()}
                    className="w-full bg-gray-50 border border-gray-200 text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </TouchableOpacity>
              {showDobPicker && (
                <DateTimePicker
                  value={formData.dateOfBirth}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onDobChange}
                />
              )}
              {Platform.OS === 'ios' && showDobPicker && (
                <Button title="Done" onPress={() => setShowDobPicker(false)} />
              )}
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Country</Text>
              <TouchableOpacity onPress={() => setShowCountryPicker(true)} activeOpacity={0.7}>
                <View style={{ pointerEvents: 'none' }}>
                  <TextInput 
                    placeholder="Select your Country" 
                    editable={false}
                    value={formData.country}
                    className={`w-full bg-gray-50 border ${errors.country ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </TouchableOpacity>
              {errors.country ? <Text className="text-red-500 text-sm mt-1">{errors.country}</Text> : null}
              
              <Modal
                visible={showCountryPicker}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowCountryPicker(false)}
              >
                <View className="flex-1 justify-end bg-black/50">
                  <View className="bg-white rounded-t-3xl p-6 max-h-96">
                    <View className="flex-row justify-between items-center mb-4">
                      <Text className="text-xl font-bold text-gray-800">Select Country</Text>
                      <TouchableOpacity onPress={() => setShowCountryPicker(false)}>
                        <Text className="text-blue-600 font-semibold text-lg">Done</Text>
                      </TouchableOpacity>
                    </View>
                    <ScrollView>
                      {countries.map((country, index) => (
                        <TouchableOpacity
                          key={index}
                          onPress={() => handleCountrySelect(country)}
                          className={`p-4 border-b border-gray-200 ${formData.country === country ? 'bg-blue-50' : ''}`}
                        >
                          <Text className={`text-base ${formData.country === country ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}>
                            {country}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              </Modal>
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">State</Text>
              <TouchableOpacity 
                onPress={() => {
                  if (formData.country) {
                    setShowStatePicker(true);
                  } else {
                    Alert.alert('Select Country First', 'Please select a country before selecting a state');
                  }
                }} 
                activeOpacity={0.7}
              >
                <View style={{ pointerEvents: 'none' }}>
                  <TextInput 
                    placeholder="Select State" 
                    editable={false}
                    value={formData.state}
                    className={`w-full bg-gray-50 border ${errors.state ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </TouchableOpacity>
              {errors.state ? <Text className="text-red-500 text-sm mt-1">{errors.state}</Text> : null}
              
              <Modal
                visible={showStatePicker}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowStatePicker(false)}
              >
                <View className="flex-1 justify-end bg-black/50">
                  <View className="bg-white rounded-t-3xl p-6 max-h-96">
                    <View className="flex-row justify-between items-center mb-4">
                      <Text className="text-xl font-bold text-gray-800">Select State</Text>
                      <TouchableOpacity onPress={() => setShowStatePicker(false)}>
                        <Text className="text-blue-600 font-semibold text-lg">Done</Text>
                      </TouchableOpacity>
                    </View>
                    <ScrollView>
                      {availableStates.map((state, index) => (
                        <TouchableOpacity
                          key={index}
                          onPress={() => handleStateSelect(state)}
                          className={`p-4 border-b border-gray-200 ${formData.state === state ? 'bg-blue-50' : ''}`}
                        >
                          <Text className={`text-base ${formData.state === state ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}>
                            {state}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              </Modal>
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">City</Text>
              <TextInput
                placeholder="Select City"
                value={formData.city}
                onChangeText={(text) => updateField('city', text)}
                className={`w-full bg-gray-50 border ${errors.city ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                placeholderTextColor="#9ca3af"
              />
              {errors.city ? <Text className="text-red-500 text-sm mt-1">{errors.city}</Text> : null}
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Pincode</Text>
              <TextInput
                placeholder="123456"
                value={formData.pincode}
                onChangeText={(text) => updateField('pincode', text)}
                keyboardType="numeric"
                maxLength={6}
                className={`w-full bg-gray-50 border ${errors.pincode ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                placeholderTextColor="#9ca3af"
              />
              {errors.pincode ? <Text className="text-red-500 text-sm mt-1">{errors.pincode}</Text> : null}
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Mobile Number</Text>
              <TextInput
                placeholder="eg:1234567890"
                value={formData.mobile}
                onChangeText={(text) => updateField('mobile', text)}
                keyboardType="phone-pad"
                maxLength={10}
                className={`w-full bg-gray-50 border ${errors.mobile ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                placeholderTextColor="#9ca3af"
              />
              {errors.mobile ? <Text className="text-red-500 text-sm mt-1">{errors.mobile}</Text> : null}
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Email Address</Text>
              <TextInput
                placeholder="you@example.com"
                value={formData.email}
                onChangeText={(text) => updateField('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
                className={`w-full bg-gray-50 border ${errors.email ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                placeholderTextColor="#9ca3af"
              />
              {errors.email ? <Text className="text-red-500 text-sm mt-1">{errors.email}</Text> : null}
            </View>

            <View className="mb-6">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Password</Text>
              <TextInput
                placeholder="Enter Password"
                value={formData.password}
                onChangeText={(text) => updateField('password', text)}
                secureTextEntry
                className={`w-full bg-gray-50 border ${errors.password ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                placeholderTextColor="#9ca3af"
              />
              {errors.password ? <Text className="text-red-500 text-sm mt-1">{errors.password}</Text> : null}
            </View>
              <View className="mb-6">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Confirm Password</Text>
              <TextInput
                placeholder="Re-Enter Password"
                value={formData.confirmPassword}
                onChangeText={(text) => updateField('confirmPassword', text)}
                secureTextEntry
                className={`w-full bg-gray-50 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                placeholderTextColor="#9ca3af"
              />
              {errors.confirmPassword ? <Text className="text-red-500 text-sm mt-1">{errors.confirmPassword}</Text> : null}
            </View>

            <View className="mb-6">
              <Text className="text-gray-700 font-semibold mb-2 ml-1">Role</Text>
              <TouchableOpacity onPress={() => setShowRolePicker(true)} activeOpacity={0.7}>
                <View style={{ pointerEvents: 'none' }}>
                  <TextInput 
                    placeholder="Select your Role" 
                    editable={false}
                    value={formData.role}
                    className={`w-full bg-gray-50 border ${errors.role ? 'border-red-500' : 'border-gray-200'} text-gray-700 p-4 rounded-xl focus:border-blue-500 focus:bg-white`}
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </TouchableOpacity>
              {errors.role ? <Text className="text-red-500 text-sm mt-1">{errors.role}</Text> : null}
              
              <Modal
                visible={showRolePicker}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowRolePicker(false)}
              >
                <View className="flex-1 justify-end bg-black/50">
                  <View className="bg-white rounded-t-3xl p-6 max-h-96">
                    <View className="flex-row justify-between items-center mb-4">
                      <Text className="text-xl font-bold text-gray-800">Select Role</Text>
                      <TouchableOpacity onPress={() => setShowRolePicker(false)}>
                        <Text className="text-blue-600 font-semibold text-lg">Done</Text>
                      </TouchableOpacity>
                    </View>
                    <ScrollView>
                      {roles.map((role, index) => (
                        <TouchableOpacity
                          key={index}
                          onPress={() => handleRoleSelect(role)}
                          className={`p-4 border-b border-gray-200 ${formData.role === role ? 'bg-blue-50' : ''}`}
                        >
                          <Text className={`text-base capitalize ${formData.role === role ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}>
                            {role}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              </Modal>
            </View>
            <Pressable 
              onPress={handleRegister}
              className="w-full bg-green-700 p-4 rounded-xl shadow-lg active:opacity-90 active:scale-95"
            >
              <Text className="text-white text-center font-bold text-lg">
                Register
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/login")}
              className="mt-6 active:opacity-70"
            >
              <Text className="text-center text-gray-600">
                Already have an account? <Text className="text-teal-800 font-bold">Login</Text>
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

export default Register;
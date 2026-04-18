import { router } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import {
  Alert,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { auth } from "../../FirebaseConfig";
import { validateEmail, validatePassword } from "../../utils/validation";
import { SafeAreaView } from "react-native-safe-area-context";
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ email: "", password: "" });

  const handleLogin = async () => {
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);

    setErrors({
      email: emailValidation.error,
      password: passwordValidation.error,
    });

    if (emailValidation.isValid && passwordValidation.isValid) {
      try {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password,
        );
        const user = userCredential.user;
        console.log("Logged in user:", user.email);
        router.replace("/(tabs)");
      } catch (error) {
        console.error("Login error:", error);
        let errorMessage = "An error occurred during login.";
        if (error.code === "auth/invalid-email") {
          errorMessage = "Invalid email address.";
        } else if (error.code === "auth/user-not-found") {
          errorMessage = "User not found.";
        } else if (error.code === "auth/wrong-password") {
          errorMessage = "Incorrect password.";
        } else if (error.code === "auth/invalid-credential") {
          errorMessage =
            "Invalid credentials. Please check your email and password.";
        }

        Alert.alert("Login Error", errorMessage);
      }
    } else {
      Alert.alert(
        "Validation Error",
        "Please fix the errors before continuing",
      );
    }
  };

  return (
 
    <SafeAreaView className="flex-1">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View className="flex-1 justify-center items-center px-4 bg-gray-50 mt-8 mr-2 ml-2">
          <Text className="text-3xl font-extrabold text-center text-gray-800 mb-2">
            Welcome Back
          </Text>
          <Text className="text-center text-gray-500 mb-8">
            Sign in to continue
          </Text>

          <View className="w-full mb-4">
            <Text className="text-gray-700 mb-2 font-medium">Email</Text>
            <TextInput
              placeholder="Enter your email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) {
                  setErrors({ ...errors, email: "" });
                }
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              className={`border ${errors.email ? "border-red-500" : "border-gray-300"} p-4 rounded-lg w-full bg-white focus:border-green-500`}
            />
            {errors.email ? (
              <Text className="text-red-500 text-sm mt-1">{errors.email}</Text>
            ) : null}
          </View>

          <View className="w-full mb-6">
            <Text className="text-gray-700 mb-2 font-medium">Password</Text>
            <TextInput
              placeholder="Enter your password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) {
                  setErrors({ ...errors, password: "" });
                }
              }}
              secureTextEntry
              className={`border ${errors.password ? "border-red-500" : "border-gray-300"} p-4 rounded-lg w-full bg-white focus:border-green-500`}
            />
            {errors.password ? (
              <Text className="text-red-500 text-sm mt-1">
                {errors.password}
              </Text>
            ) : null}
          </View>

          <Pressable
            onPress={() => router.push("/forgot")}
            className="w-full items-end mb-6"
          >
            <Text className="text-blue-500 font-medium">Forgot Password?</Text>
          </Pressable>

          <TouchableOpacity
            className="bg-green-600 p-4 rounded-lg w-full shadow-lg active:bg-green-700"
            onPress={handleLogin}
          >
            <Text className="text-white text-center font-bold text-lg">
              Login
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="mt-6"
            onPress={() => router.push("/register")}
          >
            <Text className="text-center text-gray-600">
              Don&apos;t have an account?{" "}
              <Text className="text-green-600 font-bold">Register</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Login;

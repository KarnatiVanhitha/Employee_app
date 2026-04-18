import { router } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";
import { useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../../FirebaseConfig";
import { validateEmail } from "../../utils/validation";

const Forgot = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleResetPassword = async () => {
    const emailValidation = validateEmail(email);

    if (!emailValidation.isValid) {
      setError(emailValidation.error);
      Alert.alert("Validation Error", emailValidation.error);
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert(
        "Success",
        "Password reset link has been sent to your email!",
        [{ text: "OK", onPress: () => router.replace("/login") }],
      );
    } catch (err) {
      console.error("Password reset error:", err);
      let errorMessage = "Failed to send reset email.";
      if (err.code === "auth/user-not-found") {
        errorMessage = "User not found with this email.";
      } else if (err.code === "auth/invalid-email") {
        errorMessage = "Invalid email address.";
      }
      Alert.alert("Error", errorMessage);
    }
  };

  return (
    <SafeAreaView className="flex-1 justify-center items-center px-6 bg-gray-50 m-4">
      <Text className="text-3xl font-extrabold text-center text-gray-800 mb-2">
        Forgot Password
      </Text>
      <Text className="text-center text-gray-500 mb-8">
        Enter your email to reset password
      </Text>

      <View className="w-full mb-4">
        <Text className="text-gray-700 mb-2 font-medium">Email</Text>
        <TextInput
          placeholder="Enter your email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (error) {
              setError("");
            }
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          className={`border ${error ? "border-red-500" : "border-gray-300"} p-4 rounded-lg w-full bg-white focus:border-green-500`}
        />
        {error ? (
          <Text className="text-red-500 text-sm mt-1">{error}</Text>
        ) : null}
      </View>

      <TouchableOpacity
        className="bg-green-600 p-4 rounded-lg w-full shadow-lg active:bg-green-700"
        onPress={handleResetPassword}
      >
        <Text className="text-white text-center font-bold text-lg">
          Reset Password
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="mt-6"
        onPress={() => router.replace("/login")}
      >
        <Text className="text-center text-gray-600">
          Remember your password?{" "}
          <Text className="text-green-600 font-bold">Login</Text>
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default Forgot;

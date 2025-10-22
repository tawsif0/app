import React, { useState, useEffect,useRef } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  Pressable,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import * as Font from 'expo-font';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';

const LoginForm = () => {
  const { width, height } = useWindowDimensions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const navigation = useNavigation();
const [userType, setUserType] = useState(null);

const base_url = 'https://genius-backend.arbeittechnology.com';


  useEffect(() => {
    const initialize = async () => {
      await Font.loadAsync({
        'Poppins-Medium': require('../../assets/fonts/Poppins-Medium.ttf'),
      });
      // await checkLoginStatus();
    };
    initialize();
  }, []);

  // const checkLoginStatus = async () => {
  //   try {
  //     const token = await AsyncStorage.getItem('userToken');
  //     if (token) {
  //       navigation.navigate('Bottom');
  //     }
  //   } catch (error) {
  //     console.error('Failed to check login status:', error);
  //   }
  // };

  const storeUserData = async (token, userData) => {
    try {
      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
    } catch (error) {
      console.error('Failed to save user data:', error);
      throw error;
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'আইডি নম্বর আবশ্যক';
    if (!password.trim()) newErrors.password = 'পাসওয়ার্ড আবশ্যক';
    else if (password.length < 6) newErrors.password = 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  // const hideAlert = () => {
  //   setShowSuccessAlert(false);
  //   setShowErrorAlert(false);
  //   if (showSuccessAlert) {
  //     navigation.dispatch(
  //       CommonActions.reset({
  //         index: 0,
  //         routes: [{ name: 'MainDrawer' }],
  //       })
  //     );
  //   }
  // };
// Modify your handleLogin function to ensure proper data handling
// Modify your handleLogin function to ensure proper data handling
const handleLogin = async () => {
  if (!validate()) return;

  setLoading(true);
  console.log(email, password);

  try {
    const response = await axios.post(`${base_url}/auth/login`, {
      email,
      password,
    });

    console.log(response);

    const { success, type, token, userData } = response.data;
    console.log(type);

    if (success && userData) {
      if (type === "student") {
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(userData));
        setUserType("student");

        // Navigate to correct route
        navigation.reset({
          index: 0,
          routes: [{ name: "MainDrawer" }], // ✅ Make sure this matches your route name exactly
        });

        showAlert('সফল লগইন', 'আপনি সফলভাবে লগইন করেছেন!', true);

      } else if (type === "teacher") {
        await AsyncStorage.setItem('teacherToken', token);
        await AsyncStorage.setItem('teacherData', JSON.stringify(userData));
        setUserType("teacher");

        // Navigate to correct route
        navigation.reset({
          index: 0,
          routes: [{ name: "TeacherTab" }], // ✅ Make sure this matches your route name exactly
        });

        showAlert('সফল লগইন', 'আপনি সফলভাবে লগইন করেছেন!', true);
      }
    } else {
      showAlert('লগইন ব্যর্থ', 'ব্যবহারকারীর তথ্য পাওয়া যায়নি', false);
    }
  } catch (error) {
    console.error('Login error:', error);
    let errorMessage = 'অপ্রত্যাশিত একটি সমস্যা ঘটেছে';
    if (error.response) {
      errorMessage = error.response.data.message || 'ভুল আইডি বা পাসওয়ার্ড';
    } else if (error.request) {
      errorMessage = 'সার্ভারের সাথে সংযোগ সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।';
    }
    showAlert('লগইন ব্যর্থ', errorMessage, false);
  } finally {
    setLoading(false);
  }
};


const showAlert = (title, message, isSuccess, userType = null) => {
  setAlertTitle(title);
  setAlertMessage(message);
  if (isSuccess) {
    // setUserType(userType); // Store the userType in state
    setShowSuccessAlert(true);
  } else {
    setShowErrorAlert(true);
  }
};

const hideAlert = () => {
  setShowSuccessAlert(false);
  setShowErrorAlert(false);

  if (showSuccessAlert && userType) {
    let targetRoute = 'MainDrawer'; // default

    // Navigate to a specific tab based on userType
    if (userType === 'teacher') {
      targetRoute = 'Teachertab';
    } else if (userType === 'student') {
      targetRoute = 'MainDrawer';
    }
    // Add more user types if needed

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: targetRoute }],
      })
    );
  }
};

  return (
    <View style={{ width, height }} className="bg-white justify-center items-center px-5 font-mono">
      {/* Success Alert Modal */}
      <Modal
        visible={showSuccessAlert}
        transparent={true}
        animationType="fade"
        onRequestClose={hideAlert}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="w-[80%] bg-white rounded-2xl p-6 items-center shadow-lg">
            <View className="mb-4">
              <Ionicons name="checkmark-circle" size={60} color="#4BB543" />
            </View>
            <Text className="text-2xl font-bold mb-2 text-gray-800 text-center">{alertTitle}</Text>
            <Text className="text-lg text-gray-600 mb-6 text-center">{alertMessage}</Text>
            <TouchableOpacity
              className="w-full bg-[#4BB543] rounded-lg py-4 items-center"
              onPress={hideAlert}
            >
              <Text className="text-white text-lg font-bold">চালিয়ে যান</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Error Alert Modal */}
      <Modal
        visible={showErrorAlert}
        transparent={true}
        animationType="fade"
        onRequestClose={hideAlert}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="w-[80%] bg-white rounded-2xl p-6 items-center shadow-lg">
            <View className="mb-4">
              <Ionicons name="close-circle" size={60} color="#ff3333" />
            </View>
            <Text className="text-2xl font-bold mb-2 text-gray-800 text-center">{alertTitle}</Text>
            <Text className="text-lg text-gray-600 mb-6 text-center">{alertMessage}</Text>
            <TouchableOpacity
              className="w-full bg-[#ff3333] rounded-lg py-4 items-center"
              onPress={hideAlert}
            >
              <Text className="text-white text-lg font-bold">আবার চেষ্টা করুন</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Login Form */}
      <View className="w-full">
        {/* Header */}
        <View className="items-center mb-10">
          <Image
            source={require('../../assets/logo.png')}
            className="w-[100px] h-[100px] mb-4"
            resizeMode="contain"
          />
          <Text className="text-[23px] font-semibold text-blue-800">স্বাগতম</Text>
          <Text className="text-[17px] text-gray-500 mt-2">আপনার অ্যাকাউন্টে লগইন করুন</Text>
        </View>

        {/* Email Input */}
     <View className="mb-6">
  <Text className="text-[15px] text-gray-700 mb-2">আইডি নম্বর</Text>
  <View className={`flex-row items-center bg-white border-[1px] rounded-lg px-4 ${errors.email ? 'border-red-500' : 'border-gray-200'}`}>
    <TextInput
      value={email}
      onChangeText={setEmail}
      placeholder="আইডি নম্বর"
      autoCapitalize="none"
      placeholderTextColor="#9CA3AF"
      className="flex-1 h-14 text-[14px] text-gray-800"
    />
    <Ionicons name="person-outline" size={24} color="#9CA3AF" />
  </View>
  {errors.email && <Text className="text-base text-red-500 mt-2">{errors.email}</Text>}
</View>


        {/* Password Input */}
        <View className="mb-4">
          <Text className="text-[15px] text-gray-700 mb-2">পাসওয়ার্ড</Text>
          <View className={`flex-row items-center bg-white border-[1px] rounded-lg px-4 ${errors.password ? 'border-red-500' : 'border-gray-300'}`}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="আপনার পাসওয়ার্ড লিখুন"
              secureTextEntry={secureText}
              placeholderTextColor="#9CA3AF"
              className="flex-1 h-14 text-[15px] text-gray-800"
            />
            <Pressable onPress={() => setSecureText(!secureText)}>
              <Ionicons
                name={secureText ? 'eye-off-outline' : 'eye-outline'}
                size={24}
                color="#9CA3AF"
              />
            </Pressable>
          </View>
          {errors.password && <Text className="text-base text-red-500 mt-2">{errors.password}</Text>}
        </View>

        {/* Login Button */}
        <TouchableOpacity
          onPress={handleLogin}
          className={`rounded-lg py-4 items-center mb-6 ${loading ? 'bg-[#20bf6b]' : 'bg-green-600'}`}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <Text className="text-white text-xl font-medium">লগইন</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginForm;
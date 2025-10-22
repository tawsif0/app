import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const base_url = 'https://genius-backend.arbeittechnology.com';

export default function Tchangepassword() {
  const navigation = useNavigation();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        setTeacher(parsedData);
      } catch (err) {
        console.error('Error fetching teacher data:', err.message);
        Alert.alert('Error', 'Failed to load user data');
      } finally {
        setLoading(false);
      }
    };
    fetchTeacherData();
  }, []);

  const handlePasswordUpdate = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      return Alert.alert('Validation Error', 'All fields are required');
    }

    if (newPassword !== confirmPassword) {
      return Alert.alert('Validation Error', 'New passwords do not match');
    }

    if (newPassword.length < 8) {
      return Alert.alert(
        'Validation Error',
        'Password must be at least 8 characters long'
      );
    }

    try {
      const storedData = await AsyncStorage.getItem('teacherData');
      const parsedData = JSON.parse(storedData);
      
      const response = await axios.put(
        `${base_url}/api/admin/teacher/update-password/${parsedData._id}`,
        { currentPassword, newPassword, confirmPassword }
      );
 console.log(response)
      if (response.data.success) {
        Alert.alert('Success', 'Password updated successfully');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        Alert.alert('Error', response.data.message );
      }
    } catch (err) {
      console.error('Password update error:', err.response?.data || err.message);
      const errorMessage = err.response?.data?.error || 'An error occurred while updating the password';
      Alert.alert('Error', errorMessage);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-row items-center px-4 py-4 bg-white border-b border-gray-200 shadow-sm">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900 ml-4">পাসওয়ার্ড পরিবর্তন করুন</Text>
      </View>

      <View className="p-5">
        {/* Current Password */}
        <View className="mb-4 relative">
          <Text className="mb-1 text-sm text-gray-600">Current Password</Text>
          <TextInput
            secureTextEntry={!showCurrent}
            placeholder="Enter current password"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            className="px-4 py-2 pr-10 rounded-[5px] border border-gray-300 bg-white text-gray-800"
          />
          <TouchableOpacity
            className="absolute right-3 top-9"
            onPress={() => setShowCurrent(!showCurrent)}
          >
            <Ionicons name={showCurrent ? 'eye-off' : 'eye'} size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {/* New Password */}
        <View className="mb-4 relative">
          <Text className="mb-1 text-sm text-gray-600">New Password</Text>
          <TextInput
            secureTextEntry={!showNew}
            placeholder="Enter new password"
            value={newPassword}
            onChangeText={setNewPassword}
            className="px-4 py-2 pr-10 rounded-[5px] border border-gray-300 bg-white text-gray-800"
          />
          <TouchableOpacity
            className="absolute right-3 top-9"
            onPress={() => setShowNew(!showNew)}
          >
            <Ionicons name={showNew ? 'eye-off' : 'eye'} size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {/* Confirm Password */}
        <View className="mb-6 relative">
          <Text className="mb-1 text-sm text-gray-600">Confirm New Password</Text>
          <TextInput
            secureTextEntry={!showConfirm}
            placeholder="Confirm new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            className="px-4 py-2 pr-10 rounded-[5px] border border-gray-300 bg-white text-gray-800"
          />
          <TouchableOpacity
            className="absolute right-3 top-9"
            onPress={() => setShowConfirm(!showConfirm)}
          >
            <Ionicons name={showConfirm ? 'eye-off' : 'eye'} size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {/* Update Button */}
        <TouchableOpacity
          onPress={handlePasswordUpdate}
          className="bg-blue-500 rounded-[5px] py-3"
        >
          <Text className="text-white text-center font-semibold text-base">Update</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
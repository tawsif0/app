import { View, Text, Image, TouchableOpacity, Modal, Pressable } from 'react-native';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import CustomHeader from '../CustomHeader';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { Switch } from 'react-native';
import Teacherheader from './Teacherheader';
const base_url = 'https://genius-backend.arbeittechnology.com';


const Tprofile = () => {
  const [student, setStudent] = useState(null);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const navigation = useNavigation();
const [notificationEnabled, setNotificationEnabled] = useState(false);
  useEffect(() => {
    console.log("dsdsd")
    const fetchStudentData = async () => {
      try {
              const teacherData = await AsyncStorage.getItem('teacherData');
        const parsedTeacher = JSON.parse(teacherData);
        const response = await axios.get(`${base_url}/api/admin/teacher/${parsedTeacher._id}`);
        console.log(response.data) 
        if (response.data) {
            console.log("sss")
          console.log(response.data)
          setStudent(response.data);
        }
      } catch (err) {
        console.error('Error fetching student:', err.message);
      }
    };
    fetchStudentData();
  }, []);


  const handleLogout = async () => {
    try {
      await AsyncStorage.clear(); // clear all stored data
      setLogoutModalVisible(false);
      // Redirect to login or any initial screen after logout
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],  // change 'Login' to your login screen name
        })
      );
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  if (!student) {
    return <Text className="text-center mt-10">লোড হচ্ছে...</Text>;
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <Teacherheader/>

      {/* Profile Image Section */}
      <View className="w-full h-40 rounded-b-3xl flex items-center justify-center relative overflow-hidden">
        <View className="items-center">
          <View className="relative">
            <Image
              source={{ uri: `${base_url}/images/${student?.profilePic}` }}
              className="w-[100px] h-[100px] rounded-full border-4 border-white"
            />
            {/* <TouchableOpacity className="absolute bottom-0 right-0 bg-yellow-400 p-1 rounded-full border border-white">
              <Feather name="edit-2" size={16} color="white" />
            </TouchableOpacity> */}
          </View>
        </View>
      </View>

      {/* Profile Info */}
      <View className="mt-4 items-center">
        <Text className="text-xl font-bold text-gray-800">{student.name}</Text>
        <Text className="text-sm text-yellow-500 mt-1">{student.email}</Text>
      </View>

      {/* Option List */}
      <View className="mt-8 px-6 space-y-4">
        <TouchableOpacity className="flex-row items-center mb-[10px] justify-between bg-white py-4 px-4 rounded-[5px] border border-gray-100"onPress={()=> navigation.navigate('Teditprofile')}>
          <View className="flex-row items-center space-x-3 flex gap-2">
            <Ionicons name="person-circle-outline" size={22} color="#fbbf24" />
            <Text className="text-gray-800 font-medium">প্রোফাইল সম্পাদনা করুন</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="gray" />
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center mb-[10px] justify-between bg-white py-4 px-4 rounded-[5px] border border-gray-100"onPress={()=> navigation.navigate('Tchangepassword')}>
          <View className="flex-row items-center space-x-3 flex gap-2">
            <MaterialIcons name="lock-outline" size={22} color="#fbbf24" />
            <Text className="text-gray-800 font-medium">পাসওয়ার্ড পরিবর্তন করুন</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="gray" />
        </TouchableOpacity>

    {/* <TouchableOpacity
  activeOpacity={1}
  className="flex-row items-center mb-[10px] justify-between bg-white py-4 px-4 rounded-[5px] border border-gray-100"
>
  <View className="flex-row items-center space-x-3">
    <Ionicons name="notifications-outline" size={22} color="#fbbf24" />
    <Text className="text-gray-800 font-medium">নোটিফিকেশন সেটিংস</Text>
  </View>
  <Switch
    value={notificationEnabled}
    onValueChange={setNotificationEnabled}
    trackColor={{ false: '#d1d5db', true: '#fbbf24' }}
    thumbColor={notificationEnabled ? '#facc15' : '#f4f4f5'}
  />
</TouchableOpacity> */}

        {/* Logout Button */}
        <TouchableOpacity
          onPress={() => setLogoutModalVisible(true)}
          className="flex-row items-center mb-[10px] justify-between bg-white py-4 px-4 rounded-[5px] border border-gray-100"
        >
          <View className="flex-row items-center space-x-3 flex gap-2">
            <MaterialIcons name="logout" size={22} color="#ef4444" />
            <Text className="text-red-500 font-medium">লগআউট</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={logoutModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setLogoutModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 px-6">
          <View className="w-full max-w-md bg-white rounded-2xl p-6 shadow-lg">
            <Text className="text-xl font-semibold text-gray-800 mb-4 text-center">আপনি কি সত্যিই লগআউট করতে চান?</Text>

            <View className="flex-row flex justify-center gap-[10px] mt-6">
              <Pressable
                onPress={() => setLogoutModalVisible(false)}
                className="bg-gray-300 px-6 py-3 rounded-lg"
              >
                <Text className="text-gray-700 font-medium text-center">বাতিল</Text>
              </Pressable>

              <Pressable
                onPress={handleLogout}
                className="bg-red-500 px-6 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center">লগআউট</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Tprofile;

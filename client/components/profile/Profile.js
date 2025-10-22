import { View, Text, Image, TouchableOpacity, Modal, Pressable } from 'react-native';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions, useNavigation } from '@react-navigation/native';

const base_url = 'https://genius-backend.arbeittechnology.com';

const Profile = () => {
  const [student, setStudent] = useState(null);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        const response = await axios.get(`${base_url}/api/admin/student/${parsedData._id}`);
        if (response.data.success) {
          setStudent(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching student:', err.message);
      }
    };
    fetchStudentData();
  }, []);

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      setLogoutModalVisible(false);
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };


  return (
    <SafeAreaView className="flex-1 bg-white">
           <View className="flex-row items-center px-4 py-4 mb-3 bg-white border-gray-300 shadow-sm">
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold text-gray-900 ml-5">প্রোফাইল</Text>
      </View>

      {/* Banner and Profile Picture */}
      <View className="w-full relative">
        <Image
          source={{ uri: 'https://images.pexels.com/photos/13549648/pexels-photo-13549648.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' }}
          className="w-full h-32"
        />
        <View className="absolute left-4 -bottom-10">
          <Image
            source={{ uri: `${base_url}/images/${student?.profilePic}` }}
            className="w-20 h-20 rounded-full border-4 border-white"
          />
        </View>
      </View>

      {/* White Card Info Section */}
      <View className="bg-white mt-14 mx-4 p-4 rounded-xl border border-gray-200">
        {/* Top Info */}
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-xl font-bold text-gray-800">{student?.name}</Text>
       <Text className="text-gray-500">
  {student?.gender === 'male'
    ? 'ছেলে'
    : student?.gender === 'female'
    ? 'মেয়ে'
    : 'অনির্দিষ্ট'}
</Text>

          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Editprofile')}
            className="flex-row items-center gap-1 text-white bg-[#20bf6b] px-3 py-1.5 rounded-full"
          >
            <Ionicons name="create-outline" size={14} color="#fff" />
            <Text className="text-sm text-white">এডিট</Text>
          </TouchableOpacity>
        </View>

        <View className="border-t border-gray-100 mb-4" />

        {/* Student Info */}
        <View className="space-y-2">
          <View>
            <Text className="text-gray-500 text-base">তোমার নাম</Text>
            <Text className="text-base font-medium text-gray-800">{student?.name}</Text>
          </View>
          <View>
            <Text className="text-gray-500 text-base">মোবাইল নাম্বার</Text>
            <Text className="text-base font-medium text-gray-800">{student?.mobile}</Text>
          </View>
          {/* <View>
            <Text className="text-gray-500 text-base">জন্ম তারিখ</Text>
            <Text className="text-base font-medium text-gray-800">{student.dob}</Text>
          </View> */}
          <View>
            <Text className="text-gray-500 text-base">তোমার মাদ্রাসা</Text>
            <Text className="text-base font-medium text-gray-800">জিনিয়াস তারবিয়াতুল উম্মাহ ইন্টা. মাদ্রাসা</Text>
          </View>
        </View>
      </View>

      {/* Option Buttons */}
      <View className="mt-6 px-4 space-y-3">
        <TouchableOpacity
          onPress={() => navigation.navigate('Changepassword')}
          className="flex-row items-center justify-between p-4 rounded-md border border-gray-100 bg-white"
        >
          <View className="flex-row items-center gap-2">
            <MaterialIcons name="lock-outline" size={22} color="#fbbf24" />
            <Text className="text-gray-800 font-medium">পাসওয়ার্ড পরিবর্তন করুন</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="gray" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setLogoutModalVisible(true)}
          className="flex-row items-center justify-between p-4 mt-2 rounded-md border border-gray-100 bg-white"
        >
          <View className="flex-row items-center gap-2">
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
            <View className="flex-row justify-center gap-4 mt-6">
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

export default Profile;

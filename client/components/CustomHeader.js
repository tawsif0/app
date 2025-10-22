import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';

// Replace with your actual API base URL
const base_url = 'http://192.168.0.106:8080';

const CustomHeader = () => {
  const navigation = useNavigation();
  const [student, setStudent] = useState(null);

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
  // useEffect(() => {
  //   const clearStorage = async () => {
  //     try {
  //       await AsyncStorage.clear();
  //       console.log('AsyncStorage cleared on app start');
  //     } catch (e) {
  //       console.error('Failed to clear AsyncStorage', e);
  //     }
  //   };
    
  //   clearStorage();
  // }, []);

  return (
    <View className="flex-row justify-between items-center py-3 mx-4 mt-3">
      {/* Profile Info */}
      <TouchableOpacity className="flex-row items-center" onPress={() => navigation.navigate('Profile')}>
        <Image
           source={{ uri: `${base_url}/images/${student?.profilePic}` }}
          className="w-10 h-10 rounded-full"
        />
        <View className="ml-3">
          <Text className="text-black font-semibold text-base">
            {student?.name || 'Loading...'}
          </Text>
          <Text className="text-gray-500 text-sm">
            ক্লাস {student?.studentClass || '...'} {student?.section || ''}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Right Icons */}
      <View className="flex-row items-center space-x-4">
        {/* <TouchableOpacity className="p-2" onPress={() => console.log('Download')}>
          <Feather name="download" size={22} color="#000" />
        </TouchableOpacity> */}

        <TouchableOpacity className="relative p-2" onPress={() => navigation.navigate('Notification')}>
          <Icon name="notifications-outline" size={24} color="#000" />
          {/* Badge */}
          <View className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CustomHeader;

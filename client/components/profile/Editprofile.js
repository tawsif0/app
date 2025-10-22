import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
const base_url = 'https://genius-backend.arbeittechnology.com';


export default function NotificationScreen() {
  const navigation = useNavigation();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({});

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        const response = await axios.get(`${base_url}/api/admin/student/${parsedData._id}`);
        if (response.data.success) {
          setStudent(response.data.data);
          setForm(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching student:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchStudentData();
  }, []);

  const handleInputChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleUpdate = async () => {
    try {
      const updateData = {
        name: form.name,
        fatherName: form.fatherName,
        motherName: form.motherName,
        email: form.email,
        mobile: form.mobile,
      };
      const response = await axios.put(`${base_url}/api/admin/student/${student._id}`, updateData);
      if (response.data.success) {
        Alert.alert('Success', 'Profile updated successfully');
        // Update local storage if needed
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        await AsyncStorage.setItem('userData', JSON.stringify({
          ...parsedData,
          ...updateData
        }));
      } else {
        Alert.alert('Failed', 'Failed to update profile');
      }
    } catch (err) {
      console.error('Update error:', err.message);
      Alert.alert('Error', 'An error occurred while updating');
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center px-4 py-4 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold text-gray-900 ml-4">প্রোফাইল সম্পাদনা</Text>
      </View>

      <ScrollView className="px-4 py-2">
        {/* Profile Picture */}
        <View className="items-center my-4">
          <Image
            source={{ uri: `${base_url}/images/${student.profilePic}` }}
            className="w-28 h-28 rounded-full border border-gray-300"
          />
        </View>

        {/* Section Title */}
        <Text className="text-lg font-semibold text-gray-800 mb-3">ব্যক্তিগত তথ্য</Text>

        {/* Field Renderer */}
        {[
          { label: 'Name', key: 'name', editable: true },
          { label: 'Father\'s Name', key: 'fatherName', editable: true },
          { label: 'Mother\'s Name', key: 'motherName', editable: true },
          { label: 'Address', key: 'address' },
          { label: 'Gender', key: 'gender' },
          { label: 'Birthdate', key: 'birthdate' },
          { label: 'Education', key: 'education' },
          { label: 'Subject', key: 'subject' },
          { label: 'Mobile', key: 'mobile', editable: true },
          { label: 'Email', key: 'email', editable: true },
          { label: 'Class Roll', key: 'classRoll' },
          { label: 'Class', key: 'studentClass' },
          { label: 'Section', key: 'section' },
          { label: 'Education Status', key: 'educationStatus' },
        ].map(field => (
          <View className="mb-4" key={field.key}>
            <Text className="mb-1 text-sm text-gray-600">{field.label}</Text>
            <TextInput
              value={form[field.key]?.toString() || ''}
              editable={field.editable || false}
              onChangeText={text => handleInputChange(field.key, text)}
              placeholder={field.label}
              className={`px-4 py-2 rounded-[5px] border text-gray-800 ${
                field.editable ? 'bg-white border-gray-300' : 'bg-gray-100 border-gray-200'
              }`}
            />
          </View>
        ))}

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleUpdate}
          className="bg-blue-600 rounded-[5px] py-3 mt-6 mb-12"
        >
          <Text className="text-white text-center font-semibold text-base">
            Update Profile
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
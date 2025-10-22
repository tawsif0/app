import React, { useState, useEffect ,useRef} from 'react';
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
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

const base_url = 'https://genius-backend.arbeittechnology.com';

export default function TEditprofile() {
  const navigation = useNavigation();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({});
  const [image, setImage] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        const teacherData = await AsyncStorage.getItem('teacherData');
        const parsedTeacher = JSON.parse(teacherData);
        const response = await axios.get(`${base_url}/api/admin/teacher/${parsedTeacher._id}`);
        if (response.data) {
          setTeacher(response.data);
          setForm(response.data);
        }
      } catch (err) {
        console.error('Error fetching teacher:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTeacherData();
  }, []);

  const handleInputChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      // Compress and resize the image
      const manipResult = await manipulateAsync(
        result.assets[0].uri,
        [{ resize: { width: 500 } }],
        { compress: 0.7, format: SaveFormat.JPEG }
      );
      setImage(manipResult.uri);
    }
  };

  const handleUpdate = async () => {
    setIsUpdating(true);
    try {
      const formData = new FormData();
      
      // Add all fields to formData
      formData.append('name', form.name || '');
      formData.append('fatherName', form.fatherName || '');
      formData.append('motherName', form.motherName || '');
      formData.append('address', form.address || '');
      formData.append('gender', form.gender || '');
      formData.append('education', form.education || '');
      formData.append('subject', form.subject || '');
      formData.append('mobile', form.mobile || '');
      formData.append('email', form.email || '');

      // Add image if selected
      if (image) {
        const uriParts = image.split('.');
        const fileType = uriParts[uriParts.length - 1];
        
        formData.append('profilePic', {
          uri: image,
          name: `profile.${fileType}`,
          type: `image/${fileType}`,
        });
      }

      const response = await axios.put(
        `${base_url}/api/admin/teacher/${teacher._id}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data) {
        // Update local storage if needed
        const updatedTeacher = { ...teacher, ...form };
        if (response.data.teacher?.profilePic) {
          updatedTeacher.profilePic = response.data.teacher.profilePic;
        }
        await AsyncStorage.setItem('teacherData', JSON.stringify(updatedTeacher));
        
        Alert.alert('Success', 'Profile updated successfully');
        navigation.goBack();
      } else {
        Alert.alert('Failed', 'Failed to update profile');
      }
    } catch (err) {
      console.error('Update error:', err);
      Alert.alert('Error', err.response?.data?.error || 'An error occurred while updating');
    } finally {
      setIsUpdating(false);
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
            source={{ uri: image || `${base_url}/${teacher?.profilePic}` }}
            className="w-28 h-28 rounded-full border border-gray-300"
          />
          <TouchableOpacity onPress={pickImage}>
            <Text className="text-sm text-blue-600 mt-2">Change</Text>
          </TouchableOpacity>
        </View>

        {/* Section Title */}
        <Text className="text-lg font-semibold text-gray-800 mb-3">ব্যক্তিগত তথ্য</Text>

        {/* Field Renderer */}
        {[
          { label: 'Name', key: 'name', editable: true },
          { label: 'Father\'s Name', key: 'fatherName', editable: true },
          { label: 'Mother\'s Name', key: 'motherName', editable: true },
          { label: 'Address', key: 'address', editable: true },
          { label: 'Gender', key: 'gender', editable: true },
          { label: 'Education', key: 'education', editable: true },
          { label: 'Subject', key: 'subject', editable: true },
          { label: 'Mobile', key: 'mobile', editable: true },
          { label: 'Email', key: 'email', editable: true },
        ].map(field => (
          <View className="mb-4" key={field.key}>
            <Text className="mb-1 text-sm text-gray-600">{field.label}</Text>
            <TextInput
              value={form[field.key]?.toString() || ''}
              editable={field.editable || false}
              onChangeText={text => handleInputChange(field.key, text)}
              placeholder={field.label}
              className={`px-4 py-2 rounded-lg border text-gray-800 ${
                field.editable ? 'bg-white border-gray-300' : 'bg-gray-100 border-gray-200'
              }`}
            />
          </View>
        ))}

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleUpdate}
          disabled={isUpdating}
          className="bg-blue-600 rounded-xl py-3 mt-6 mb-12"
        >
          {isUpdating ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-semibold text-base">
              Update Profile
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
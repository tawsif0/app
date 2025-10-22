import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import Toast from 'react-native-toast-message';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { format } from 'date-fns';
import AsyncStorage from '@react-native-async-storage/async-storage';
const base_url = 'http://192.168.0.102:8080';
const Teacheraddeddiary = ({ navigation }) => {

  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    const fetchDiaryEntries = async () => {
      try {
        setLoading(true);
              const teacherData = await AsyncStorage.getItem('teacherData');
        const parsedTeacher = JSON.parse(teacherData);
        const response = await axios.get(`${base_url}/api/admin/daily-diary/teacher/${parsedTeacher._id}`);
        if (response) {
            console.log(response.data)
          setEntries(response.data.data);
        } else {
          Toast.show({
            type: 'error',
            text1: response.data.message || 'Failed to fetch diary entries',
          });
        }
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Error fetching diary entries',
          text2: error.message,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDiaryEntries();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text className="ml-4 text-xl font-semibold text-gray-800">ডায়েরি এন্ট্রি</Text>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 p-4">
        {loading ? (
          <ActivityIndicator size="large" color="#4F46E5" />
        ) : entries.length > 0 ? (
          entries.map((entry) => (
            <View
              key={entry._id}
              className="mb-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm"
            >
              <Text className="text-lg font-bold text-gray-800">{entry.subjectName}</Text>
              <Text className="text-sm text-gray-600">
                🗓️ {format(new Date(entry.date), 'PPP')} | 🧑‍🏫 {entry.teacherName}
              </Text>
              <Text className="mt-2 text-sm text-gray-700">
                📘 টপিক: {entry.topicCovered}
              </Text>
              <Text className="text-sm text-gray-700">
                🏠 হোমওয়ার্ক: {entry.homework}
              </Text>
              <Text className="text-sm text-gray-700">
                📝 নোট: {entry.note}
              </Text>
            </View>
          ))
        ) : (
          <Text className="text-center text-gray-500 mt-8">No diary entries found.</Text>
        )}
      </ScrollView>

      <Toast />
    </SafeAreaView>
  );
};

export default Teacheraddeddiary;

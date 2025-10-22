import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';
import 'moment/locale/bn'; // For Bangla localization
moment.locale('bn');

const base_url = 'https://genius-backend.arbeittechnology.com';

const dayInBangla = {
  Monday: 'সোমবার',
  Tuesday: 'মঙ্গলবার',
  Wednesday: 'বুধবার',
  Thursday: 'বৃহস্পতিবার',
  Friday: 'শুক্রবার',
  Saturday: 'শনিবার',
  Sunday: 'রবিবার',
};

const dayColors = {
  Monday: '#FB923C', // orange-400
  Tuesday: '#9333EA', // purple-600
  Wednesday: '#EC4899', // pink-500
  Thursday: '#FACC15', // yellow-400
  Friday: '#1D4ED8', // blue-700
  Saturday: '#22C55E', // green-500
  Sunday: '#EF4444', // red-500
};

const Lesson = () => {
  const [routineData, setRoutineData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchRoutine = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        const className = parsedData?.studentClass;

        const response = await axios.get(`${base_url}/api/admin/daily-diary/class/${className}`);

        if (response.data.success) {
          // Sort entries by date in descending order (newest first)
          const sortedEntries = response.data.data.sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
          });
          setRoutineData(sortedEntries);
        }
      } catch (err) {
        console.error('রুটিন আনতে সমস্যা হয়েছে:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRoutine();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text className="mt-2 text-gray-600">ডেটা লোড হচ্ছে...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center px-4 py-4 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold text-gray-900 ml-5">সাপ্তাহিক পাঠ পরিকল্পনা</Text>
      </View>

      {/* Content */}
      <ScrollView className="px-4 py-4">
        {routineData.length === 0 ? (
          <View className="flex-1 justify-center items-center py-10">
            <Text className="text-gray-500 text-lg">কোন পাঠ পরিকল্পনা পাওয়া যায়নি</Text>
          </View>
        ) : (
          routineData.map((entry, index) => {
            const date = entry.date ? moment(entry.date).format('LL') : 'তারিখ নেই';
            const day = entry.day ? dayInBangla[entry.day] || entry.day : 'দিন নেই';
            const dayColor = entry.day ? dayColors[entry.day] || '#4F46E5' : '#4F46E5';

            return (
              <View key={entry._id} className="mb-6 bg-white rounded-lg shadow-sm overflow-hidden ">
                {/* Date and Day Header */}
                <View 
                  className="px-4 py-3 flex-row justify-between items-center"
                  style={{ backgroundColor: dayColor }}
                >
                  <Text className="text-white font-bold text-lg">{day}</Text>
                  <Text className="text-white font-medium">{date}</Text>
                </View>

                {/* Lesson Content */}
                <View className="p-4">
                  {/* Subject and Teacher */}
                  <View className="mb-4">
                    <Text className="text-gray-500 text-sm font-medium">বিষয়</Text>
                    <Text className="text-gray-800 text-lg font-bold mt-1">
                      {entry.subjectName || 'উল্লেখ নেই'}
                    </Text>
                    <Text className="text-gray-600 text-sm mt-1">
                      শিক্ষক: {entry.teacherName || 'উল্লেখ নেই'}
                    </Text>
                  </View>

                  {/* Divider */}
                  <View className="border-b border-gray-200 my-2"></View>

                  {/* Topic Covered */}
                  <View className="mb-4">
                    <Text className="text-gray-500 text-sm font-medium">আজকের পাঠ</Text>
                    <Text className="text-gray-800 text-base mt-1 leading-6">
                      {entry.topicCovered || 'কোনো বিষয় উল্লেখ করা হয়নি'}
                    </Text>
                  </View>

                  {/* Homework */}
                  <View className="mb-4">
                    <Text className="text-gray-500 text-sm font-medium">বাড়ির কাজ</Text>
                    <Text className="text-gray-800 text-base mt-1 leading-6">
                      {entry.homework || 'কোনো বাড়ির কাজ দেওয়া হয়নি'}
                    </Text>
                  </View>

                  {/* Notes */}
                  <View>
                    <Text className="text-gray-500 text-sm font-medium">বিশেষ নির্দেশনা</Text>
                    <Text className="text-gray-800 text-base mt-1 leading-6">
                      {entry.note || 'কোনো বিশেষ নির্দেশনা নেই'}
                    </Text>
                  </View>
                </View>

                {/* Footer with update time */}
                {entry.updatedAt && (
                  <View className="px-4 py-2 bg-gray-50 border-t border-gray-200">
                    <Text className="text-gray-500 text-xs">
                      আপডেট: {moment(entry.updatedAt).format('LLL')}
                    </Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Lesson;
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { useNavigation } from '@react-navigation/native';

const base_url = 'https://genius-backend.arbeittechnology.com';

const dayInBangla = {
  Saturday: 'শনিবার',
  Sunday: 'রবিবার',
  Monday: 'সোমবার',
  Tuesday: 'মঙ্গলবার',
  Wednesday: 'বুধবার',
  Thursday: 'বৃহস্পতিবার',
  Friday: 'শুক্রবার',
};

const dayColors = {
  Saturday: '#4b7bec',
  Sunday: '#20bf6b',
  Monday: '#fa8231',
  Tuesday: '#8854d0',
  Wednesday: '#f7b731',
  Thursday: '#0fb9b1',
  Friday: '#eb3b5a',
};

const Routine = () => {
  const [routineData, setRoutineData] = useState({});
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchRoutine = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        const className = parsedData?.studentClass;
        const response = await axios.get(`${base_url}/api/admin/routine/${className}`);
        if (response.data.success) {
          const groupedByDay = {};
          response.data.data.forEach(item => {
            if (!groupedByDay[item.day]) groupedByDay[item.day] = [];
            groupedByDay[item.day].push(item);
          });
          setRoutineData(groupedByDay);
        }
      } catch (err) {
        console.error('রুটিন আনতে সমস্যা হয়েছে:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRoutine();
  }, []);

  const renderAnimatedCard = (day, index, subjects = []) => (
    <Animatable.View
  key={day}
  animation="fadeInUp"
  delay={index * 150}
  style={{
    width: '48%',
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderColor: '#e5e7eb',
    borderWidth: 1,
  }}
>
  <View style={{ backgroundColor: dayColors[day], padding: 10 }}>
    <Text style={{ fontWeight: 'bold', color: '#fff', textAlign: 'center' }}>
      {dayInBangla[day]}
    </Text>
  </View>
  <View style={{ padding: 10 }}>
    {subjects.length > 0 ? (
      subjects.map((subject, idx) => (
        <View key={idx} style={{ marginBottom: 10 }}>
          <Text style={{ color: '#1f2937', marginBottom: 2 }}>
            <Text style={{ fontWeight: 'bold' }}>বিষয়:</Text> {subject.subjectName}
          </Text>
          <Text style={{ color: '#1f2937', marginBottom: 2 }}>
            <Text style={{ fontWeight: 'bold' }}>শিক্ষক:</Text> {subject.teacherName}
          </Text>
          <Text style={{ color: '#1f2937', marginBottom: 2 }}>
            <Text style={{ fontWeight: 'bold' }}>সময়:</Text> {subject.timeStart} - {subject.timeEnd}
          </Text>
          <Text style={{ color: '#1f2937' }}>
            <Text style={{ fontWeight: 'bold' }}>পিরিয়ড:</Text> {subject.period}
          </Text>
        </View>
      ))
    ) : (
      <Text style={{ color: '#9ca3af', fontSize: 12, textAlign: 'center' }}>😴 তথ্য নেই</Text>
    )}
  </View>
</Animatable.View>

  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text className="mt-2 text-gray-600">রুটিন লোড হচ্ছে...</Text>
      </SafeAreaView>
    );
  }

  const orderedDays = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View className="flex-row items-center px-4 py-4 mb-3 border-b border-gray-300 ">
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold text-gray-900 ml-5"> রুটিন</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {orderedDays.map((day, index) =>
            renderAnimatedCard(day, index, routineData[day] || [])
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Routine;

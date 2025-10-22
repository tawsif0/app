import { View, Text, ScrollView, ActivityIndicator,  RefreshControl , TouchableOpacity, Animated, Easing } from 'react-native';
import React, { useEffect, useState, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';

const base_url = 'https://genius-backend.arbeittechnology.com';

const dayInBangla = {
  Sunday: 'রবিবার',
  Monday: 'সোমবার',
  Tuesday: 'মঙ্গলবার',
  Wednesday: 'বুধবার',
  Thursday: 'বৃহস্পতিবার',
  Friday: 'শুক্রবার',
  Saturday: 'শনিবার',
};

const Exam = () => {
  const [examData, setExamData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (examData.length > 0) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [examData]);

  const fetchExamRoutine = async () => {
    try {
      const storedData = await AsyncStorage.getItem('userData');
      const parsedData = JSON.parse(storedData);
      const className = parsedData?.studentClass;
      const response = await axios.get(`${base_url}/api/admin/exam/class/${className}`);
      
      if (response.data?.success && Array.isArray(response.data.data)) {
        setExamData(response.data.data);
      } else {
        setError('Invalid data format received from server');
      }
    } catch (err) {
      console.error('Error fetching exam routine:', err);
      setError('Failed to load exam routine');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchExamRoutine();
  };

  useEffect(() => {
    fetchExamRoutine();
  }, []);

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('bn-BD', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch (e) {
      return dateString;
    }
  };

  const getExamTypeInBangla = (examType) => {
    switch (examType) {
      case 'Midterm': return 'মিডটার্ম';
      case 'Final': return 'ফাইনাল';
      case 'Half Yearly': return 'অর্ধবার্ষিক';
      case 'Year Final': return 'বার্ষিক';
      default: return examType;
    }
  };

  const CountdownTimer = ({ examDate }) => {
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(examDate));
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      const timer = setInterval(() => {
        setTimeLeft(calculateTimeLeft(examDate));
      }, 1000);
      return () => clearInterval(timer);
    }, [examDate]);

    useEffect(() => {
      if (timeLeft.days === 0 && timeLeft.hours < 12) {
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.05,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }
    }, [timeLeft]);

    function calculateTimeLeft(examDate) {
      if (!examDate) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      
      const now = new Date();
      const exam = new Date(examDate);
      const difference = exam - now;

      if (difference <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }

    const hasExamStarted = timeLeft.days <= 0 && timeLeft.hours <= 0 && timeLeft.minutes <= 0;
    const isToday = timeLeft.days === 0 && !hasExamStarted;
    const isUrgent = timeLeft.days === 0 && timeLeft.hours < 12;

    return (
      <Animated.View 
        style={{
          transform: isUrgent ? [{ scale: pulseAnim }] : [],
        }}
        className={`px-3 py-2 rounded-lg ${hasExamStarted ? 'bg-red-100' : isToday ? 'bg-amber-100' : 'bg-blue-50'}`}
      >
        <Text className={`text-xs font-bold text-center ${hasExamStarted ? 'text-red-800' : isToday ? 'text-amber-800' : 'text-blue-800'}`}>
          {hasExamStarted ? 'শেষ পরীক্ষা ' : isToday ? 'পরীক্ষা আজ ' : 'সময় অবশিষ্ট '}
        </Text>
        {!hasExamStarted && (
          <View className="flex flex-row justify-center mt-1 space-x-2 gap-1">
            {timeLeft.days > 0 && (
              <View className="items-center">
                <Text className={`text-sm font-bold ${isToday ? 'text-amber-700' : 'text-blue-700'}`}>{timeLeft.days}</Text>
                <Text className={`text-xs ${isToday ? 'text-amber-600' : 'text-blue-600'}`}>দিন</Text>
              </View>
            )}
            <View className="items-center">
              <Text className={`text-sm font-bold ${isToday ? 'text-amber-700' : 'text-blue-700'}`}>{timeLeft.hours}</Text>
              <Text className={`text-xs ${isToday ? 'text-amber-600' : 'text-blue-600'}`}>ঘণ্টা</Text>
            </View>
            <View className="items-center">
              <Text className={`text-sm font-bold ${isToday ? 'text-amber-700' : 'text-blue-700'}`}>{timeLeft.minutes}</Text>
              <Text className={`text-xs ${isToday ? 'text-amber-600' : 'text-blue-600'}`}>মিনিট</Text>
            </View>
          </View>
        )}
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#6d28d9" />
        <Animatable.Text 
          animation="fadeIn"
          iterationCount="infinite"
          direction="alternate"
          className="mt-3 text-gray-600 font-medium"
        >
          পরীক্ষার রুটিন লোড হচ্ছে...
        </Animatable.Text>
      </View>
    );
  }

  if (error) {
    return (
      <Animatable.View 
        animation="fadeIn"
        className="flex-1 justify-center items-center bg-white px-6"
      >
        <Ionicons name="warning-outline" size={48} color="#ef4444" />
        <Text className="mt-3 text-red-500 text-center font-medium">ত্রুটি: {error}</Text>
        <TouchableOpacity 
          className="mt-4 bg-purple-600 px-6 py-3 rounded-lg shadow-md"
          onPress={() => {
            setLoading(true);
            setError(null);
            fetchExamRoutine();
          }}
          activeOpacity={0.7}
        >
          <Text className="text-white font-medium">আবার চেষ্টা করুন</Text>
        </TouchableOpacity>
      </Animatable.View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header with Gradient */}

      <View className="flex-row items-center px-4 py-4 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-800 ml-5">পরীক্ষার রুটিন</Text>
      </View>

      {/* Content */}
      <ScrollView 
        className="px-4 py-4" 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6d28d9']}
            tintColor="#6d28d9"
          />
        }
      >
        {examData.length === 0 ? (
          <Animatable.View 
            animation="fadeInUp"
            className="flex-1 justify-center items-center mt-16"
          >
            <View className="bg-purple-50 p-6 rounded-full">
              <Ionicons name="calendar-outline" size={48} color="#a78bfa" />
            </View>
            <Text className="text-gray-500 text-lg mt-5 font-medium">কোন পরীক্ষার রুটিন পাওয়া যায়নি</Text>
            <TouchableOpacity 
              className="mt-6 bg-purple-600 px-6 py-3 rounded-lg shadow-md"
              onPress={onRefresh}
              activeOpacity={0.7}
            >
              <Text className="text-white font-medium">রিফ্রেশ করুন</Text>
            </TouchableOpacity>
          </Animatable.View>
        ) : (
          examData.map((exam, index) => (
            <Animatable.View 
              key={exam._id || index}
              animation="fadeInUp"
              delay={index * 100}
              className="mb-5 bg-white rounded-xl shadow-sm border mb-4 border-gray-100 overflow-hidden"
            >
              {/* Card Header */}
              <View className="flex-row justify-between items-center p-5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
                <View>
                  <Text className="text-xl font-bold text-gray-900">{exam.subjectName || 'N/A'}</Text>
                  <View className="flex-row items-center mt-1">
                    <View className="bg-purple-100 px-2 py-1 rounded-md mr-2">
                      <Text className="text-xs font-medium text-purple-800">
                        {getExamTypeInBangla(exam.examType)}
                      </Text>
                    </View>
                    <Text className="text-sm text-gray-500">
                      {dayInBangla[exam.day] || exam.day}
                    </Text>
                  </View>
                </View>
                <CountdownTimer examDate={exam.date} />
              </View>

              {/* Card Body */}
              <View className="p-5 space-y-4">
                {/* Date Row */}
                <View className="flex-row items-center mb-1">
                  <View className="bg-purple-50 p-2 rounded-lg mr-3">
                    <Ionicons name="calendar" size={18} color="#7c3aed" />
                  </View>
                  <Text className="text-gray-700">
                    <Text className="font-medium text-gray-600">তারিখ: </Text>
                    {formatDate(exam.date)}
                  </Text>
                </View>

                {/* Time & Room Row */}
                <View className="flex-row justify-between mb-1">
                  <View className="flex-row items-center flex-1">
                    <View className="bg-blue-50 p-2 rounded-lg mr-3">
                      <Ionicons name="time" size={18} color="#3b82f6" />
                    </View>
                    <Text className="text-gray-700">
                      <Text className="font-medium text-gray-600">সময়: </Text>
                      {exam.timeStart || 'N/A'} - {exam.timeEnd || 'N/A'}
                    </Text>
                  </View>
                  <View className="flex-row items-center flex-1">
                    <View className="bg-amber-50 p-2 rounded-lg mr-3">
                      <Ionicons name="business" size={18} color="#f59e0b" />
                    </View>
                    <Text className="text-gray-700">
                      <Text className="font-medium text-gray-600">রুম: </Text>
                      {exam.roomNumber || 'N/A'}
                    </Text>
                  </View>
                </View>

                {/* Supervisor Row */}
                <View className="flex-row items-center">
                  <View className="bg-green-50 p-2 rounded-lg mr-3">
                    <Ionicons name="person" size={18} color="#10b981" />
                  </View>
                  <Text className="text-gray-700">
                    <Text className="font-medium text-gray-600">সুপারভাইজার: </Text>
                    {exam.supervisor || 'N/A'}
                  </Text>
                </View>
              </View>
            </Animatable.View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Exam;
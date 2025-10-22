import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { FontAwesome } from '@expo/vector-icons';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import CustomHeader from '../CustomHeader';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Leaderboard from './Leaderboard';
import TeachersList from './TeachersList';

const base_url = 'https://genius-backend.arbeittechnology.com';

const Home = () => {
  const [student, setStudent] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('September 2021');
  const [banners, setBanners] = useState([]);
  const [loadingBanners, setLoadingBanners] = useState(true);
  const [bannerError, setBannerError] = useState(null);
  const navigation = useNavigation();

  // Slider implementation
  const [currentIndex, setCurrentIndex] = useState(0);
  const screenWidth = Dimensions.get('window').width;
  const timerRef = useRef(null);

  useEffect(() => {
    const nn = async () => {
      const storedData = await AsyncStorage.getItem('teacherData');
      console.log(storedData)
    }
    nn()
  }, [])

const menuItems = [
    { icon: 'people-outline', label: 'উপস্থিতি', onPress: () => navigation.navigate('Attendence') },
    { icon: 'document-text-outline', label: 'নীতিমালা', onPress: () => navigation.navigate('Poilicy') },
    { icon: 'person-outline', label: 'প্রোফাইল', onPress: () => navigation.navigate('Profile') },
    { icon: 'notifications-outline', label: 'নোটিফিকেশন', onPress: () => navigation.navigate('Notification') },
    { icon: 'call-outline', label: 'যোগাযোগ', onPress: () => navigation.navigate('Contact') },
    { icon: 'megaphone-outline', label: 'নোটিশ', onPress: () => navigation.navigate('Notice') },
];

  // Fetch banners from API
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        console.log("first")
        setLoadingBanners(true);
      const response = await axios.get(`${base_url}/api/admin/all-banners`);
      setBanners(response.data.data);
      } catch (err) {
        setBannerError('Failed to load banners');
        console.error('Error fetching banners:', err);
      } finally {
        setLoadingBanners(false);
      }
    };
    fetchBanners();
  }, []);

  // Auto-slide effect
  useEffect(() => {
    if (banners.length > 1) {
      timerRef.current = setInterval(() => {
        setCurrentIndex((prevIndex) => 
          prevIndex === banners.length - 1 ? 0 : prevIndex + 1
        );
      }, 3000);

      return () => clearInterval(timerRef.current);
    }
  }, [banners.length]);

  const handleSlideChange = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / screenWidth);
    setCurrentIndex(index);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === banners.length - 1 ? 0 : prevIndex + 1
      );
    }, 3000);
  };

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const studentData = await AsyncStorage.getItem('userData');
        const parsedStudent = JSON.parse(studentData);
        const response = await axios.get(`${base_url}/api/admin/student/${parsedStudent._id}`);
        if (response.data.success) {
          setStudent(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching student:', err.message);
      } 
    };
    fetchStudentData();
  }, []);

  return (
    <SafeAreaView className="bg-white">
      <CustomHeader/>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Banner Slider */}
        <View className="mx-4 mt-4 relative">
          {loadingBanners ? (
            <View className="w-full h-[150px] bg-gray-100 rounded-lg flex items-center justify-center">
              <ActivityIndicator size="large" color="#3b82f6" />
            </View>
          ) : bannerError ? (
            <View className="w-full h-[150px] bg-gray-100 rounded-lg flex items-center justify-center">
              <Text className="text-gray-500">{bannerError}</Text>
            </View>
          ) : banners.length > 0 ? (
            <>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleSlideChange}
                scrollEventThrottle={16}
                contentOffset={{ x: currentIndex * screenWidth, y: 0 }}
                className="w-full rounded-lg overflow-hidden"
              >
                {banners.map((banner, index) => (
                  <View key={banner._id} className="border-[2px] rounded-[10px] overflow-hidden border-gray-200" style={{ width: screenWidth }}>
                    <Image
                      source={{ uri: `${base_url}/images/${banner.imageUrl}` }}
                      className="w-full h-[150px]"
                      resizeMode="cover"
                    />
                  </View>
                ))}
              </ScrollView>

              {/* Indicators */}
              {banners.length > 1 && (
                <View className="absolute bottom-2 left-0 right-0 flex-row justify-center items-center space-x-2">
                  {banners.map((_, index) => (
                    <View
                      key={index}
                      className={`h-2 rounded-full ${currentIndex === index ? 'bg-white w-4' : 'bg-white/50 w-2'}`}
                    />
                  ))}
                </View>
              )}

              {/* Navigation Arrows */}
              {banners.length > 1 && (
                <>
                  <TouchableOpacity
                    className="absolute left-2 top-1/2 -translate-y-6 bg-black/30 rounded-full w-8 h-8 items-center justify-center"
                    onPress={() => {
                      setCurrentIndex(prev => (prev === 0 ? banners.length - 1 : prev - 1));
                      clearInterval(timerRef.current);
                      timerRef.current = setInterval(() => {
                        setCurrentIndex(prevIndex => (prevIndex === banners.length - 1 ? 0 : prevIndex + 1));
                      }, 3000);
                    }}
                  >
                    <Text className="text-white text-lg font-bold">‹</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className="absolute right-2 top-1/2 -translate-y-6 bg-black/30 rounded-full w-8 h-8 items-center justify-center"
                    onPress={() => {
                      setCurrentIndex(prev => (prev === banners.length - 1 ? 0 : prev + 1));
                      clearInterval(timerRef.current);
                      timerRef.current = setInterval(() => {
                        setCurrentIndex(prevIndex => (prevIndex === banners.length - 1 ? 0 : prevIndex + 1));
                      }, 3000);
                    }}
                  >
                    <Text className="text-white text-lg font-bold">›</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          ) : (
            <View className="w-full h-[150px] bg-gray-100 rounded-lg flex items-center justify-center">
              <Text className="text-gray-500">No banners available</Text>
            </View>
          )}
        </View>

        {/* Menu Items Grid */}
        <View className="px-4 mt-6 flex-row flex-wrap justify-between">
          {menuItems.map((item, index) => (
            <Pressable
              key={index}
              onPress={item.onPress}
              className="w-[30%] mb-4 h-[90px] rounded-xl overflow-hidden"
            >
              <LinearGradient
                colors={[
                  ['#FF416C', '#FF4B2B'], // Red gradient
                  ['#4776E6', '#8E54E9'], // Purple-blue gradient
                  ['#1D976C', '#93F9B9'], // Green gradient
                  ['#FF8008', '#FFC837'], // Orange-yellow gradient
                  ['#4B6CB7', '#182848'], // Deep blue gradient
                  ['#ED213A', '#93291E'], // Dark red gradient
                ][index]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="flex-1 p-3 items-center justify-center"
              >
                <View className="bg-white/20 p-3 rounded-full mb-2">
                  <Ionicons name={item.icon} size={24} color="white" />
                </View>
                <Text className="text-white text-center text-sm font-medium">
                  {item.label}
                </Text>
              </LinearGradient>
            </Pressable>
          ))}
        </View>

        <TeachersList/>

        {/* Study Assistant Card */}
        <View className="mx-4 mt-6 rounded-xl overflow-hidden">
          <LinearGradient
            colors={['#20bf6b', '#0fb9b1']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            className="p-4 flex-row items-start"
          >
            <View className="flex-1 pr-2">
              <Text className="text-white text-sm font-bold mb-1">
                তোমার স্টাডি অ্যাসিস্টেন্ট তৈরি করো
              </Text>
              <Text className="text-white text-sm leading-5">
                উপস্থিতি, পরীক্ষার রুটিন ও হোমওয়ার্ক — সবকিছু এক জায়গায় রাখো আরও সহজে।
                নিজের প্ল্যান তৈরি করো আর পড়াশোনায় থেকো নিয়মিত!
              </Text>
            </View>
            <Image
              source={require('../../assets/education.png')}
              className="w-[80px] h-[60px] mt-1"
              resizeMode="contain"
            />
          </LinearGradient>
        </View>

        {/* Attendance Flame Chart */}
        <View className="mt-6 mx-4 bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-black font-semibold text-base">উপস্থিতি গত সাত দিনের</Text>
          </View>

          <View className="flex-row justify-between my-3">
            {Array.from({ length: 7 }).map((_, i) => {
              const today = new Date();
              const date = new Date(today);
              date.setDate(today.getDate() - (6 - i));

              const dateStr = date.toISOString().split('T')[0];
              const dayName = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'][date.getDay()];
              
              const attendanceEntry = student?.attendance?.find(entry => {
                let entryDate;
                if (entry?.date) {
                  entryDate = new Date(entry.date);
                } else if (entry?.date) {
                  entryDate = new Date(entry.date);
                } else {
                  return false;
                }
                const entryDateStr = entryDate.toISOString().split('T')[0];
                return entryDateStr === dateStr;
              });

              let color = '#D1D5DB';
              if (attendanceEntry?.status === 'present') color = '#10B981';
              else if (attendanceEntry?.status === 'late') color = '#F97316';

              return (
                <View key={i} className="items-center">
                  <Ionicons name="flame" size={24} color={color} />
                  <Text className="text-xs mt-1 text-gray-600">{dayName}</Text>
                </View>
              );
            })}
          </View>

          <View className="flex-row justify-around items-center mt-2">
            <View className="flex-row items-center space-x-1">
              <Ionicons name="flame" size={14} color="#10B981" />
              <Text className="text-xs text-gray-600">উপস্থিত</Text>
            </View>
            <View className="flex-row items-center space-x-1">
              <Ionicons name="flame" size={14} color="#F97316" />
              <Text className="text-xs text-gray-600">দেরিতে</Text>
            </View>
            <View className="flex-row items-center space-x-1">
              <Ionicons name="flame" size={14} color="#D1D5DB" />
              <Text className="text-xs text-gray-600">অনুপস্থিত</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Home;
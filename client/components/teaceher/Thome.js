import React, { useEffect, useState , useRef} from 'react';
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  ScrollView,
  Picker,
  Pressable,
  useWindowDimensions,
  Animated,
  Dimensions,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';

const base_url = 'https://genius-backend.arbeittechnology.com';

const InfoRow = ({ label, value, locked = true }) => (
  <View className="mb-4 w-[48%]">
    <Text className="text-gray-500 text-xs mb-1">{label}</Text>
    <View className="flex-row items-center justify-between bg-gray-100 px-3 py-2 rounded-md">
      <Text className="text-sm text-black">{value}</Text>
      {locked && <Ionicons name="lock-closed-outline" size={16} color="#555" />}
    </View>
  </View>
);
import Svg, { Circle } from 'react-native-svg';
import CustomHeader from '../CustomHeader';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Teacherheader from './Teacherheader';


const Thome = () => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('September 2021');
  const {width,height}=useWindowDimensions();
  const navigation=useNavigation();
  useEffect(()=>{
        const nn=async()=>{
          console.log('dfsdfsdf')
          const storedData =await  AsyncStorage.getItem('teacherData');
          console.log(storedData)
        }
        nn()
  },[])
  useEffect(() => {
  const loadUserData = async () => {
    try {
      const studentData = await AsyncStorage.getItem('userData');
      const teacherData = await AsyncStorage.getItem('teacherData');

      if (studentData) {
        const parsedStudent = JSON.parse(studentData);
        console.log('Student Logged In:', parsedStudent);
        setStudent(parsedStudent);
      } else if (teacherData) {
        const parsedTeacher = JSON.parse(teacherData);
        console.log('Teacher Logged In:', parsedTeacher);
        // You can create a separate state if needed like setTeacher(parsedTeacher)
      } else {
        console.log('No user data found');
      }

    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  loadUserData();
}, []);
  // useEffect(() => {
  //   const fetchStudentData = async () => {
  //     try {
  //       const storedData = await AsyncStorage.getItem('userData');
  //       const studentData = await AsyncStorage.getItem('userData');
  //        const parsedStudent = JSON.parse(studentData);
  //       const response = await axios.get(`${base_url}/api/admin/student/${parsedStudent._id}`);
  //       console.log(parsedStudent._id)
  //       if (response.data.success) {
  //         setStudent(response.data.data);
  //         console.log(response.data.data.attendance)
  //       }
  //     } catch (err) {
  //       console.error('Error fetching student:', err.message);
  //     } 
  //   };
  //   fetchStudentData();
  // }, []);


  // if (loading) {
  //   return (
  //     <View className="flex-1 justify-center items-center">
  //       <ActivityIndicator size="large" color="#3D5CFF" />
  //     </View>
  //   );
  // }

  // if (!student) {
  //   return (
  //     <View className="flex-1 justify-center text-[15px] lg:text-[18px] items-center">
  //       <Text>No student data found</Text>
  //     </View>
  //   );
  // }

  const birthDate = new Date(student?.birthdate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const admissionDate = new Date(student?.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const getAttendanceStatus = (day) => {
    if (day % 2 === 0) return 'present';
    if (day % 5 === 0) return 'holiday';
    return 'absent';
  };

  const weeks = [
    ['', '', '', 1, 2, 3, 4],
    [5, 6, 7, 8, 9, 10, 11],
    [12, 13, 14, 15, 16, 17, 18],
    [19, 20, 21, 22, 23, 24, 25],
    [26, 27, 28, 29, 30, '', ''],
  ];
const menuItems = [
  { icon: 'people-outline', label: 'উপস্থিতি', bg: 'bg-teal-100', color: '#14B8A6', onPress: () => navigation.navigate('Newattendence') },
  { icon: 'document-text-outline', label: 'নীতিমালা', bg: 'bg-indigo-100', color: '#6366F1', onPress: () => navigation.navigate('Policy') },
  { icon: 'bug-outline', label: 'সমস্যা রিপোর্ট', bg: 'bg-rose-100', color: '#F43F5E', onPress: () => navigation.navigate('Report') },
  { icon: 'person-outline', label: 'প্রোফাইল', bg: 'bg-blue-100', color: '#3B82F6', onPress: () => navigation.navigate('Tprofile') },
  { icon: 'call-outline', label: 'যোগাযোগ', bg: 'bg-purple-100', color: '#A855F7', onPress: () => navigation.navigate('Tcontact') },
  { icon: 'school-outline', label: 'পরীক্ষা', bg: 'bg-yellow-100', color: '#EAB308', onPress: () => navigation.navigate('Texam') },
  { icon: 'book-outline', label: 'পাঠ', bg: 'bg-green-100', color: '#22C55E', onPress: () => navigation.navigate('Tlesson') },
  // { icon: 'list-outline', label: 'আমার লেসন', bg: 'bg-cyan-100', color: '#06B6D4', onPress: () => navigation.navigate('MyLesson') },
  // { icon: 'clipboard-outline', label: 'আমার পরীক্ষা', bg: 'bg-amber-100', color: '#F59E0B', onPress: () => navigation.navigate('Myexam') },
];
// ---------------slider--------------------
  const images = [
require("../../assets/banner1.jpg"),
  require("../../assets/madrasha1.jpg"),
  require("../../assets/madrasha3.jpg"),
  require("../../assets/madrasha4.jpg"),
  require("../../assets/madrasha5.jpg"),
];


  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const screenWidth = Dimensions.get('window').width;
  const timerRef = useRef(null);

  // Auto slide every 3 seconds
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 3000);

    return () => clearInterval(timerRef.current);
  }, [images.length]);

  // Handle manual slide
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const handleSlideChange = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / screenWidth);
    setCurrentIndex(index);
    // Reset timer on manual slide
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 3000);
  };
  return (
   <SafeAreaView className=" bg-white" style={{width:width,height:height}}>
    <Teacherheader/>
    <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
      {/* Header */}
{/* Banner */}

<View className="mx-4 mt-4 relative">
  <Animated.ScrollView
    horizontal
    pagingEnabled
    showsHorizontalScrollIndicator={false}
    onScroll={handleScroll}
    onMomentumScrollEnd={handleSlideChange}
    scrollEventThrottle={16}
    contentOffset={{ x: currentIndex * screenWidth, y: 0 }}
    className="w-full bg-red-400 rounded-lg overflow-hidden"
  >
    {images.map((image, index) => (
      <View key={index} style={{ width: screenWidth }}>
        <Image
          source={image}
          className="w-full h-[150px]"
          resizeMode="cover"
        />
      </View>
    ))}
  </Animated.ScrollView>

  {/* Indicators */}
  <View className="absolute bottom-2 left-0 right-0 flex-row justify-center items-center space-x-2 ">
    {images.map((_, index) => (
      <View
        key={index}
        className={`h-2 rounded-full ${currentIndex === index ? 'bg-white w-4' : 'bg-white/50 w-2'}`}
      />
    ))}
  </View>

  {/* Navigation Arrows */}
  <TouchableOpacity
    className="absolute left-2 top-1/2 -translate-y-6 bg-black/30 rounded-full w-8 h-8 items-center justify-center"
    onPress={() => {
      setCurrentIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setCurrentIndex(prevIndex => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
      }, 3000);
    }}
  >
    <Text className="text-white text-lg font-bold">‹</Text>
  </TouchableOpacity>

  <TouchableOpacity
    className="absolute right-2 top-1/2 -translate-y-6 bg-black/30 rounded-full w-8 h-8 items-center justify-center"
    onPress={() => {
      setCurrentIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setCurrentIndex(prevIndex => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
      }, 3000);
    }}
  >
    <Text className="text-white text-lg font-bold">›</Text>
  </TouchableOpacity>
</View>

{/* Option Grid */}
<View className="px-4 mt-6 flex-row flex-wrap justify-between">
  {menuItems.map((item, index) => (
    <Pressable
      key={index}
      onPress={item.onPress}
      className="w-[30%] bg-white p-3 rounded-[8px] items-center justify-center m-1 border-[1px] border-gray-200 shadow-sm"
    >
      <View className={`${item.bg} p-2 rounded-full mb-2`}>
        <Ionicons name={item.icon} size={24} color={item.color} />
      </View>
      <Text className="text-center text-sm font-medium">{item.label}</Text>
    </Pressable>
  ))}
</View>


    </ScrollView>
    </SafeAreaView>
  );
};

export default Thome;

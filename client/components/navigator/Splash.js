import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Animated,
  Text,
  useWindowDimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

const Splash = () => {
  const { width, height } = useWindowDimensions();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const textFadeAnim = useRef(new Animated.Value(0)).current;
  const footerFadeAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const navigation = useNavigation();

  // useEffect(() => {
  // const checkAuth = async () => {
  //     try {
  //       const token = await AsyncStorage.getItem('userToken');
  //       const teacherData = await AsyncStorage.getItem('teacherData');

  //       if (token) {
  //         navigation.replace('MainDrawer'); // Skip login if token exists
  //       } else if(teacherData) {
  //                   navigation.replace('Teachertab'); // Skip login if token exists
  //       }else{
  //                   navigation.replace('Login'); // Skip login if token exists

  //       }
  //     } catch (error) {
  //       console.error('Auth check failed:', error);
  //       navigation.replace('Login'); // Fallback to login on error
  //     } finally {
  //       setIsCheckingAuth(false);
  //     }
  //   };

  //   Animated.parallel([
  //     Animated.sequence([
  //       Animated.parallel([
  //         Animated.timing(fadeAnim, {
  //           toValue: 1,
  //           duration: 800,
  //           useNativeDriver: true,
  //         }),
  //         Animated.spring(scaleAnim, {
  //           toValue: 1,
  //           friction: 4,
  //           useNativeDriver: true,
  //         }),
  //         Animated.sequence([
  //           Animated.timing(bounceAnim, {
  //             toValue: -10,
  //             duration: 400,
  //             useNativeDriver: true,
  //           }),
  //           Animated.timing(bounceAnim, {
  //             toValue: 0,
  //             duration: 400,
  //             useNativeDriver: true,
  //           }),
  //         ]),
  //       ]),
  //       Animated.timing(textFadeAnim, {
  //         toValue: 1,
  //         duration: 600,
  //         delay: 100,
  //         useNativeDriver: true,
  //       }),
  //       Animated.timing(footerFadeAnim, {
  //         toValue: 1,
  //         duration: 600,
  //         delay: 200,
  //         useNativeDriver: true,
  //       }),
  //     ]),
  //   ]).start();
  //   // Check auth after 3s (minimum splash duration)
  //   const timer = setTimeout(checkAuth, 4000);
  //   return () => clearTimeout(timer);
  // }, []);

  return (
<SafeAreaView className="flex-1 items-center justify-center">
  <LinearGradient
    colors={['#20bf6b', '#01a3a4']} // You can adjust the gradient colors
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    className="absolute top-0 bottom-0 left-0 right-0"
  />
  
  <Animated.View
    className="items-center px-6"
    style={{
      opacity: fadeAnim,
      transform: [{ scale: scaleAnim }, { translateY: bounceAnim }],
    }}
  >
    <Image
      source={require('../../assets/logo2.png')}
      resizeMode="contain"
      style={{ width: width * 0.7, height: height * 0.45 }}
    />
  </Animated.View>

  <Animated.View style={{ opacity: textFadeAnim }} className="mt-8 px-6">
    <Text className="text-white text-lg font-bold text-center">
      জ্ঞান নিজে কোনো খারাপ জিনিস নয়।
    </Text>
    <Text className="text-white text-sm text-center mt-2">
      এটি একটি আধুনিক অ্যাপ যা শিক্ষার্থীদের জন্য তৈরি।
    </Text>
  </Animated.View>

  {/* Footer: version + developer */}
  <Animated.View
    style={{ opacity: footerFadeAnim }}
    className="absolute bottom-[100px] items-center"
  >
    <Text className="text-white text-xs mb-1">Version 1.0.A</Text>
    <Text className="text-white text-xs">Developed by Arbeit Technology</Text>
  </Animated.View>
</SafeAreaView>
  );
};

export default Splash;

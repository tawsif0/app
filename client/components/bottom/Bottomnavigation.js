import React, { useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  SafeAreaView,
  Animated,
  Platform,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import Home from '../../components/home/Home';
import Profile from '../profile/Profile';
import Routine from '../../screens/Routine';
import Lesson from '../../screens/Lesson';
import Tlesson from '../teaceher/Tlesson';
import Texam from '../teaceher/Texam';
import Tprofile from '../teaceher/Tprofile';
import Exam from "../../screens/Exam"

const BottomTab = createBottomTabNavigator();

// Bangla tab labels and unique icons
const TABS = [
  { name: 'Home', label: 'হোম', icon: 'home-outline', component: Home },
  { name: 'Routine', label: 'রুটিন', icon: 'calendar-outline', component: Routine },
  { name: 'Lesson', label: 'লেসন', icon: 'book-outline', component: Lesson },
  { name: 'Exam', label: 'পরীক্ষা', icon: 'create-outline', component: Exam },
  { name: 'Profile', label: 'প্রোফাইল', icon: 'person-outline', component: Profile },
];

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();

  const animations = useRef(
    state.routes.map((_, index) => new Animated.Value(state.index === index ? 1.2 : 1))
  ).current;

  useEffect(() => {
    animations.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: state.index === i ? 1.2 : 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  }, [state.index]);

  return (
    <SafeAreaView className="bg-white border-t-[1px] border-gray-200 ">
      <View
        className="flex-row justify-between items-center bg-white py-3 rounded-t-3xl shadow-md"
        style={{
          paddingBottom: insets.bottom + 6, // ensures it's above system bar
          elevation: 8,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 6,
        }}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const { icon, label } = TABS.find(tab => tab.name === route.name) || {};
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
          <TouchableOpacity
  key={route.key}
  onPress={onPress}
  activeOpacity={0.8}
  className="flex-1 items-center"
>
  <View className="relative items-center">
    {isFocused && (
      <View className="absolute -top-3 w-10 h-[3px] rounded-full bg-[#4b7bec]" />
    )}
    <Animated.View style={{ transform: [{ scale: animations[index] }] }}>
      <Icon
        name={icon || 'ellipse-outline'}
        size={26}
        color={isFocused ? '#4b7bec' : '#94a3b8'} // purple for active
      />
    </Animated.View>
    <Text
      style={{
        marginTop: 4,
        fontSize: 12,
        color: isFocused ? '#4b7bec' : '#94a3b8',
        fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto',
      }}
    >
      {label}
    </Text>
  </View>
</TouchableOpacity>

          );
        })}
      </View>
    </SafeAreaView>
  );
};

const Bottomnavigation = () => {
  return (
    <BottomTab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      {TABS.map(tab => (
        <BottomTab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
        />
      ))}
    </BottomTab.Navigator>
  );
};

export default Bottomnavigation;

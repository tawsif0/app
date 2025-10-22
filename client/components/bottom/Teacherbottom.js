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

// Screens
import Tlesson from '../teaceher/Tlesson';
import Texam from '../teaceher/Texam';
import Tprofile from '../teaceher/Tprofile';
import Thome from "../teaceher/Thome"
// Dummy page for testing
const MyPage = () => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Hello Shihab</Text>
    </View>
  );
};

// Tab configuration
const TABS = [
  { name: 'Thome', label: 'হোম', icon: 'home-outline', component: MyPage },
  { name: 'Tlesson', label: 'লেসন', icon: 'book-outline', component: Tlesson },
  { name: 'Texam', label: 'পরীক্ষা', icon: 'create-outline', component: Texam },
  { name: 'Tprofile', label: 'প্রোফাইল', icon: 'person-outline', component: Tprofile },
];

const BottomTab = createBottomTabNavigator();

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
    <SafeAreaView style={{ backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#e5e7eb' }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'white',
          paddingVertical: 12,
          paddingBottom: insets.bottom + 6,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          elevation: 8,
          shadowColor: '#000',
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
              activeOpacity={0.7}
              style={{ flex: 1, alignItems: 'center' }}
            >
              <Animated.View style={{ transform: [{ scale: animations[index] }] }}>
                <Icon
                  name={icon || 'ellipse-outline'}
                  size={26}
                  color={isFocused ? '#2563eb' : '#94a3b8'}
                />
              </Animated.View>
              <Text
                style={{
                  marginTop: 4,
                  fontSize: 12,
                  color: isFocused ? '#2563eb' : '#94a3b8',
                  fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'Roboto',
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

const Teacherbottom = () => {
  return (
   <View>
    <Thome/>
   </View>
  );
};

export default Teacherbottom;

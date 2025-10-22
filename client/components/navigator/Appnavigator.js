import { View, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Splash from './Splash';
import Login from '../../screens/Login';
import Parentdrawer from '../drawer/Parentdrawer';
import Bottomtab from '../bottom/Bottomtab';
import Tattendence from '../teaceher/Tattendence';
import Teacehrtab from '../bottom/Teacehrtab';
import Policy from '../policy/Policy';
import Report from '../report/Report';
import Tprofile from '../teaceher/Tprofile';
import Thome from '../teaceher/Thome';
import Tcontact from '../teaceher/Tcontact';
import Texam from '../teaceher/Texam';
import Tlesson from '../teaceher/Tlesson';
import TEditprofile from '../teaceher/TEditprofile';
import Tchangepassword from '../teaceher/Tchangepassword';
import Myexam from '../teaceher/Myexam';
import Teacheraddeddiary from '../teaceher/Teacheraddeddiary';
import Notice from '../notice/Notice';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const [userRole, setUserRole] = useState(null); // 'parent' or 'teacher'
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const userToken = await AsyncStorage.getItem('userToken');
        const teacherToken = await AsyncStorage.getItem('teacherToken');

        if (userToken) {
          setUserRole('parent');
        } else if (teacherToken) {
          setUserRole('teacher');
        } else {
          setUserRole(null);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setUserRole(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

//  useEffect(() => {
//     const clearData = async () => {
//       try {
//         await AsyncStorage.clear();
//         console.log('AsyncStorage cleared on mount.');
//       } catch (error) {
//         console.error('Failed to clear AsyncStorage:', error);
//       }
//     };

//     clearData();
//   }, []);
  return (
    <NavigationContainer>
      <Stack.Navigator  initialRouteName="Splash"  screenOptions={{ headerShown: false }} >
   
          <Stack.Screen name="Teachertab" component={Teacehrtab} />
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="MainDrawer" component={Parentdrawer} />

        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Newattendence" component={Tattendence} />
        <Stack.Screen name="Thome" component={Thome} />
        <Stack.Screen name="Policy" component={Policy} />
        <Stack.Screen name="Notice" component={Notice} />
        <Stack.Screen name="Report" component={Report} />
        <Stack.Screen name="Tprofile" component={Tprofile} />
        <Stack.Screen name="Tcontact" component={Tcontact} />
        <Stack.Screen name="Texam" component={Texam} />
        <Stack.Screen name="Tlesson" component={Tlesson} />
        <Stack.Screen name="Teditprofile" component={TEditprofile} />
        <Stack.Screen name="Tchangepassword" component={Tchangepassword} />
        <Stack.Screen name="Myexam" component={Myexam} />
        <Stack.Screen name="Mydiary" component={Teacheraddeddiary} />

      </Stack.Navigator>
    </NavigationContainer>
  );
}

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import moment from 'moment';
import { ScrollView } from 'react-native-gesture-handler';

const base_url = 'https://genius-backend.arbeittechnology.com';


export default async function Attendance() {
  const navigation = useNavigation();
           const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView>
        {/* Header */}
      <View className="flex-row items-center px-4 py-4 mb-3 bg-white border-b border-gray-300 shadow-sm">
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold text-gray-900 ml-5">উপস্থিতি</Text>
      </View>

 
      </ScrollView>
    </SafeAreaView>
  );
}
 
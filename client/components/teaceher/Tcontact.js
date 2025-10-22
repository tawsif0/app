import React from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Tcontact() {
  const navigation = useNavigation();

  // Example teacher data
  const teacherData = [
    {
      id: '1',
      name: 'মোহাম্মদ রাকিব হাসান',
      role: 'গণিত শিক্ষক',
      phone: '01712-123456',
    },
    {
      id: '2',
      name: 'সাবিনা ইয়াসমিন',
      role: 'ইংরেজি শিক্ষক',
      phone: '01815-654321',
    },
    {
      id: '3',
      name: 'জয়নুল আবেদিন',
      role: 'বিজ্ঞান শিক্ষক',
      phone: '01990-334455',
    },
    {
      id: '4',
      name: 'শাহানা আক্তার',
      role: 'বাংলা শিক্ষক',
      phone: '01618-778899',
    },
  ];

  const renderItem = ({ item }) => (
    <View className="bg-white px-4 py-3 mb-3 rounded-md border border-gray-200 shadow-sm">
      <Text className="text-lg font-semibold text-gray-800">{item.name}</Text>
      <Text className="text-gray-600">{item.role}</Text>
      <Text className="text-blue-600 font-medium mt-1">যোগাযোগ: {item.phone}</Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center px-4 py-4 bg-white border-b border-gray-200 shadow-sm">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900 ml-4">যোগাযোগ</Text>
      </View>

      {/* Teachers List */}
      <FlatList
        data={teacherData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
      />
    </SafeAreaView>
  );
}

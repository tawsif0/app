import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import axios from 'axios';
const base_url = 'https://genius-backend.arbeittechnology.com';

export default function TeachersList() {
  const [teachers, setTeachers] = useState([]);

  useEffect(() => {
    axios.get(`${base_url}/api/admin/all-teachers`)
      .then(res => {
        if (res.data.success) {
          setTeachers(res.data.data);
        }
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <View className="p-4">
      <Text className="text-lg font-semibold text-black mb-4">সব শিক্ষক</Text>

  

      {/* Horizontal Scroll */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {teachers.map((teacher) => (
          <View key={teacher._id} className="bg-white w-[160px] mr-4 border-[1px] border-gray-200 px-2 py-4 rounded-[10px] ">
            <Image
              source={{ uri: `${base_url}/images/${teacher.profilePic}` }}
              className="w-24 h-24 rounded-full self-center mb-3"
              resizeMode="cover"
            />
            <Text className="text-center font-semibold text-black text-base">
              {teacher.name}
            </Text>
            <Text className="text-center text-sm text-gray-600 mt-[1px]">
              {teacher.education}
            </Text>
            <Text className="text-center text-gray-800 font-medium mt-1">{teacher.mobile}</Text>
      
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

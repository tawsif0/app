import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Report() {
  const navigation = useNavigation();

  const [problemDescription, setProblemDescription] = useState('');
  const [selectedIssue, setSelectedIssue] = useState('');
  const [improvementSuggestions, setImprovementSuggestions] = useState([]);

  const issues = [
    'অ্যাপ খুলছে না',
    'রুটিন দেখা যাচ্ছে না',
    'পরীক্ষার ফল আসছে না',
    'উপস্থিতি দেখা যাচ্ছে না',
    'অন্যান্য',
  ];

  const suggestions = [
    'আরও বিষয় যুক্ত করুন',
    'নোটিফিকেশন সুবিধা দিন',
    'শিক্ষক/শিক্ষিকা সঙ্গে চ্যাট যুক্ত করুন',
    'ক্লাস লাইভ স্ট্রিম যুক্ত করুন',
  ];

  const toggleSuggestion = (item) => {
    if (improvementSuggestions.includes(item)) {
      setImprovementSuggestions(improvementSuggestions.filter(s => s !== item));
    } else {
      setImprovementSuggestions([...improvementSuggestions, item]);
    }
  };

  const handleSubmit = () => {
    Alert.alert('জমা হয়েছে', 'আপনার প্রতিবেদন পাঠানো হয়েছে!');
    setProblemDescription('');
    setSelectedIssue('');
    setImprovementSuggestions([]);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-row items-center px-4 py-4 bg-white border-b border-gray-200 shadow-sm">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900 ml-4">সমস্যা রিপোর্ট</Text>
      </View>

      <ScrollView className="px-4 py-2" keyboardShouldPersistTaps="handled">
        <Text className="text-base font-medium text-gray-800 mb-1">আপনার সমস্যাটি লিখুন</Text>
        <TextInput
          className="border border-gray-300 bg-white rounded-md px-3 py-2 mb-4"
          placeholder="আপনার উত্তর"
          value={problemDescription}
          onChangeText={setProblemDescription}
          multiline
        />

        <Text className="text-base font-medium text-gray-800 mb-2">আপনার স্কুল অ্যাপে কোন সমস্যা হচ্ছে?</Text>
        {issues.map((item, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setSelectedIssue(item)}
            className="flex-row items-center mb-2"
          >
            <View
              className={`w-5 h-5 rounded-full border mr-3 ${
                selectedIssue === item ? 'bg-blue-500 border-blue-500' : 'border-gray-400'
              }`}
            />
            <Text className="text-gray-700">{item}</Text>
          </TouchableOpacity>
        ))}

        <Text className="text-base font-medium text-gray-800 mt-4 mb-2">স্কুল অ্যাপটি আরও ভালো করতে আমরা কী কী করতে পারি?</Text>
        {suggestions.map((item, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => toggleSuggestion(item)}
            className="flex-row items-center mb-2"
          >
            <View
              className={`w-5 h-5 border rounded mr-3 ${
                improvementSuggestions.includes(item) ? 'bg-blue-500 border-blue-500' : 'border-gray-400'
              }`}
            />
            <Text className="text-gray-700">{item}</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          onPress={handleSubmit}
          className="bg-blue-600 mt-6 py-3 rounded-md items-center"
        >
          <Text className="text-white text-base font-semibold">জমা দিন</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

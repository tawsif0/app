import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Policy() {
  const navigation = useNavigation();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center px-4 py-4 mb-[10px] bg-white border-b border-gray-200 shadow-sm">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900 ml-4">নীতিমালা</Text>
      </View>

      {/* Policy Content */}
      <ScrollView className="px-4 py-2">
        <Text className="text-lg font-bold text-gray-800 mb-4">স্কুল অ্যাপ ব্যবহারের নীতিমালা</Text>

        <Text className="text-base text-gray-700 mb-4">
          ১. শিক্ষার্থীদের অ্যাকাউন্ট শুধুমাত্র তাদের ব্যক্তিগত ব্যবহারের জন্য বরাদ্দ। অন্য কারও সঙ্গে শেয়ার করা যাবে না।
        </Text>

        <Text className="text-base text-gray-700 mb-4">
          ২. ক্লাস রুটিন, হোমওয়ার্ক ও পরীক্ষার ফল নিয়মিতভাবে অ্যাপে চেক করতে হবে।
        </Text>

        <Text className="text-base text-gray-700 mb-4">
          ৩. অ্যাপে দেওয়া সকল তথ্য (যেমন: ফলাফল, উপস্থিতি, শিক্ষক মন্তব্য) গোপনীয় এবং অন্য কারও সঙ্গে শেয়ার করা নিষিদ্ধ।
        </Text>


        <Text className="text-base text-gray-700 mb-4">
          ৬. অ্যাপে দেওয়া নির্দেশিকা ও সময়সীমা (Deadline) অবশ্যই মানতে হবে।
        </Text>

        <Text className="text-base text-gray-700 mb-8">
          ৭. অ্যাপের মাধ্যমে পাঠানো যাবতীয় বার্তা বা নোটিশ শিক্ষার্থীদের গুরুত্ব সহকারে গ্রহণ করতে হবে।
        </Text>

        <Text className="text-sm text-gray-500 italic mb-4">
          যদি আপনি নীতিমালার কোনো বিষয় বুঝতে অসুবিধা বোধ করেন, তবে আপনার শ্রেণি শিক্ষক বা স্কুল কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন।
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

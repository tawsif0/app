import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { View, Image, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const Teacherheader = () => {
  const navigation=useNavigation();
  return (
<View className="flex-row justify-between items-center px-4 py-3 mx-4 mt-3">
  {/* Profile Image */}
  <TouchableOpacity onPress={()=>{navigation.navigate('Thome')}}>
<Image
  source={require('../../assets/logo.png')}
  className="w-10 h-10 rounded-full"
/>
  </TouchableOpacity>

  {/* Right Icons */}
 <View className="flex-row space-x-4 items-center cursor-pointer">
 
  
  {/* Profile Icon */}
  <TouchableOpacity className="relative bg-gray-50 p-2 rounded-[5px]" onPress={() => {navigation.navigate('Tprofile')}}>
    <Icon name="person-outline" size={24} color="#000" />
  </TouchableOpacity>
</View>
</View>

  );
};

export default Teacherheader;

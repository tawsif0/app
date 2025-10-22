import { View, Text } from 'react-native'
import React, { useEffect } from 'react'
import Home from '../components/home/Home'
import CustomHeader from '../components/CustomHeader'
import { SafeAreaView } from 'react-native-safe-area-context'
import { CommonActions } from '@react-navigation/native';
import Thome from '../components/teaceher/Thome'
import AsyncStorage from '@react-native-async-storage/async-storage'

const Teaccherhome =async () => {
    
  return (
    <SafeAreaView className="bg-white">
        <CustomHeader/>
      <Thome/>
    </SafeAreaView>
  )
}

export default Teaccherhome
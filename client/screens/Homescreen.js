import { View, Text, ActivityIndicator } from 'react-native'
import React, { useEffect, useState } from 'react'
import Home from '../components/home/Home'
import CustomHeader from '../components/CustomHeader'
import { SafeAreaView } from 'react-native-safe-area-context'
import { CommonActions } from '@react-navigation/native';

const Homescreen = ({ navigation }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [reloadKey]);

  const handleReload = () => {
    setIsLoading(true);
    setReloadKey(prevKey => prevKey + 1); // This will trigger useEffect again
  };

  return (
    <SafeAreaView className="bg-white flex-1">
      <CustomHeader 
        onReload={handleReload} // Pass reload function to header if needed
      />
      
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0000ff" />
        </View>
      ) : (
        <Home 
          key={reloadKey} // This will force Home to remount when reloadKey changes
        />
      )}
    </SafeAreaView>
  )
}

export default Homescreen;
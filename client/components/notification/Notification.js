import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, CheckBox } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const base_url = 'https://genius-backend.arbeittechnology.com';

const NotificationItem = ({ item, isSelected, onToggleSelect }) => {
  const isUnread = item.isRead === false;

  return (
    <TouchableOpacity
    key={item._id}
      onPress={onToggleSelect}
      className={`flex-row px-4 py-4 items-start space-x-3 rounded-[5px] border-[1px] my-1 mx-3 gap-2 ${
        isUnread ? 'bg-yellow-50 border-yellow-300' : 'bg-white border-gray-200'
      }`}
    >
      <View className="w-10 h-10 bg-yellow-100 rounded-full items-center justify-center mt-1">
        <Ionicons 
          name={item.type === 'info' ? 'information-circle-outline' : 'notifications-outline'} 
          size={22} 
          color="#f59e0b" 
        />
      </View>
      <View className="flex-1 ml-[10px]">
        <Text className={`text-sm font-semibold ${isUnread ? 'text-yellow-700' : 'text-gray-800'}`}>
          {item.title}
        </Text>
        <Text className="text-sm text-gray-800 leading-5 mt-1">{item.message}</Text>
        <Text className="text-xs text-gray-400 mt-1">
          {new Date(item.createdAt).toLocaleString()}
        </Text>
      </View>
    </TouchableOpacity>
  );
};


export default function NotificationScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedNotifications, setSelectedNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        const response = await axios.get(`${base_url}/api/admin/student/${parsedData._id}`);
        if (response.data.success && response.data.data.notifications) {
          setNotifications(response.data.data.notifications);
        } else {
          setError('No notifications found');
        }
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
        setError('Failed to fetch notifications');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const toggleSelectNotification = (id) => {
    setSelectedNotifications(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id) 
        : [...prev, id]
    );
  };

  const markAsRead = () => {
    // Here you would typically make an API call to update the notifications
    // For now, we'll just filter them out from the selected notifications
    setSelectedNotifications([]);
    // You could also update the notifications state to mark them as read
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0000ff" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center">
        <Text className="text-red-500">{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center px-4 py-4 mb-[10px] bg-white border-b border-gray-200 shadow-sm">
        <TouchableOpacity className="cursor-pointer" onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900 ml-4">নোটিফিকেশন</Text>
      </View>

      {/* Notification List */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item._id.$oid}
        renderItem={({ item }) => (
          <NotificationItem 
            item={item} 
            isSelected={selectedNotifications.includes(item._id.$oid)}
            onToggleSelect={() => toggleSelectNotification(item._id.$oid)}
          />
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center mt-10">
            <Text className="text-gray-500">No notifications found</Text>
          </View>
        }
      />

      {/* Mark as Read Button */}
      {selectedNotifications.length > 0 && (
        <TouchableOpacity 
          className="absolute bottom-5 right-5 bg-blue-500 px-4 py-3 rounded-full shadow-lg"
          onPress={markAsRead}
        >
          <Text className="text-white font-semibold">Mark as Read ({selectedNotifications.length})</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}
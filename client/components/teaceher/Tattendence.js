import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { CheckBox } from 'react-native-elements';
import Toast from 'react-native-toast-message';
import { format } from 'date-fns';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';

const base_url = 'https://genius-backend.arbeittechnology.com';

const Tattendence = ({ navigation }) => {
  const [attendance, setAttendance] = useState({});
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${base_url}/auth/all-classes`);
        setClasses(response.data.data);
      } catch (error) {
        console.error('Error fetching classes:', error);
        Toast.show({
          type: 'error',
          text1: 'Failed to load classes',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchClasses();
  }, []);

  const handleCheckboxChange = (id, type) => {
    setAttendance(prev => {
      const newAttendance = { ...prev };
      newAttendance[id] = {
        present: type === 'present',
        absent: type === 'absent',
        late: type === 'late'
      };
      return newAttendance;
    });
  };

  const handleSelectAll = (type) => {
    const updated = {};
    students.forEach(student => {
      updated[student._id] = {
        present: type === 'present',
        absent: type === 'absent',
        late: type === 'late'
      };
    });
    setAttendance(updated);
  };

  const handleClassChange = (value) => {
    setSelectedClass(value);
    setStudents([]);
    setAttendance({});
  };

  const handleShowStudents = async () => {
    if (!selectedClass) {
      Toast.show({
        type: 'error',
        text1: 'Please select a class first',
      });
      return;
    }

    try {
      setIsLoading(true);
      const response = await axios.get(`${base_url}/api/admin/search-students`, {
        params: { classId: selectedClass }
      });
      setStudents(response.data.data);
      const defaultAttendance = {};
      response.data.data.forEach(student => {
        defaultAttendance[student._id] = {
          present: true,
          absent: false,
          late: false
        };
      });
      setAttendance(defaultAttendance);
    } catch (error) {
      console.error('Error fetching students:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to fetch students for this class',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedClass) {
      Toast.show({
        type: 'error',
        text1: 'Please select a class first',
      });
      return;
    }

    if (Object.keys(attendance).length !== students.length) {
      Toast.show({
        type: 'error',
        text1: 'Please mark attendance for all students',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await axios.post(`${base_url}/api/admin/attendance`, {
        classId: selectedClass,
        date: selectedDate,
        attendance,
        createdBy:"Admin"
      });
      
      Toast.show({
        type: 'success',
        text1: 'Attendance submitted successfully!',
      });
    } catch (error) {
      console.log(error)
      console.error('Error submitting attendance:', error);
      Toast.show({
        type: 'error',
        text1: error.response?.data?.message || 'Failed to submit attendance',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <View className="flex-row items-center justify-between py-3 px-4 border-b border-gray-200">
      <View className="flex-1">
        <Text className="text-base font-medium text-gray-800">{item.name}</Text>
        <Text className="text-sm text-gray-500">ID: {item.id}</Text>
      </View>
      <View className="flex-row">
        <CheckBox
          checked={attendance[item._id]?.present || false}
          onPress={() => handleCheckboxChange(item._id, 'present')}
          checkedColor="#4CAF50"
          containerClassName="p-0 m-0 bg-transparent border-0"
        />
        <CheckBox
          checked={attendance[item._id]?.absent || false}
          onPress={() => handleCheckboxChange(item._id, 'absent')}
          checkedColor="#F44336"
          containerClassName="p-0 m-0 bg-transparent border-0"
        />
        <CheckBox
          checked={attendance[item._id]?.late || false}
          onPress={() => handleCheckboxChange(item._id, 'late')}
          checkedColor="#FFC107"
          containerClassName="p-0 m-0 bg-transparent border-0"
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text className="ml-4 text-xl font-semibold text-gray-800">উপস্থিতি</Text>
      </View>

      {/* Main Content */}
      <ScrollView className="flex-1 p-2" contentContainerStyle={{ paddingBottom: 20 }}>
        {/* Filters Section */}
        <View className="p-4 bg-white border-[1px] border-gray-200 rounded-lg shadow-sm mb-6">
          <Text className="text-lg font-semibold text-gray-800 mb-4">ক্লাস তথ্য</Text>
          
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-1">ক্লাস নির্বাচন করুন</Text>
            <View className="border border-gray-300 rounded-md">
              <Picker
                selectedValue={selectedClass}
                onValueChange={handleClassChange}
                className="text-gray-800"
                dropdownIconColor="#6B7280"
              >
                <Picker.Item label="ক্লাস নির্বাচন করুন" value="" />
                {classes.map(classItem => (
                  <Picker.Item 
                    key={classItem._id} 
                    label={`ক্লাস ${classItem.className}`} 
                    value={classItem.className} 
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Date picker section */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-1">তারিখ</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              className="w-full border border-gray-300 px-3 py-2 rounded-md"
            >
              <Text className="text-gray-800">{format(new Date(selectedDate), 'yyyy-MM-dd')}</Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={new Date(selectedDate)}
                mode="date"
                display="default"
                onChange={(event, date) => {
                  setShowDatePicker(false);
                  if (date) {
                    setSelectedDate(format(date, 'yyyy-MM-dd'));
                  }
                }}
              />
            )}
          </View>

          <TouchableOpacity
            className={`py-2 px-4 bg-blue-600 rounded-md items-center ${(!selectedClass || isLoading) ? 'opacity-50' : ''}`}
            onPress={handleShowStudents}
            disabled={!selectedClass || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-medium">ছাত্রদের লোড করুন</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Attendance Table Section */}
        {students.length > 0 && (
          <View className="bg-white rounded-lg border-[1px] border-gray-200 overflow-hidden mb-6">
            <View className="p-4 border-b border-gray-200">
              <Text className="text-lg font-semibold text-gray-800">
                ক্লাস {selectedClass} - {format(new Date(selectedDate), 'MMM dd, yyyy')}
              </Text>
              <View className="mt-3 relative">
                <TextInput
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-gray-800"
                  placeholder="ছাত্রদের খুঁজুন..."
                  value={searchTerm}
                  onChangeText={setSearchTerm}
                />
                <Ionicons 
                  name="search" 
                  size={18} 
                  color="#6B7280" 
                  className="absolute left-3 top-3" 
                />
              </View>
            </View>

            {/* Table Header */}
            <View className="flex-row bg-gray-100 p-3 border-b border-gray-200">
              <View className="flex-1">
                <Text className="text-sm font-bold text-gray-700">ছাত্রের নাম</Text>
              </View>
              <View className="flex-row justify-between w-36">
                <TouchableOpacity onPress={() => handleSelectAll('present')}>
                  <Text className="text-sm font-bold text-green-600">উপস্থিত</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleSelectAll('absent')}>
                  <Text className="text-sm font-bold text-red-600">অনুপস্থিত</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleSelectAll('late')}>
                  <Text className="text-sm font-bold text-yellow-500">দেরী</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Student List */}
            <FlatList
              data={filteredStudents}
              renderItem={renderItem}
              keyExtractor={item => item._id}
              ListEmptyComponent={
                <View className="p-4 items-center">
                  <Text className="text-gray-500">খুঁজে পাওয়া যায়নি</Text>
                </View>
              }
            />
          </View>
        )}

        {/* Empty State */}
        {selectedClass && students.length === 0 && !isLoading && (
          <View className="bg-white rounded-lg shadow p-8 items-center">
            <Ionicons name="people-outline" size={48} color="#9CA3AF" className="mb-4" />
            <Text className="text-lg font-medium text-gray-800">কোন ছাত্র পাওয়া যায়নি</Text>
            <Text className="text-sm text-gray-500 mt-1 text-center">
              ক্লাস {selectedClass}-এর ছাত্রদের লোড করুন
            </Text>
          </View>
        )}

        {/* Submit Button */}
        {students.length > 0 && (
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting}
            className={`py-3 px-4 bg-blue-600 rounded-md items-center ${isSubmitting ? 'opacity-50' : ''}`}
          >
            {isSubmitting ? (
              <View className="flex-row items-center">
                <ActivityIndicator color="#ffffff" className="mr-2" />
                <Text className="text-white font-medium">সাবমিট হচ্ছে...</Text>
              </View>
            ) : (
              <Text className="text-white font-medium">উপস্থিতি সাবমিট করুন</Text>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>

      <Toast />
    </SafeAreaView>
  );
};

export default Tattendence;

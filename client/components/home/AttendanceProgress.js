import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { AnimatedCircularProgress } from 'react-native-circular-progress';

const base_url = 'https://genius-backend.arbeittechnology.com';

const AttendanceProgress = () => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('লোড হচ্ছে...');
  const [comparisonText, setComparisonText] = useState('');

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);

        const response = await axios.get(`${base_url}/api/admin/student/${parsedData._id}`);
        if (response.data.success) {
          const student = response.data.data;
          calculateAttendanceProgress(student.attendance);
        }
      } catch (err) {
        console.error('Error fetching student:', err.message);
      }
    };

    fetchStudentData();
  }, []);

  const calculateAttendanceProgress = (attendanceArray) => {
    // Get current month and year (0-11 for month)
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Filter entries for current month and year
    const currentMonthEntries = attendanceArray.filter(entry => {
      const dateStr = entry.date?.$date;
      if (!dateStr) return false;
      
      // Extract year and month from date string (format: "2025-05-16T00:00:00.000Z")
      const dateParts = dateStr.split('-');
      const entryYear = parseInt(dateParts[0]);
      const entryMonth = parseInt(dateParts[1]) - 1; // Convert to 0-11
      
      return entryMonth === currentMonth && entryYear === currentYear;
    });

    // Calculate attendance
    const totalDays = currentMonthEntries.length;
    const attendedDays = currentMonthEntries.filter(
      entry => entry.status === 'present' || entry.status === 'late'
    ).length;
    
    const percentage = totalDays > 0 ? Math.round((attendedDays / totalDays) * 100) : 0;

    // Count different status types
    const presentDays = currentMonthEntries.filter(e => e.status === 'present').length;
    const lateDays = currentMonthEntries.filter(e => e.status === 'late').length;
    const absentDays = currentMonthEntries.filter(e => e.status === 'absent').length;

    setProgress(percentage);
    setStatusText('বর্তমান মাসের হাজিরা');
    setComparisonText(`উপস্থিত: ${presentDays} | দেরি: ${lateDays} | অনুপস্থিত: ${absentDays}`);
  };

  return (
    <View style={{ 
      alignItems: 'center', 
      justifyContent: 'center', 
      backgroundColor: 'white', 
      padding: 16, 
      borderRadius: 12, 
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
      margin: 8,
      width: '90%',
      maxWidth: 400
    }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 }}>
        হাজিরার অগ্রগতি
      </Text>

      <AnimatedCircularProgress
        size={150}
        width={15}
        fill={progress}
        tintColor={progress >= 80 ? "#4CAF50" : progress >= 50 ? "#FFC107" : "#F44336"}
        backgroundColor="#E5E7EB"
        rotation={0}
        lineCap="round"
      >
        {() => (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#6366F1' }}>
              {progress}%
            </Text>
            <Text style={{ fontSize: 14, color: '#666' }}>{statusText}</Text>
          </View>
        )}
      </AnimatedCircularProgress>
      
      <Text style={{ fontSize: 14, color: '#666', marginTop: 8, textAlign: 'center' }}>
        {comparisonText}
      </Text>
    </View>
  );
};

export default AttendanceProgress;
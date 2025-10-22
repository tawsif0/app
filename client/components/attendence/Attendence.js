import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import moment from 'moment';
import AsyncStorage from '@react-native-async-storage/async-storage';

const base_url = 'https://genius-backend.arbeittechnology.com';

export default function Attendance() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [stats, setStats] = useState({ present: 0, late: 0, absent: 0, percentage: 0 });
  const [monthDays, setMonthDays] = useState([]);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        const response = await axios.get(`${base_url}/api/admin/student/${parsedData._id}`);
        setStudentData(response.data.data);
        generateMonthDays(new Date(), response.data.data?.attendance || []);
      } catch (error) {
        console.error('Error fetching student data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, []);

  const generateMonthDays = (date, attendance) => {
    const startOfMonth = moment(date).startOf('month');
    const endOfMonth = moment(date).endOf('month');
    const daysInMonth = endOfMonth.diff(startOfMonth, 'days') + 1;
    
    const daysArray = [];
    let currentDay = startOfMonth.clone();
    
    // Add empty placeholders for days before the first day of the month
    const firstDayOfWeek = currentDay.day();
    for (let i = 0; i < firstDayOfWeek; i++) {
      daysArray.push({ empty: true });
    }
    
    // Generate all days of the month
    for (let i = 0; i < daysInMonth; i++) {
      const dateStr = currentDay.format('YYYY-MM-DD');
      const attendanceRecord = attendance.find(item => 
        moment(item.date).format('YYYY-MM-DD') === dateStr
      );
      
      daysArray.push({
        date: currentDay.toDate(),
        dateStr,
        day: currentDay.date(),
        dayName: currentDay.format('ddd'),
        status: attendanceRecord ? attendanceRecord.status : null,
        isCurrentMonth: true
      });
      
      currentDay.add(1, 'day');
    }
    
    setMonthDays(daysArray);
    calculateStats(attendance, date);
  };

  const calculateStats = (attendance, date) => {
    const startOfMonth = moment(date).startOf('month');
    const endOfMonth = moment(date).endOf('month');
    
    const monthAttendance = attendance.filter(item => {
      const itemDate = moment(item.date);
      return itemDate >= startOfMonth && itemDate <= endOfMonth;
    });
    
    const presentDays = monthAttendance.filter(item => item.status === 'present').length;
    const lateDays = monthAttendance.filter(item => item.status === 'late').length;
    const absentDays = monthAttendance.filter(item => item.status === 'absent').length;
    const totalDays = monthAttendance.length;
    const percentage = totalDays > 0 ? Math.round(((presentDays + lateDays) / totalDays) * 100) : 0;
    
    setStats({
      present: presentDays,
      late: lateDays,
      absent: absentDays,
      percentage
    });
  };

  const onChangeDate = (event, selected) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selected) {
      setSelectedDate(selected);
      generateMonthDays(selected, studentData?.attendance || []);
    }
  };

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  const renderDayItem = ({ item }) => {
    if (item.empty) {
      return <View style={styles.emptyDay} />;
    }

    const isPresent = item.status === 'present';
    const isLate = item.status === 'late';
    const isAbsent = item.status === 'absent';
    const isFuture = moment(item.date).isAfter(moment(), 'day');
    const isToday = moment(item.date).isSame(moment(), 'day');

    let statusStyle, statusText;
    if (isPresent) {
      statusStyle = styles.present;
      statusText = 'উপস্থিত';
    } else if (isLate) {
      statusStyle = styles.late;
      statusText = 'লেট';
    } else if (isAbsent) {
      statusStyle = styles.absent;
      statusText = 'অনুপস্থিত';
    } else {
      statusStyle = styles.noData;
      statusText = isFuture ? 'ভবিষ্যত' : 'ডাটা নেই';
    }

    return (
      <View style={styles.dayContainer}>
        <Text style={[styles.dayName, isToday && styles.todayText]}>{item.dayName}</Text>
        <View style={[
          styles.dayCircle, 
          statusStyle,
          isToday && styles.todayCircle
        ]}>
          <Text style={styles.dayNumber}>{item.day}</Text>
        </View>
        <Text style={styles.statusText}>{statusText}</Text>
      </View>
    );
  };

  const renderMonthHeader = () => {
    return (
      <View style={styles.monthHeader}>
        <TouchableOpacity 
          onPress={() => {
            const prevMonth = moment(selectedDate).subtract(1, 'month').toDate();
            setSelectedDate(prevMonth);
            generateMonthDays(prevMonth, studentData?.attendance || []);
          }}
          style={styles.navButton}
        >
          <Ionicons name="chevron-back" size={20} color="#4b5563" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={showDatepicker} 
          style={styles.monthSelector}
          activeOpacity={0.7}
        >
          <Text style={styles.monthText}>{moment(selectedDate).format('MMMM YYYY')}</Text>
          <Ionicons name="calendar-outline" size={18} color="#4b5563" style={styles.calendarIcon} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => {
            const nextMonth = moment(selectedDate).add(1, 'month').toDate();
            setSelectedDate(nextMonth);
            generateMonthDays(nextMonth, studentData?.attendance || []);
          }}
          style={styles.navButton}
        >
          <Ionicons name="chevron-forward" size={20} color="#4b5563" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderStats = () => {
    return (
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <View style={[styles.statIndicator, styles.presentIndicator]} />
          <Text style={styles.statNumber}>{stats.present}</Text>
          <Text style={styles.statLabel}>উপস্থিত</Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statIndicator, styles.lateIndicator]} />
          <Text style={styles.statNumber}>{stats.late}</Text>
          <Text style={styles.statLabel}>লেট</Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statIndicator, styles.absentIndicator]} />
          <Text style={styles.statNumber}>{stats.absent}</Text>
          <Text style={styles.statLabel}>অনুপস্থিত</Text>
        </View>
        <View style={styles.statItem}>
          <View style={styles.percentageCircle}>
            <Text style={styles.percentageText}>{stats.percentage}%</Text>
          </View>
          <Text style={styles.statLabel}>মোট উপস্থিতি</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#3b82f6" />
      </SafeAreaView>
    );
  }

  return (
<SafeAreaView style={styles.container}>
  {/* Header */}
  <View style={styles.header}>
    <TouchableOpacity 
      onPress={() => navigation.goBack()} 
      style={styles.backButton}
      activeOpacity={0.7}
    >
      <Ionicons name="arrow-back" size={20} color="#1f2937" />
    </TouchableOpacity>
    <Text style={styles.headerTitle}>উপস্থিতি</Text>
    <View style={styles.headerSpacer} />
  </View>

  <ScrollView 
    contentContainerStyle={styles.scrollContainer}
    showsVerticalScrollIndicator={false}
  >
    {renderMonthHeader()}
    
    {showDatePicker && (
      <DateTimePicker
        value={selectedDate}
        mode="date"
        display="spinner"
        onChange={onChangeDate}
      />
    )}

    {renderStats()}

    <View style={styles.weekDaysHeader}>
      {['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'].map((day) => (
        <View key={day} style={styles.weekDay}>
          <Text style={styles.weekDayText}>{day}</Text>
        </View>
      ))}
    </View>

    <FlatList
      data={monthDays}
      renderItem={renderDayItem}
      keyExtractor={(item, index) => item.dateStr || `empty-${index}`}
      numColumns={7}
      contentContainerStyle={styles.attendanceGrid}
      scrollEnabled={false}
    />
  </ScrollView>
</SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginLeft: 16,
  },
  headerSpacer: {
    width: 24,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
    margin: 12,
    borderRadius: 8,
  },
  navButton: {
    padding: 8,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  calendarIcon: {
    marginLeft: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 12,
    marginBottom: 8,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
    minWidth: 60,
  },
  statIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 4,
  },
  presentIndicator: {
    backgroundColor: '#10b981',
  },
  lateIndicator: {
    backgroundColor: '#f59e0b',
  },
  absentIndicator: {
    backgroundColor: '#ef4444',
  },
  statNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  percentageCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e0f2fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0369a1',
  },
  weekDaysHeader: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    marginTop: 8,
  },
  weekDay: {
    width: '14.28%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4b5563',
  },
  attendanceGrid: {
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  dayContainer: {
    width: '14.28%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  emptyDay: {
    width: '14.28%',
    paddingVertical: 8,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
  },
  todayCircle: {
    borderWidth: 2,
    borderColor: '#3b82f6',
  },
  todayText: {
    color: '#3b82f6',
    fontWeight: 'bold',
  },
  present: {
    backgroundColor: '#d1fae5',
  },
  late: {
    backgroundColor: '#fef3c7',
  },
  absent: {
    backgroundColor: '#fee2e2',
  },
  noData: {
    backgroundColor: '#f3f4f6',
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  dayName: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  statusText: {
    fontSize: 10,
    marginTop: 2,
    color: '#4b5563',
  },
});
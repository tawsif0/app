import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  StyleSheet,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import moment from 'moment';
import { ScrollView } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';

const base_url = 'https://genius-backend.arbeittechnology.com';

export default function Attendance() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [stats, setStats] = useState({ present: 0, late: 0, absent: 0, percentage: 0 });

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = JSON.parse(storedData);
        const response = await axios.get(`${base_url}/api/admin/student/${parsedData._id}`);
        setStudentData(response.data.data);
        console.log(response.data.data)
        filterAttendanceByMonth(new Date());
      } catch (error) {
        console.error('Error fetching student data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, []);

  const filterAttendanceByMonth = (date) => {
    if (!studentData?.attendance) return;

    const startOfMonth = moment(date).startOf('month').toDate();
    const endOfMonth = moment(date).endOf('month').toDate();
    const filtered = studentData.attendance.filter(item => {
      const itemDate = new Date(item.date);
      return itemDate >= startOfMonth && itemDate <= endOfMonth;
    });

    setFilteredAttendance(filtered);
    calculateStats(filtered);
  };

  const calculateStats = (attendance) => {
    const presentDays = attendance.filter(item => item.status === 'present').length;
    const lateDays = attendance.filter(item => item.status === 'late').length;
    const absentDays = attendance.filter(item => item.status === 'absent').length;
    const totalDays = attendance.length;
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
      filterAttendanceByMonth(selected);
    }
  };

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  const renderDayItem = ({ item }) => {
    const date = new Date(item.date);
    const dayName = moment(date).format('ddd');
    const dayNumber = moment(date).format('D');
    const isPresent = item.status === 'present';
    const isLate = item.status === 'late';
    const isAbsent = item.status === 'absent';

    let statusStyle, statusText;
    if (isPresent) {
      statusStyle = styles.present;
      statusText = 'উপস্থিত';
    } else if (isLate) {
      statusStyle = styles.late;
      statusText = 'লেট';
    } else {
      statusStyle = styles.absent;
      statusText = 'অনুপস্থিত';
    }

    return (
      <View style={styles.dayContainer}>
        <Text style={styles.dayName}>{dayName}</Text>
        <View style={[styles.dayCircle, statusStyle]}>
          <Text style={styles.dayNumber}>{dayNumber}</Text>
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
            filterAttendanceByMonth(prevMonth);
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
            filterAttendanceByMonth(nextMonth);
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

      {filteredAttendance.length > 0 ? (
        <FlatList
          data={filteredAttendance}
          renderItem={renderDayItem}
          keyExtractor={(item) => item._id.$oid}
          numColumns={7}
          contentContainerStyle={styles.attendanceGrid}
          scrollEnabled={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={40} color="#d1d5db" />
          <Text style={styles.emptyText}>এই মাসের জন্য কোনো উপস্থিতির ডাটা পাওয়া যায়নি</Text>
        </View>
      )}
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
  attendanceGrid: {
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  dayContainer: {
    width: '14.28%', // 7 columns (100/7)
    alignItems: 'center',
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
  present: {
    backgroundColor: '#d1fae5',
    borderColor: '#10b981',
    borderWidth: 1,
  },
  late: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
    borderWidth: 1,
  },
  absent: {
    backgroundColor: '#fee2e2',
    borderColor: '#ef4444',
    borderWidth: 1,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 12,
  },
});
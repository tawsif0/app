import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const days = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
const base_url = 'https://genius-backend.arbeittechnology.com';

const Texam = () => {
  const navigation = useNavigation();
  const [classes, setClasses] = useState([]);
  const [examNames, setExamNames] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(null);
  const [showTimePicker, setShowTimePicker] = useState({ index: null, field: null });
  const [examRoutine, setExamRoutine] = useState([{
    examType: '',
    day: '',
    date: '',
    timeStart: '',
    timeEnd: '',
    subjectName: '',
    className: '',
    roomNumber: '',
    supervisor: '',
    createdBy: '',
    teacher_id: '',
  }]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch teacher info
        const teacher_info = await AsyncStorage.getItem('teacherData');
        const parsedData = JSON.parse(teacher_info);
        
        // Fetch classes
        const classesRes = await axios.get(`${base_url}/auth/all-classes`);
        setClasses(classesRes.data.data);
        
        // Fetch exam names
        const examNamesRes = await axios.get(`${base_url}/api/admin/exam-name`);
        setExamNames(examNamesRes.data || []);
        
        // Set initial form values
        setExamRoutine(prev => prev.map(entry => ({
          ...entry,
          createdBy: parsedData?.name || '',
          teacher_id: parsedData?._id || '',
        })));
      } catch (error) {
        console.error('Failed to fetch data:', error);
        Toast.show({ type: 'error', text1: 'Failed to load initial data' });
      }
    };
    fetchData();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    examRoutine.forEach((entry, index) => {
      if (!entry.examType) {
        newErrors[`examType_${index}`] = 'Exam type is required';
        isValid = false;
      }
      if (!entry.day) {
        newErrors[`day_${index}`] = 'Day is required';
        isValid = false;
      }
      if (!entry.date) {
        newErrors[`date_${index}`] = 'Date is required';
        isValid = false;
      }
      if (!entry.className) {
        newErrors[`className_${index}`] = 'Class is required';
        isValid = false;
      }
      if (!entry.subjectName) {
        newErrors[`subjectName_${index}`] = 'Subject is required';
        isValid = false;
      }
      if (!entry.timeStart) {
        newErrors[`timeStart_${index}`] = 'Start time is required';
        isValid = false;
      }
      if (!entry.timeEnd) {
        newErrors[`timeEnd_${index}`] = 'End time is required';
        isValid = false;
      }
      if (!entry.roomNumber) {
        newErrors[`roomNumber_${index}`] = 'Room number is required';
        isValid = false;
      }
      if (!entry.supervisor) {
        newErrors[`supervisor_${index}`] = 'Supervisor is required';
        isValid = false;
      }
      if (entry.timeStart && entry.timeEnd && entry.timeStart >= entry.timeEnd) {
        newErrors[`timeRange_${index}`] = 'End time must be after start time';
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (index, name, value) => {
    const updated = [...examRoutine];
    updated[index][name] = value;
    setExamRoutine(updated);

    if (errors[`${name}_${index}`]) {
      const newErrors = { ...errors };
      delete newErrors[`${name}_${index}`];
      setErrors(newErrors);
    }
  };

  const handleDateChange = (index, event, selectedDate) => {
    setShowDatePicker(null);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      handleChange(index, 'date', formattedDate);
    }
  };

  const handleTimeChange = (index, field, event, selectedTime) => {
    setShowTimePicker({ index: null, field: null });
    if (selectedTime) {
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      const timeString = `${hours}:${minutes}`;
      handleChange(index, field, timeString);
    }
  };

  const showTimepicker = (index, field) => {
    setShowTimePicker({ index, field });
  };

  const addExam = () => {
    setExamRoutine([...examRoutine, {
      examType: '',
      day: '',
      date: '',
      timeStart: '',
      timeEnd: '',
      subjectName: '',
      className: '',
      roomNumber: '',
      supervisor: '',
      createdBy: examRoutine[0].createdBy,
      teacher_id: examRoutine[0].teacher_id,
    }]);
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Toast.show({ type: 'error', text1: 'Please fill all required fields correctly' });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(`${base_url}/api/admin/new-exam-routine`, { examRoutine });
      if (response.data.success) {
        Toast.show({ type: 'success', text1: response.data.message });
        resetForm();
      }
    } catch (err) {
      let errorMessage = 'Error saving exam routine. Please try again.';
      if (err.response?.data?.message) errorMessage = err.response.data.message;
      Toast.show({ type: 'error', text1: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeExam = (index) => {
    if (examRoutine.length <= 1) {
      Alert.alert('Cannot remove', 'You must have at least one exam entry');
      return;
    }

    Alert.alert('Remove Exam', 'Are you sure you want to remove this exam entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: () => {
          const updated = examRoutine.filter((_, i) => i !== index);
          setExamRoutine(updated);

          const newErrors = { ...errors };
          Object.keys(newErrors).forEach(key => {
            if (key.endsWith(`_${index}`)) delete newErrors[key];
          });
          setErrors(newErrors);
        }
      }
    ]);
  };

  const resetForm = () => {
    setExamRoutine([{
      examType: '',
      day: '',
      date: '',
      timeStart: '',
      timeEnd: '',
      subjectName: '',
      className: '',
      roomNumber: '',
      supervisor: '',
      createdBy: examRoutine[0].createdBy,
      teacher_id: examRoutine[0].teacher_id,
    }]);
    setErrors({});
  };

  const formatTimeDisplay = (timeString) => {
    if (!timeString) return 'Select Time';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Exam Routine</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionTitle}>Add Exam Routine</Text>
          <Text style={styles.breadcrumb}>
            Home <Text style={styles.breadcrumbArrow}>›</Text> <Text style={styles.breadcrumbActive}>New Exam Routine</Text>
          </Text>

          {examRoutine.map((entry, index) => (
            <View key={index} style={styles.examEntryContainer}>
              {examRoutine.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeExam(index)}
                  style={styles.removeButton}
                >
                  <Ionicons name="trash-outline" size={20} color="#dc2626" />
                  <Text style={styles.removeButtonText}>Remove</Text>
                </TouchableOpacity>
              )}

              {/* Exam Type */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Exam Type</Text>
                <View style={[styles.pickerContainer, errors[`examType_${index}`] && styles.errorBorder]}>
                  <Picker
                    selectedValue={entry.examType}
                    onValueChange={(value) => handleChange(index, 'examType', value)}
                    style={styles.picker}
                    dropdownIconColor="#6b7280"
                  >
                    <Picker.Item label="Select Exam Type" value="" />
                    {examNames.map((exam) => (
                      <Picker.Item key={exam._id} label={exam.name} value={exam.name} />
                    ))}
                  </Picker>
                </View>
                {errors[`examType_${index}`] && (
                  <Text style={styles.errorText}>{errors[`examType_${index}`]}</Text>
                )}
              </View>

              {/* Day */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Day</Text>
                <View style={[styles.pickerContainer, errors[`day_${index}`] && styles.errorBorder]}>
                  <Picker
                    selectedValue={entry.day}
                    onValueChange={(value) => handleChange(index, 'day', value)}
                    style={styles.picker}
                    dropdownIconColor="#6b7280"
                  >
                    <Picker.Item label="Select Day" value="" />
                    {days.map((day) => (
                      <Picker.Item key={day} label={day} value={day} />
                    ))}
                  </Picker>
                </View>
                {errors[`day_${index}`] && (
                  <Text style={styles.errorText}>{errors[`day_${index}`]}</Text>
                )}
              </View>

              {/* Date */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Date</Text>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(index)}
                  style={[styles.dateInput, errors[`date_${index}`] && styles.errorBorder]}
                >
                  <Text style={[styles.dateText, !entry.date && styles.placeholderText]}>
                    {entry.date || 'Select Date'}
                  </Text>
                  <Ionicons name="calendar-outline" size={20} color="#6b7280" />
                </TouchableOpacity>
                {showDatePicker === index && (
                  <DateTimePicker
                    value={entry.date ? new Date(entry.date) : new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, date) => handleDateChange(index, event, date)}
                  />
                )}
                {errors[`date_${index}`] && (
                  <Text style={styles.errorText}>{errors[`date_${index}`]}</Text>
                )}
              </View>

              {/* Class Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Class</Text>
                <View style={[styles.pickerContainer, errors[`className_${index}`] && styles.errorBorder]}>
                  <Picker
                    selectedValue={entry.className}
                    onValueChange={(value) => handleChange(index, 'className', value)}
                    style={styles.picker}
                    dropdownIconColor="#6b7280"
                  >
                    <Picker.Item label="Select Class" value="" />
                    {classes.map(c => (
                      <Picker.Item key={c._id} label={c.className} value={c.className} />
                    ))}
                  </Picker>
                </View>
                {errors[`className_${index}`] && (
                  <Text style={styles.errorText}>{errors[`className_${index}`]}</Text>
                )}
              </View>

              {/* Subject Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Subject Name</Text>
                <TextInput
                  placeholder="Enter subject name"
                  value={entry.subjectName}
                  onChangeText={(text) => handleChange(index, 'subjectName', text)}
                  style={[styles.textInput, errors[`subjectName_${index}`] && styles.errorBorder]}
                  placeholderTextColor="#9ca3af"
                />
                {errors[`subjectName_${index}`] && (
                  <Text style={styles.errorText}>{errors[`subjectName_${index}`]}</Text>
                )}
              </View>

              {/* Time Start and End */}
              <View style={styles.timeContainer}>
                <View style={[styles.timeInputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Start Time</Text>
                  <TouchableOpacity
                    onPress={() => showTimepicker(index, 'timeStart')}
                    style={[styles.timeInput, errors[`timeStart_${index}`] && styles.errorBorder]}
                  >
                    <Text style={[styles.timeText, !entry.timeStart && styles.placeholderText]}>
                      {formatTimeDisplay(entry.timeStart)}
                    </Text>
                    <Ionicons name="time-outline" size={20} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                <View style={[styles.timeInputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>End Time</Text>
                  <TouchableOpacity
                    onPress={() => showTimepicker(index, 'timeEnd')}
                    style={[styles.timeInput, errors[`timeEnd_${index}`] && styles.errorBorder]}
                  >
                    <Text style={[styles.timeText, !entry.timeEnd && styles.placeholderText]}>
                      {formatTimeDisplay(entry.timeEnd)}
                    </Text>
                    <Ionicons name="time-outline" size={20} color="#6b7280" />
                  </TouchableOpacity>
                </View>
              </View>
              {errors[`timeRange_${index}`] && (
                <Text style={[styles.errorText, { marginBottom: 12 }]}>{errors[`timeRange_${index}`]}</Text>
              )}

              {showTimePicker.index === index && (
                <DateTimePicker
                  value={new Date()}
                  mode="time"
                  is24Hour={true}
                  display="default"
                  onChange={(event, time) => handleTimeChange(index, showTimePicker.field, event, time)}
                />
              )}

              {/* Room Number */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Room Number</Text>
                <TextInput
                  placeholder="Enter room number"
                  value={entry.roomNumber}
                  onChangeText={(text) => handleChange(index, 'roomNumber', text)}
                  style={[styles.textInput, errors[`roomNumber_${index}`] && styles.errorBorder]}
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                />
                {errors[`roomNumber_${index}`] && (
                  <Text style={styles.errorText}>{errors[`roomNumber_${index}`]}</Text>
                )}
              </View>

              {/* Supervisor */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Supervisor</Text>
                <TextInput
                  placeholder="Enter supervisor name"
                  value={entry.supervisor}
                  onChangeText={(text) => handleChange(index, 'supervisor', text)}
                  style={[styles.textInput, errors[`supervisor_${index}`] && styles.errorBorder]}
                  placeholderTextColor="#9ca3af"
                />
                {errors[`supervisor_${index}`] && (
                  <Text style={styles.errorText}>{errors[`supervisor_${index}`]}</Text>
                )}
              </View>
            </View>
          ))}

          <TouchableOpacity
            onPress={addExam}
            style={styles.addButton}
          >
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={styles.addButtonText}>Add Another Exam</Text>
          </TouchableOpacity>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={resetForm}
              style={styles.resetButton}
            >
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? 'Saving...' : 'Save Routine'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    elevation: 2,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  breadcrumb: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 24,
  },
  breadcrumbArrow: {
    color: '#10b981',
  },
  breadcrumbActive: {
    color: '#10b981',
    fontWeight: '500',
  },
  examEntryContainer: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    position: 'relative',
  },
  removeButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  removeButtonText: {
    color: '#dc2626',
    marginLeft: 4,
    fontSize: 14,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  picker: {
    height: Platform.OS === 'ios' ? 200 : undefined,
    color: '#111827',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
    color: '#111827',
    fontSize: 14,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#111827',
  },
  placeholderText: {
    color: '#9ca3af',
  },
  timeContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timeInputGroup: {
    marginBottom: 0,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    color: '#111827',
  },
  errorBorder: {
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '500',
    marginLeft: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  resetButton: {
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
    padding: 14,
    flex: 1,
    marginRight: 8,
  },
  resetButtonText: {
    color: '#374151',
    fontWeight: '500',
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    padding: 14,
    flex: 1,
    marginLeft: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#6ee7b7',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default Texam;
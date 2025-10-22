import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Alert, StyleSheet ,Platform } from 'react-native';
import axios from 'axios';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const days = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
const base_url = 'https://genius-backend.arbeittechnology.com';

const Tlesson = () => {
  const navigation = useNavigation();
  const [classes, setClasses] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [entries, setEntries] = useState([
    {
      day: '',
      date: new Date(),
      className: '',
      subjectName: '',
      teacherName: '',
      topicCovered: '',
      homework: '',
      note: '',
      showDatePicker: false,
      createdBy: '',
      teacher_id: '',
    }
  ]);

  const fetchData = async () => {
    try {
      const teacher_info = await AsyncStorage.getItem('teacherData');
      const parsedData = JSON.parse(teacher_info);
      
      setEntries(prevEntries => prevEntries.map(entry => ({
        ...entry,
        createdBy: parsedData?.name || '',
        teacher_id: parsedData?._id || ''
      })));

      const classesRes = await axios.get(`${base_url}/auth/all-classes`);
      setClasses(classesRes.data.data);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to load classes data',
      });
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    entries.forEach((entry, index) => {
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
      if (!entry.teacherName) {
        newErrors[`teacherName_${index}`] = 'Teacher is required';
        isValid = false;
      }
      if (!entry.topicCovered) {
        newErrors[`topicCovered_${index}`] = 'Topic covered is required';
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (index, field, value) => {
    const updated = [...entries];
    updated[index][field] = value;
    setEntries(updated);
    
    if (errors[`${field}_${index}`]) {
      const newErrors = {...errors};
      delete newErrors[`${field}_${index}`];
      setErrors(newErrors);
    }
  };

  const toggleDatePicker = (index) => {
    const updated = [...entries];
    updated[index].showDatePicker = !updated[index].showDatePicker;
    setEntries(updated);
  };

  const onDateChange = (event, selectedDate, index) => {
    const updated = [...entries];
    if (selectedDate) {
      updated[index].date = selectedDate;
      updated[index].showDatePicker = false;
    }
    setEntries(updated);
  };

  const addEntry = () => {
    setEntries([...entries, {
      day: '',
      date: new Date(),
      className: '',
      subjectName: '',
      teacherName: '',
      topicCovered: '',
      homework: '',
      note: '',
      showDatePicker: false,
      createdBy: entries[0].createdBy,
      teacher_id: entries[0].teacher_id,
    }]);
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Toast.show({
        type: 'error',
        text1: 'Please fill all required fields correctly',
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const formattedEntries = entries.map(entry => ({
        ...entry,
        date: entry.date.toISOString()
      }));

      const response = await axios.post(`${base_url}/api/admin/daily-diary`, { 
        entries: formattedEntries 
      });

      if (response.data.success) {
        Toast.show({
          type: 'success',
          text1: response.data.message,
        });
        resetForm();
      }
    } catch (err) {
      console.error('Error saving diary entries:', err);
      
      let errorMessage = 'Error saving diary entries. Please try again.';
      
      if (err.response) {
        if (err.response.status === 400 && err.response.data.errors) {
          const backendErrors = err.response.data.errors;
          const newErrors = {};
          backendErrors.forEach(errorObj => {
            Object.entries(errorObj.errors).forEach(([field, message]) => {
              newErrors[`${field}_${errorObj.index}`] = message;
            });
          });
          setErrors(newErrors);
          errorMessage = 'Please correct the highlighted fields';
        } 
        else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        }
      }
      
      Toast.show({
        type: 'error',
        text1: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeEntry = (index) => {
    if (entries.length <= 1) {
      Alert.alert('Cannot remove', 'You must have at least one entry');
      return;
    }
    
    Alert.alert(
      'Remove Entry',
      'Are you sure you want to remove this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const updated = entries.filter((_, i) => i !== index);
            setEntries(updated);
            
            const newErrors = {...errors};
            Object.keys(newErrors).forEach(key => {
              if (key.endsWith(`_${index}`)) {
                delete newErrors[key];
              }
            });
            setErrors(newErrors);
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setEntries([{
      day: '',
      date: new Date(),
      className: '',
      subjectName: '',
      teacherName: '',
      topicCovered: '',
      homework: '',
      note: '',
      showDatePicker: false,
      createdBy: entries[0].createdBy,
      teacher_id: entries[0].teacher_id,
    }]);
    setErrors({});
  };

  const formatDateDisplay = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daily Diary</Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionTitle}>Add Daily Diary Entry</Text>
        <Text style={styles.breadcrumb}>
          Home <Text style={styles.breadcrumbArrow}>›</Text> <Text style={styles.breadcrumbActive}>New Entry</Text>
        </Text>

        {entries.map((entry, index) => (
          <View key={index} style={styles.entryContainer}>
            {entries.length > 1 && (
              <TouchableOpacity
                onPress={() => removeEntry(index)}
                style={styles.removeButton}
              >
                <Ionicons name="trash-outline" size={20} color="#dc2626" />
                <Text style={styles.removeButtonText}>Remove</Text>
              </TouchableOpacity>
            )}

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
                onPress={() => toggleDatePicker(index)}
                style={[styles.dateInput, errors[`date_${index}`] && styles.errorBorder]}
              >
                <Text style={styles.dateText}>{formatDateDisplay(entry.date)}</Text>
                <Ionicons name="calendar-outline" size={20} color="#6b7280" />
              </TouchableOpacity>
              {entry.showDatePicker && (
                <DateTimePicker
                  value={entry.date}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => onDateChange(event, selectedDate, index)}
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

            {/* Teacher Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Teacher Name</Text>
              <TextInput
                placeholder="Enter teacher name"
                value={entry.teacherName}
                onChangeText={(text) => handleChange(index, 'teacherName', text)}
                style={[styles.textInput, errors[`teacherName_${index}`] && styles.errorBorder]}
                placeholderTextColor="#9ca3af"
              />
              {errors[`teacherName_${index}`] && (
                <Text style={styles.errorText}>{errors[`teacherName_${index}`]}</Text>
              )}
            </View>

            {/* Topic Covered */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Topic Covered</Text>
              <TextInput
                placeholder="Describe the topic covered in class"
                value={entry.topicCovered}
                onChangeText={(text) => handleChange(index, 'topicCovered', text)}
                style={[styles.textArea, errors[`topicCovered_${index}`] && styles.errorBorder]}
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={4}
              />
              {errors[`topicCovered_${index}`] && (
                <Text style={styles.errorText}>{errors[`topicCovered_${index}`]}</Text>
              )}
            </View>

            {/* Homework */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Homework</Text>
              <TextInput
                placeholder="Describe the homework assigned"
                value={entry.homework}
                onChangeText={(text) => handleChange(index, 'homework', text)}
                style={styles.textArea}
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={4}
              />
            </View>

            {/* Note */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Note</Text>
              <TextInput
                placeholder="Any additional notes"
                value={entry.note}
                onChangeText={(text) => handleChange(index, 'note', text)}
                style={styles.textArea}
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={4}
              />
            </View>
          </View>
        ))}

        <TouchableOpacity
          onPress={addEntry}
          style={styles.addButton}
        >
          <Ionicons name="add-circle-outline" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Another Entry</Text>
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
              {isSubmitting ? 'Saving...' : 'Save Entries'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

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
  entryContainer: {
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
  textArea: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
    color: '#111827',
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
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

export default Tlesson;
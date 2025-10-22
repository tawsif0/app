import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  FlatList,
  Modal,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Dimensions
} from 'react-native';
import { Feather, MaterialIcons, FontAwesome, AntDesign } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Myexam = ({ route }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [examRoutines, setExamRoutines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [examTypeFilter, setExamTypeFilter] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentExam, setCurrentExam] = useState(null);
  const [formData, setFormData] = useState({
    examType: '',
    day: '',
    className: '',
    subjectName: '',
    roomNumber: '',
    supervisor: '',
    timeStart: '',
    timeEnd: '',
    date: ''
  });
  const itemsPerPage = 5;

  const base_url = 'https://genius-backend.arbeittechnology.com';
  const screenWidth = Dimensions.get('window').width;

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  useEffect(() => {
    const fetchExamRoutines = async () => {
      try {
        const storedData = await AsyncStorage.getItem('teacherData');
        const parsedData = JSON.parse(storedData);
        
        const response = await axios.get(`${base_url}/api/admin/exam/teacher/${parsedData._id}`);
        setExamRoutines(response.data.data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        console.error('Error fetching exam routines:', err);
      }
    };

    fetchExamRoutines();
  }, []);

  // Format the exam data
  const allExams = examRoutines.map(exam => ({
    ...exam,
    date: new Date(exam.date).toISOString().split('T')[0],
    id: exam._id,
    time: `${exam.timeStart} - ${exam.timeEnd}`,
  }));

  // Apply filters
  const filteredData = allExams.filter(exam => {
    return (
      exam.day.toLowerCase().includes(searchTerm.toLowerCase()) &&
      exam.className.toLowerCase().includes(classFilter.toLowerCase()) &&
      exam.examType.toLowerCase().includes(examTypeFilter.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDelete = async (examId) => {
    Alert.alert(
      'Delete Exam',
      'Are you sure you want to delete this exam?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${base_url}/api/admin/exam-routine/${examId}`);
              
              // Update the state to remove the deleted exam
              setExamRoutines(prevRoutines => 
                prevRoutines.filter(routine => routine._id !== examId)
              );

              Alert.alert('Success', 'The exam has been deleted successfully');
            } catch (err) {
              console.error('Error deleting exam:', err);
              Alert.alert(
                'Error',
                err.response?.data?.message || 'Failed to delete exam'
              );
            }
          },
        },
      ],
      { cancelable: false }
    );
  };

  const handleEditClick = (exam) => {
    setCurrentExam(exam);
    setFormData({
      examType: exam.examType,
      day: exam.day,
      className: exam.className,
      subjectName: exam.subjectName,
      roomNumber: exam.roomNumber,
      supervisor: exam.supervisor,
      timeStart: exam.timeStart,
      timeEnd: exam.timeEnd,
      date: exam.date
    });
    setIsEditModalOpen(true);
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateExam = async () => {
    try {
      const response = await axios.put(
        `${base_url}/api/admin/exam-routine/${currentExam.id}`,
        formData
      );

      // Update the state with the updated exam
      setExamRoutines(prevRoutines => 
        prevRoutines.map(routine => 
          routine._id === currentExam.id ? { ...routine, ...formData } : routine
        )
      );

      Alert.alert('Success', 'The exam has been updated successfully');
      setIsEditModalOpen(false);
    } catch (err) {
      console.error('Error updating exam:', err);
      Alert.alert(
        'Error',
        err.response?.data?.message || 'Failed to update exam'
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.mainContent}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3b82f6" />
          </View>
        </View>
      </View>
    );
  }

  // Calculate column widths based on screen size
  const columnWidths = {
    index: 40,
    examType: 100,
    day: 80,
    className: 80,
    subjectName: 120,
    roomNumber: 80,
    supervisor: 120,
    time: 120,
    date: 100,
    action: 120
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.tableRow}>
      <Text style={[styles.tableCell, { width: columnWidths.index }]}>
        {(currentPage - 1) * itemsPerPage + index + 1}
      </Text>
      <Text style={[styles.tableCell, { width: columnWidths.examType }]}>{item.examType}</Text>
      <Text style={[styles.tableCell, { width: columnWidths.day }]}>{item.day}</Text>
      <Text style={[styles.tableCell, { width: columnWidths.className }]}>{item.className}</Text>
      <Text style={[styles.tableCell, { width: columnWidths.subjectName }]}>{item.subjectName}</Text>
      <Text style={[styles.tableCell, { width: columnWidths.roomNumber }]}>{item.roomNumber}</Text>
      <Text style={[styles.tableCell, { width: columnWidths.supervisor }]}>{item.supervisor}</Text>
      <Text style={[styles.tableCell, { width: columnWidths.time }]}>{item.time}</Text>
      <Text style={[styles.tableCell, { width: columnWidths.date }]}>{item.date}</Text>
      <View style={[styles.actionCell, { width: columnWidths.action }]}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: '#10b981' }]}
          onPress={() => handleEditClick(item)}
        >
          <FontAwesome name="edit" size={15} color="white" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: '#ef4444' }]}
          onPress={() => handleDelete(item.id)}
        >
          <FontAwesome name="trash" size={15} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.mainContent}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>Exam Routine</Text>
          <Text style={styles.breadcrumb}>
            Home <Text style={styles.breadcrumbArrow}>›</Text> <Text style={styles.breadcrumbActive}>Exam Routine</Text>
          </Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Exam Schedule</Text>
          </View>

          {/* Filters */}
          <View style={styles.filterContainer}>
            <TextInput
              placeholder="Search by Day ..."
              style={styles.filterInput}
              value={searchTerm}
              onChangeText={(text) => {
                setSearchTerm(text);
                setCurrentPage(1);
              }}
            />
            <TextInput
              placeholder="Search by Class ..."
              style={styles.filterInput}
              value={classFilter}
              onChangeText={(text) => {
                setClassFilter(text);
                setCurrentPage(1);
              }}
            />
            <TextInput
              placeholder="Search by Exam Type ..."
              style={styles.filterInput}
              value={examTypeFilter}
              onChangeText={(text) => {
                setExamTypeFilter(text);
                setCurrentPage(1);
              }}
            />
            <TouchableOpacity
              style={styles.resetButton}
              onPress={() => {
                setSearchTerm('');
                setClassFilter('');
                setExamTypeFilter('');
                setCurrentPage(1);
              }}
            >
              <Feather name="search" size={16} color="white" />
              <Text style={styles.resetButtonText}>RESET</Text>
            </TouchableOpacity>
          </View>

          {/* Table */}
          <View style={styles.tableWrapper}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, { width: columnWidths.index }]}>#</Text>
              <Text style={[styles.headerCell, { width: columnWidths.examType }]}>Exam Type</Text>
              <Text style={[styles.headerCell, { width: columnWidths.day }]}>Day</Text>
              <Text style={[styles.headerCell, { width: columnWidths.className }]}>Class</Text>
              <Text style={[styles.headerCell, { width: columnWidths.subjectName }]}>Subject</Text>
              <Text style={[styles.headerCell, { width: columnWidths.roomNumber }]}>Room</Text>
              <Text style={[styles.headerCell, { width: columnWidths.supervisor }]}>Supervisor</Text>
              <Text style={[styles.headerCell, { width: columnWidths.time }]}>Time</Text>
              <Text style={[styles.headerCell, { width: columnWidths.date }]}>Date</Text>
              <Text style={[styles.headerCell, { width: columnWidths.action }]}>Action</Text>
            </View>

            {/* Table Body */}
            {filteredData.length > 0 ? (
              <FlatList
                data={paginatedData}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                style={styles.tableBody}
              />
            ) : (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>No exam routine data found</Text>
              </View>
            )}
          </View>

          {/* Pagination */}
          {filteredData.length > 0 && (
            <View style={styles.paginationContainer}>
              <Text style={styles.paginationText}>
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} entries
              </Text>
              <View style={styles.paginationButtons}>
                <TouchableOpacity
                  style={[styles.pageButton, currentPage === 1 && styles.disabledButton]}
                  disabled={currentPage === 1}
                  onPress={() => setCurrentPage(prev => prev - 1)}
                >
                  <Text style={styles.pageButtonText}>Prev</Text>
                </TouchableOpacity>
                {[...Array(totalPages)].map((_, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.pageButton, currentPage === index + 1 && styles.activePageButton]}
                    onPress={() => setCurrentPage(index + 1)}
                  >
                    <Text style={[styles.pageButtonText, currentPage === index + 1 && styles.activePageButtonText]}>
                      {index + 1}
                    </Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={[styles.pageButton, currentPage === totalPages && styles.disabledButton]}
                  disabled={currentPage === totalPages}
                  onPress={() => setCurrentPage(prev => prev + 1)}
                >
                  <Text style={styles.pageButtonText}>Next</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Edit Modal */}
      <Modal
        visible={isEditModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsEditModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Exam Routine</Text>
            
            <ScrollView style={styles.modalForm}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Exam Type</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.examType}
                  onChangeText={(text) => handleInputChange('examType', text)}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Day</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.day}
                  onChangeText={(text) => handleInputChange('day', text)}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Class</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.className}
                  onChangeText={(text) => handleInputChange('className', text)}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Subject</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.subjectName}
                  onChangeText={(text) => handleInputChange('subjectName', text)}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Room Number</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.roomNumber}
                  onChangeText={(text) => handleInputChange('roomNumber', text)}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Supervisor</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.supervisor}
                  onChangeText={(text) => handleInputChange('supervisor', text)}
                />
              </View>
              
              <View style={styles.timeInputContainer}>
                <View style={styles.timeInput}>
                  <Text style={styles.formLabel}>Start Time</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.timeStart}
                    onChangeText={(text) => handleInputChange('timeStart', text)}
                    placeholder="HH:MM"
                  />
                </View>
                <View style={styles.timeInput}>
                  <Text style={styles.formLabel}>End Time</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.timeEnd}
                    onChangeText={(text) => handleInputChange('timeEnd', text)}
                    placeholder="HH:MM"
                  />
                </View>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Date</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.date}
                  onChangeText={(text) => handleInputChange('date', text)}
                  placeholder="YYYY-MM-DD"
                />
              </View>
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setIsEditModalOpen(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.updateButton}
                onPress={handleUpdateExam}
              >
                <Text style={styles.updateButtonText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },
  mainContent: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  breadcrumb: {
    fontSize: 12,
    color: '#6c757d',
  },
  breadcrumbArrow: {
    color: '#3b82f6',
  },
  breadcrumbActive: {
    color: '#3b82f6',
    fontWeight: '500',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 16,
  },
  cardHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
  },
  filterContainer: {
    padding: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  filterInput: {
    flex: 1,
    minWidth: 120,
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 4,
    padding: 12,
    fontSize: 14,
  },
  resetButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 4,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  resetButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  tableWrapper: {
    paddingHorizontal: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerCell: {
    paddingHorizontal: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#495057',
    textAlign: 'left',
  },
  tableBody: {
    maxHeight: 300, // Fixed height to prevent scrolling
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    paddingVertical: 12,
    alignItems: 'center',
  },
  tableCell: {
    paddingHorizontal: 8,
    fontSize: 14,
    color: '#212529',
  },
  actionCell: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionButton: {
    width: 30,
    height: 30,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  noDataContainer: {
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    color: '#6c757d',
    fontSize: 14,
  },
  paginationContainer: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  paginationText: {
    fontSize: 14,
    color: '#6c757d',
  },
  paginationButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  pageButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 4,
  },
  pageButtonText: {
    fontSize: 14,
    color: '#212529',
  },
  activePageButton: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  activePageButtonText: {
    color: 'white',
  },
  disabledButton: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    width: '90%',
    maxHeight: '80%',
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    color: '#212529',
  },
  modalForm: {
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#495057',
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 4,
    padding: 12,
    fontSize: 14,
  },
  timeInputContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  timeInput: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 4,
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#495057',
  },
  updateButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
  updateButtonText: {
    fontSize: 14,
    color: 'white',
  },
});

export default Myexam;
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import moment from 'moment';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const base_url = 'http://192.168.0.106:8080';

export default function Notice() {
  const navigation = useNavigation();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        // Get user data from AsyncStorage
        const storedData = await AsyncStorage.getItem('userData');
        if (!storedData) {
          throw new Error('User data not found');
        }

        // Parse the stored data
        const userData = JSON.parse(storedData);
        if (!userData?._id) {
          throw new Error('User ID not found in stored data');
        }

        // Make API request with axios
        const response = await axios.get(`${base_url}/api/admin/notices/student/${userData._id}`);
        
        // Axios wraps the response data in a 'data' property
        setNotices(response.data);
      } catch (err) {
        // Handle axios errors
        if (err.response) {
          setError(err.response.data.message || `Server error: ${err.response.status}`);
        } else if (err.request) {
          setError('No response from server. Please check your network connection.');
        } else {
          setError(err.message || 'Failed to fetch notices');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);

  const renderPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return <Ionicons name="alert-circle" size={20} color="red" />;
      case 'medium':
        return <Ionicons name="information-circle" size={20} color="orange" />;
      case 'low':
        return <Ionicons name="checkmark-circle" size={20} color="green" />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header - Always visible */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notices</Text>
      </View>

      {/* Content Area */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text className="text-orange-500" style={styles.errorText}>{error}</Text>
          {/* <TouchableOpacity 
            style={styles.goBackButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.goBackText}>Go Back</Text>
          </TouchableOpacity> */}
        </View>
      ) : (
        <ScrollView contentContainerStyle={notices.length === 0 ? styles.emptyScrollView : styles.scrollView}>
          {notices.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>No notices found</Text>
              <Text style={styles.emptySubText}>You don't have any notices at this time</Text>
            </View>
          ) : (
            notices.map((notice) => (
              <View key={notice._id} style={styles.noticeCard}>
                <View style={styles.noticeHeader}>
                  <Text style={styles.noticeTitle}>{notice.title}</Text>
                  {renderPriorityIcon(notice.priority)}
                </View>
                
                <Text style={styles.noticeContent}>{notice.content}</Text>
                
                {notice.image && (
                  <Image 
                    source={{ uri: `${base_url}/images/${notice.image}` }} 
                    style={styles.noticeImage}
                    resizeMode="cover"
                  />
                )}
                
                <View style={styles.noticeFooter}>
                  <Text style={styles.noticeDate}>
                    {moment(notice.date_posted).format('DD MMM YYYY, hh:mm A')}
                  </Text>
                  {/* <Text style={styles.noticeRecipients}>
                    {notice.student_names?.length > 0 ? notice.student_names.join(', ') : 'All Students'}
                  </Text> */}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  scrollView: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  emptyScrollView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
  },
  noticeCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1,
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  noticeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },
  noticeContent: {
    color: '#374151',
    marginBottom: 12,
  },
  noticeImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  noticeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  noticeDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  noticeRecipients: {
    fontSize: 12,
    color: '#6b7280',
  },
  errorText: {
    color: "orange",
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  goBackButton: {
    marginTop: 16,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  goBackText: {
    color: 'white',
  },
});
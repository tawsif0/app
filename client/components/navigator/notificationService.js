import messaging from '@react-native-firebase/messaging';
import { Alert, Platform } from 'react-native';

export const requestUserPermission = async () => {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log('Authorization status:', authStatus);
    getFCMToken();
  }
};

export const getFCMToken = async () => {
  const token = await messaging().getToken();
  console.log('FCM Token:', token);
  // Send this token to your server
};

export const notificationListener = async () => {
  // App in foreground
  messaging().onMessage(async remoteMessage => {
    Alert.alert('New Notification', remoteMessage.notification?.title || 'You received a message');
  });

  // App opened from background
  messaging().onNotificationOpenedApp(remoteMessage => {
    console.log('Notification caused app to open from background state:', remoteMessage.notification);
  });

  // App opened from quit state
  const initialNotification = await messaging().getInitialNotification();
  if (initialNotification) {
    console.log('Notification caused app to open from quit state:', initialNotification.notification);
  }
};

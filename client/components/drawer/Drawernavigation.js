import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Bottomtab from '../bottom/Bottomtab';
import Notification from "../notification/Notification";
import Attendance from '../attendence/Attendence';
import Editprofile from '../profile/Editprofile';
import Changepassword from '../profile/Changepassword';
import Report from '../report/Report';
import Policy from '../policy/Policy';
import Contact from '../contact/Contact';
import Teacehrtab from '../bottom/Teacehrtab';
import TEditprofile from '../teaceher/TEditprofile';
import Tchangepassword from '../teaceher/Tchangepassword';

// Custom Header Component
const CustomHeader = ({ navigation, title }) => {
  return (
    <View style={{ 
      flexDirection: 'row', 
      alignItems: 'center', 
      padding: 15,
      backgroundColor: 'white',
      borderBottomWidth: 1,
      borderBottomColor: '#e0e0e0'
    }}>
      <TouchableOpacity onPress={() => navigation.openDrawer()}>
        <Ionicons name="menu-outline" size={24} color="black" />
      </TouchableOpacity>
      <Text style={{ marginLeft: 15, fontSize: 18, fontWeight: 'bold' }}>{title}</Text>
    </View>
  );
};

// Screen Components
const ProfileScreen = ({ navigation }) => (
  <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
    <CustomHeader navigation={navigation} title="Profile" />
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Profile Screen</Text>
    </View>
  </SafeAreaView>
);

const NotificationScreen = ({ navigation }) => (
  <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
    <CustomHeader navigation={navigation} title="Notifications" />
    <Notification />
  </SafeAreaView>
);

// Custom Drawer Content
const CustomDrawerContent = (props) => {
  return (
    <DrawerContentScrollView {...props} style={{ flex: 1 }}>
      <View style={{ backgroundColor: '#ffeb3b', padding: 20, alignItems: 'center' }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: 'black' }}>John Smith</Text>
        <Text style={{ fontSize: 14, color: '#616161' }}>Developer</Text>
      </View>
      <View style={{ flex: 1, backgroundColor: 'white' }}>
        <DrawerItem
          label="Home"
          icon={({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />}
          onPress={() => props.navigation.navigate('Bottom')}
        />
        <DrawerItem
          label="Profile"
          icon={({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />}
          onPress={() => props.navigation.navigate('Profile')}
        />
        <DrawerItem
          label="Notifications"
          icon={({ color, size }) => <Ionicons name="notifications-outline" size={size} color={color} />}
          onPress={() => props.navigation.navigate('Notification')}
        />
        
      </View>

   
    </DrawerContentScrollView>
  );
};

const Drawer = createDrawerNavigator();

const Drawernavigation = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: '#000',
        drawerInactiveTintColor: '#000',
        drawerActiveBackgroundColor: '#f0f0f0',
        headerShown:false,
        drawerLabelStyle: { marginLeft: -20 },
      }}
    >
      <Drawer.Screen 
        name="Bottom" 
        component={Bottomtab} 
        options={{ title: 'Home' }}
      />
      <Drawer.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
<Drawer.Screen 
  name="Notification" 
  component={Notification}

/>
<Drawer.Screen 
  name="Attendence" 
  component={Attendance}

/>
<Drawer.Screen 
  name="Editprofile" 
  component={Editprofile}

/>
<Drawer.Screen 
  name="Changepassword" 
  component={Changepassword}
/>
<Drawer.Screen 
  name="Teditprofile" 
  component={TEditprofile}

/>
<Drawer.Screen 
  name="Tchangepassword" 
  component={Tchangepassword}
/>
<Drawer.Screen 
  name="Report" 
  component={Report}
/>
<Drawer.Screen 
  name="Poilicy" 
  component={Policy}
/>
<Drawer.Screen 
  name="Contact" 
  component={Contact}
/>

    </Drawer.Navigator>
  );
};

export default Drawernavigation;
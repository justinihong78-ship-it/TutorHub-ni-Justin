import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity,Modal,Alert,ScrollView } from 'react-native';
import SessionCard from './src/components/SessionCard';
import { sessions } from './src/data/sessions';
import { TutorSession } from './src/types/tutoring';
import { supabase } from './src/lib/supabase';
import LoginScreen from './src/screens/LoginScreen';
import { Session } from '@supabase/supabase-js';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as ImagePicker from 'expo-image-picker';
import { Image, KeyboardAvoidingView, Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTutorStore } from './src/store/useTutorStore';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import RegisterScreen from './src/RegisterScreen';  
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  
} from '@tanstack/react-query';
function getDistanceInMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const R = 6371000;
  const rad = Math.PI / 180;

  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) *
    Math.cos(lat2 * rad) *
    Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(
    Math.sqrt(a),
    Math.sqrt(1 - a)
  );
}
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
async function prepareNotifications() {
  const { status } =
    await Notifications.requestPermissionsAsync();

  return status === 'granted';
}
  
async function scheduleSessionReminder(
  subject: string,
  room: string,
  sessionDate: Date,
  sessionId: number,
  userId: string
) {
  const allowed = await prepareNotifications();

  if (!allowed) return null;

  const reminderDate = new Date(sessionDate.getTime() - 15 * 60 * 1000);

  if (reminderDate.getTime() <= Date.now()) {
    return null;
  }

  return await Notifications.scheduleNotificationAsync({
  identifier: `reminder-${userId}-${sessionId}`,
  content: {
      title: 'TutorHub Session Reminder',
      body: `${subject} starts in 15 minutes at ${room}.`,
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
    },
  });
}
function getNextSessionDate(day: string, time: string) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const now = new Date();
  const targetDay = days.indexOf(day);
  const [hours, minutes] = time.split(':').map(Number);

  const date = new Date(now);

  const daysUntil = (targetDay - now.getDay() + 7) % 7;

  date.setDate(now.getDate() + daysUntil);
  date.setHours(hours, minutes, 0, 0);

  if (date.getTime() <= now.getTime()) {
    date.setDate(date.getDate() + 7);
  }

  return date;
}
const queryClient = new QueryClient();
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NavigationContainer>
          <TutorHubApp />
        </NavigationContainer>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function TutorHubApp() {
  const { session, authLoading } = useAuth();
  const { search, setSearch } = useTutorStore();
  
  const [sessionList, setSessionList] = useState(sessions);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const {
  bookedIds,
  setBookedIds,
  checkedInIds,
  setCheckedInIds,
} = useTutorStore();
  const [bookingTopics, setBookingTopics] =
  useState<Record<number, string>>({});
  
useEffect(() => {
  let active = true;
  setProfilePhoto(null);

  const loadProfilePhoto = async () => {
    if (!session?.user.id) return;

    try {
      const savedPhoto = await AsyncStorage.getItem(
        `profilePhoto-${session.user.id}`
      );

      if (active) {
        setProfilePhoto(savedPhoto);
      }
    } catch (error) {
      console.log('Profile photo loading error:', error);
    }
  };

  loadProfilePhoto();

  return () => {
    active = false;
  };
}, [session?.user.id]);


const saveProfilePhoto = async (uri: string) => {
  if (!session?.user.id) return;

  try {
    const source = new File(uri);
    const destination = new File(
      Paths.document,
      `profile-${session.user.id}-${Date.now()}.jpg`
    );

    source.copy(destination);

    await AsyncStorage.setItem(
      `profilePhoto-${session.user.id}`,
      destination.uri
    );

    setProfilePhoto(destination.uri);
  } catch (error) {
    Alert.alert('Error', 'Unable to save profile photo.');
  }
};


  const takePhoto = async () => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    Alert.alert('Permission Required', 'Please allow camera access.');
    return;
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });

  if (!result.canceled) {
    await saveProfilePhoto(result.assets[0].uri);
  }
};

const choosePhoto = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });

  if (!result.canceled) {
    await saveProfilePhoto(result.assets[0].uri);
  }
};


  const sessionsQuery = useQuery({
  queryKey: ['sessions', session?.user.id],
  queryFn: async () => {
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .order('id', { ascending: true });

    if (error) throw error;

    return data as TutorSession[];
  },
  enabled: !!session?.user.id,
});

useEffect(() => {
  if (sessionsQuery.data) {
    setSessionList(sessionsQuery.data);
  }
}, [sessionsQuery.data]);

const loadSessions = async () => {
  await sessionsQuery.refetch();
};


  const [selectedSession, setSelectedSession] =
  useState<TutorSession | null>(null);
  const [topic, setTopic] = useState('');
const [topicError, setTopicError] = useState('');
  const [category, setCategory] = useState('All');

const [selectedDay, setSelectedDay] = useState('All Days');

const filteredSessions = sessionList.filter((session) => {
  const matchesSearch =
    session.subject.toLowerCase().includes(search.toLowerCase()) ||
    session.tutor.toLowerCase().includes(search.toLowerCase());

  const matchesCategory =
    category === 'All' || session.category === category;

 const matchesDay =
  selectedDay === 'All Days' ||
  session.day.slice(0, 3).toLowerCase() ===
    selectedDay.slice(0, 3).toLowerCase();
  return matchesSearch && matchesCategory && matchesDay;
});
const bookingsQuery = useQuery({
  queryKey: ['bookings', session?.user.id],
  queryFn: async () => {
    if (!session?.user.id) return [];

    const { data, error } = await supabase
      .from('bookings')
      .select('session_id, checked_in, topic')
      .eq('user_id', session.user.id);

    if (error) throw error;

    return data;
  },
  enabled: !!session?.user.id,
});

useEffect(() => {
  const data = session?.user.id
    ? bookingsQuery.data ?? []
    : [];

  setBookedIds(
    data.map((item) => Number(item.session_id))
  );

  setCheckedInIds(
    data
      .filter((item) => item.checked_in === true)
      .map((item) => Number(item.session_id))
  );

  const topics: Record<number, string> = {};

  data.forEach((item) => {
    topics[Number(item.session_id)] = item.topic || '';
  });

  setBookingTopics(topics);
}, [bookingsQuery.data, session?.user.id]);

const loadBookings = async () => {
  if (!session?.user.id) return;
  await bookingsQuery.refetch();
};


const cancelBooking = async (sessionId: number) => {
  if (!session?.user) return;

  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('user_id', session.user.id)
    .eq('session_id', sessionId);

  if (error) {
    Alert.alert('Error', error.message);
    return;
  }
try {
  await Notifications.cancelScheduledNotificationAsync(
    `reminder-${session.user.id}-${sessionId}`
  );
} catch (error) {
  console.log('Reminder cancellation error:', error);
}
  await loadBookings();
await loadSessions();
  Alert.alert(
    'Booking Cancelled',
    'Your booking has been cancelled.'
  );
};
const checkInSession = async (item: TutorSession) => {
  try {
    const { status } =
      await Location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert(
        'Permission Denied',
        'Please enable location permission.'
      );
      return;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const distance = getDistanceInMeters(
      location.coords.latitude,
      location.coords.longitude,
      item.lat,
      item.lng
    );

    if (distance > 200) {
      Alert.alert(
        'Check-in Denied',
        `You are ${Math.round(distance)} meters away.`
      );
      return;
    }

    if (!session?.user) return;

const { data, error } = await supabase.rpc(
  'gps_check_in',
  {
    p_session_id: Number(item.id),
    p_lat: location.coords.latitude,
    p_lng: location.coords.longitude,
  }
);

if (error || data !== true) {
  Alert.alert(
    'Check-in Failed',
    error?.message || 'Booking could not be updated.'
  );
  return;
}
await loadBookings();
Alert.alert(
  'Check-in Successful!',
  'Your attendance has been recorded.'
);
  } catch (error) {
    Alert.alert(
      'Location Error',
      'Unable to get your location.'
    );
  }
};
const bookSession = async () => {
  if (!selectedSession || selectedSession.seats <= 0 || !session) {
    return;
  }
if (bookedIds.includes(Number(selectedSession.id))) {
  Alert.alert(
    'Already Booked',
    'You have already booked this session.'
  );
  return;
}
if (!topic.trim()) {
  setTopicError('Please enter a topic.');
  return;
}
  const studentId = session.user.user_metadata?.student_id;

  if (!studentId || !/^\d{10}$/.test(studentId)) {
    Alert.alert('Student ID required', 'Please provide a valid 10-digit student ID.');
    return;
  }

  const { error } = await supabase
    .from('bookings')
    .insert({
      user_id: session.user.id,
      session_id: selectedSession.id,
      student_id: studentId,
      topic: topic.trim(),
    });

  if (error) {
    Alert.alert('Booking Failed', error.message);
    return;
  }

await loadSessions();

try {
  const sessionDate = getNextSessionDate(
    selectedSession.day,
    selectedSession.start_time
  );

  await scheduleSessionReminder(
  selectedSession.subject,
  selectedSession.room,
  sessionDate,
  Number(selectedSession.id),
  session.user.id
);
} catch (error) {
  console.log('Reminder error:', error);
}
  Alert.alert(
    'Booking Successful!',
    `You have booked ${selectedSession.subject}.`
  );
setTopic('');
setTopicError('');
  setSelectedSession(null);
};
const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    Alert.alert('Logout Error', error.message);
  }
};
if (authLoading) {
  return (
    <View style={styles.container}>
      <Text>Loading TutorHub...</Text>
    </View>
  );
}

if (!session) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />

      <Stack.Screen name="Register">
        {({ navigation }) => (
          <RegisterScreen onBack={() => navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Tab.Navigator
  screenOptions={({ route }) => ({
    headerShown: false,
    tabBarActiveTintColor: '#312E81',
    tabBarInactiveTintColor: '#64748B',
    tabBarLabelStyle: {
      fontSize: 12,
      fontWeight: 'bold',
    },
    tabBarIcon: ({ color, size }) => (
      <Ionicons
        name={
          route.name === 'Sessions'
            ? 'book-outline'
            : route.name === 'Bookings'
            ? 'calendar-outline'
            : 'person-outline'
        }
        size={size}
        color={color}
      />
    ),
  })}
>
<Tab.Screen name="Sessions">
  {() => (
    <View style={{ flex: 1 }}>
      <Text style={styles.title}>TutorHub</Text>
      <TouchableOpacity onPress={handleLogout}>
  <Text style={{
    color: '#DC2626',
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 10
  }}>
    Log out
  </Text>
</TouchableOpacity>

      <Text style={styles.subtitle}>
        Find your next learning session
      </Text>
<TextInput
  style={styles.search}
  placeholder="Search subjects or tutors..."
  value={search}
  onChangeText={setSearch}
/>
<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  contentContainerStyle={[
  styles.categories,
  { alignItems: 'center', paddingVertical: 4 }
]}
  style={{ flexGrow: 0, flexShrink: 0 }}
>
  {['All', 'Programming', 'Math', 'Networking', 'Database', 'Web'].map((item) => (
    <TouchableOpacity
      key={item}
      style={[
        styles.categoryButton,
        category === item && styles.activeCategory,
      ]}
      onPress={() => setCategory(item)}
    >
      <Text
        style={{
          color: category === item ? '#FFFFFF' : '#475569',
        }}
      >
        {item}
      </Text>
    </TouchableOpacity>
  ))}
</ScrollView>
<Text style={{
  fontWeight: 'bold',
  color: '#334155',
  marginTop: 10,
  marginBottom: 8,
}}>
  Filter by Day
</Text>

<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  style={{ flexGrow: 0, flexShrink: 0, marginBottom: 12 }}
>
  {['All Days', 'Monday', 'Tuesday', 'Wednesday',
    'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
    <TouchableOpacity
      key={day}
      onPress={() => setSelectedDay(day)}
      style={{
        backgroundColor: selectedDay === day
          ? '#312E81'
          : '#E0E7FF',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 8,
      }}
    >
      <Text style={{
        color: selectedDay === day ? '#FFFFFF' : '#312E81',
        fontWeight: 'bold',
      }}>
        {day}
      </Text>
    </TouchableOpacity>
  ))}
</ScrollView>
      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
  <TouchableOpacity
    onPress={() => setSelectedSession(item)}
    activeOpacity={0.8}
  >
    <SessionCard session={item} />
    
  </TouchableOpacity>
)}
 />
</View>
)}
</Tab.Screen>   
  <Tab.Screen name="Bookings">
  {() => (
    <View style={{
      flex: 1,
      padding: 20,
      backgroundColor: '#F8FAFC',
    }}>
      <Text style={styles.title}>My Bookings</Text>

      <Text style={{ color: '#64748B', marginBottom: 16 }}>
        Manage your tutoring sessions
      </Text>

      <View style={{
        backgroundColor: '#312E81',
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
      }}>
        <Text style={{ color: '#C7D2FE', fontSize: 14 }}>
          Total Bookings
        </Text>

        <Text style={{
          color: '#FFFFFF',
          fontSize: 32,
          fontWeight: 'bold',
        }}>
          {bookedIds.length}
        </Text>

        <Text style={{ color: '#E0E7FF', marginTop: 5 }}>
          Checked In: {checkedInIds.length}
        </Text>
      </View>

      <FlatList
        showsVerticalScrollIndicator={false}
        data={sessionList.filter((item) =>
          bookedIds.includes(Number(item.id))
        )}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            padding: 14,
            marginBottom: 18,
            elevation: 2,
          }}>
            <SessionCard session={item} />

            <View style={{
              backgroundColor: '#EEF2FF',
              padding: 14,
              borderRadius: 12,
              marginBottom: 12,
            }}>
              <Text style={{
                color: '#312E81',
                fontWeight: 'bold',
              }}>
                Requested Topic
              </Text>

              <Text style={{
                color: '#475569',
                marginTop: 6,
              }}>
                {bookingTopics[Number(item.id)] || 'No topic provided'}
              </Text>
            </View>

            <TouchableOpacity
              disabled={checkedInIds.includes(Number(item.id))}
              onPress={() => checkInSession(item)}
              style={{
                backgroundColor: checkedInIds.includes(Number(item.id))
                  ? '#15803D'
                  : '#0F766E',
                padding: 14,
                borderRadius: 12,
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={{
                color: '#FFFFFF',
                fontWeight: 'bold',
              }}>
                {checkedInIds.includes(Number(item.id))
                  ? '✓ Checked In'
                  : '📍 GPS Check In'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  'Cancel Booking',
                  'Are you sure you want to cancel?',
                  [
                    { text: 'No', style: 'cancel' },
                    {
                      text: 'Yes',
                      style: 'destructive',
                      onPress: () => cancelBooking(Number(item.id)),
                    },
                  ]
                )
              }
              style={{
                backgroundColor: '#FEE2E2',
                padding: 14,
                borderRadius: 12,
                alignItems: 'center',
              }}
            >
              <Text style={{
                color: '#DC2626',
                fontWeight: 'bold',
              }}>
                Cancel Booking
              </Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            padding: 30,
            alignItems: 'center',
          }}>
            <Text style={{ fontSize: 45 }}>📚</Text>

            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: '#312E81',
              marginTop: 12,
            }}>
              No bookings yet
            </Text>

            <Text style={{
              color: '#64748B',
              textAlign: 'center',
              marginTop: 8,
            }}>
              Explore available sessions and book your first tutoring session.
            </Text>
          </View>
        }
      />
    </View>
  )}
</Tab.Screen>

<Tab.Screen name="Profile">
  {() => (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#F8FAFC' }}
      contentContainerStyle={{ padding: 20 }}
    >
      <Text style={styles.title}>My Profile</Text>

      <Text style={{ color: '#64748B', marginBottom: 20 }}>
        Manage your personal information
      </Text>

      <View
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: 24,
          elevation: 3,
        }}
      >
        {profilePhoto ? (
          <Image
            source={{ uri: profilePhoto }}
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              alignSelf: 'center',
            }}
          />
        ) : (
          <View
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: '#E0E7FF',
              alignSelf: 'center',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 48 }}>👤</Text>
          </View>
        )}

        <Text
          style={{
            fontSize: 22,
            fontWeight: 'bold',
            textAlign: 'center',
            marginTop: 16,
            color: '#312E81',
          }}
        >
          Student Profile
        </Text>

        <Text
          style={{
            textAlign: 'center',
            color: '#64748B',
            marginTop: 6,
          }}
        >
          {session?.user.email}
        </Text>

        <Text
          style={{
            textAlign: 'center',
            marginTop: 8,
            color: '#475569',
          }}
        >
          Student ID: {session?.user.user_metadata?.student_id || 'Not provided'}
        </Text>

        <TouchableOpacity
          onPress={takePhoto}
          style={{
            backgroundColor: '#312E81',
            padding: 15,
            borderRadius: 12,
            marginTop: 24,
          }}
        >
          <Text style={{
            color: 'white',
            textAlign: 'center',
            fontWeight: 'bold',
          }}>
            📷 Take Photo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={choosePhoto}
          style={{
            backgroundColor: '#EEF2FF',
            padding: 15,
            borderRadius: 12,
            marginTop: 12,
          }}
        >
          <Text style={{
            color: '#312E81',
            textAlign: 'center',
            fontWeight: 'bold',
          }}>
            🖼️ Choose from Gallery
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={handleLogout}
        style={{
          backgroundColor: '#FEE2E2',
          padding: 16,
          borderRadius: 12,
          marginTop: 24,
        }}
      >
        <Text style={{
          color: '#DC2626',
          fontWeight: 'bold',
          textAlign: 'center',
        }}>
          Log out
        </Text>
      </TouchableOpacity>
    </ScrollView>
  )}
</Tab.Screen>
      </Tab.Navigator>
      <Modal
  visible={selectedSession !== null}
  animationType="slide"
  transparent={true}
  onRequestClose={() => setSelectedSession(null)}
>
  <KeyboardAvoidingView
  style={styles.modalOverlay}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
>
    <ScrollView
  style={[styles.modalContent, { maxHeight: '85%' }]}
  keyboardShouldPersistTaps="handled"
  showsVerticalScrollIndicator={false}
>
      <Text style={styles.modalTitle}>
        {selectedSession?.subject}
      </Text>

      <Text>Tutor: {selectedSession?.tutor}</Text>
      <Text>Category: {selectedSession?.category}</Text>
      <Text>Description: {selectedSession?.description}</Text>
      <Text>Day: {selectedSession?.day}</Text>
      <Text>
        Time: {selectedSession?.start_time} - {selectedSession?.end_time}
      </Text>
      <Text>Room: {selectedSession?.room}</Text>
      <Text>Available seats: {selectedSession?.seats}</Text>
      <Text style={{ fontWeight: 'bold', marginTop: 15 }}>
  Topic to discuss
</Text>

<TextInput
  placeholder="Enter your topic..."
  value={topic}
  onChangeText={(text) => {
    setTopic(text);
    setTopicError('');
  }}
  style={{
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
  }}
/>

{topicError ? (
  <Text style={{ color: 'red' }}>{topicError}</Text>
) : null}
      <TouchableOpacity
  style={styles.bookButton}
  onPress={bookSession}
  disabled={!selectedSession || selectedSession.seats <= 0}
>
  <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
    {selectedSession?.seats === 0
      ? 'Fully Booked'
      : 'Book Session'}
  </Text>
</TouchableOpacity>

      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => setSelectedSession(null)}
      >
        <Text style={{ color: '#FFFFFF' }}>Close</Text>
      </TouchableOpacity>
    </ScrollView>
  </KeyboardAvoidingView>
</Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
  flexDirection: 'row',
  backgroundColor: '#FFFFFF',
  borderTopWidth: 1,
  borderTopColor: '#E5E7EB',
  paddingVertical: 16,
},
navItem: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
},
navText: {
  fontSize: 14,
  color: '#6B7280',
  fontWeight: '600',
},
activeNavText: {
  color: '#21165D',
  fontWeight: 'bold',
},
  bookButton: {
  backgroundColor: '#16A34A',
  padding: 14,
  borderRadius: 12,
  alignItems: 'center',
  marginTop: 15,
},
  modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.5)',
  justifyContent: 'center',
  padding: 20,
},
modalContent: {
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  padding: 24,
  gap: 10,
},
modalTitle: {
  fontSize: 24,
  fontWeight: 'bold',
  color: '#0F172A',
  marginBottom: 10,
},
closeButton: {
  backgroundColor: '#2563EB',
  padding: 14,
  borderRadius: 12,
  alignItems: 'center',
  marginTop: 15,
},
  categories: {
  flexDirection: 'row',
  gap: 8,
  marginBottom: 16,
},
categoryButton: {
  backgroundColor: '#FFFFFF',
  paddingHorizontal: 14,
  paddingVertical: 10,
  borderRadius: 20,
},
activeCategory: {
  backgroundColor: '#2563EB',
},
  search: {
  backgroundColor: '#FFFFFF',
  padding: 14,
  borderRadius: 12,
  fontSize: 15,
  marginBottom: 16,
  borderWidth: 1,
  borderColor: '#CBD5E1',
},
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    marginBottom: 24,
  },
});

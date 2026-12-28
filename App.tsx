import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity,Modal,Alert,ScrollView } from 'react-native';
import SessionCard from './src/components/SessionCard';
import { sessions } from './src/data/sessions';
import { TutorSession } from './src/types/tutoring';
export default function App() {
  const [search, setSearch] = useState('');
  const [sessionList, setSessionList] = useState(sessions);
  const [isLoaded, setIsLoaded] = useState(false);

useEffect(() => {
  const loadSessions = async () => {
    try {
      const savedSessions = await AsyncStorage.getItem(
        'tutorhub_sessions'
      );

      if (savedSessions !== null) {
        const storedSessions: TutorSession[] =
  JSON.parse(savedSessions);

setSessionList(
  sessions.map((session) => {
    const saved = storedSessions.find(
      (item) => item.id === session.id
    );

    return saved
      ? { ...session, seats: saved.seats }
      : session;
  })
);
      }

      setIsLoaded(true);
    } catch (error) {
      console.log('Error loading sessions:', error);
    }
  };

  loadSessions();
}, []);
useEffect(() => {
  if (!isLoaded) return;

  const saveSessions = async () => {
    try {
      await AsyncStorage.setItem(
        'tutorhub_sessions',
        JSON.stringify(sessionList)
      );
    } catch (error) {
      console.log('Error saving sessions:', error);
    }
  };

  saveSessions();
}, [sessionList, isLoaded]);
  const [selectedSession, setSelectedSession] =
  useState<TutorSession | null>(null);
  const [category, setCategory] = useState('All');

const filteredSessions = sessionList.filter((session) => {
  const matchesSearch =
    session.subject.toLowerCase().includes(search.toLowerCase()) ||
    session.tutor.toLowerCase().includes(search.toLowerCase());

  const matchesCategory =
    category === 'All' || session.category === category;

  return matchesSearch && matchesCategory;
});
const bookSession = () => {
  if (!selectedSession || selectedSession.seats <= 0) {
    return;
  }

  setSessionList((previous) =>
    previous.map((session) =>
      session.id === selectedSession.id
        ? { ...session, seats: Math.max(0, session.seats - 1) }
        : session
    )
  );
Alert.alert(
  'Booking Successful!',
  `You have booked ${selectedSession.subject}.`
);
  setSelectedSession(null);
};
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <Text style={styles.title}>TutorHub</Text>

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
      <Modal
  visible={selectedSession !== null}
  animationType="slide"
  transparent={true}
  onRequestClose={() => setSelectedSession(null)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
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
    </View>
  </View>
</Modal>
    </View>
  );
}

const styles = StyleSheet.create({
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

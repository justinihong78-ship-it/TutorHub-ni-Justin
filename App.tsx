import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import SessionCard from './src/components/SessionCard';
import { sessions } from './src/data/sessions';

export default function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

const filteredSessions = sessions.filter((session) => {
  const matchesSearch =
    session.subject.toLowerCase().includes(search.toLowerCase()) ||
    session.tutor.toLowerCase().includes(search.toLowerCase());

  const matchesCategory =
    category === 'All' || session.category === category;

  return matchesSearch && matchesCategory;
});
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
<View style={styles.categories}>
  {['All', 'Programming', 'Math'].map((item) => (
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
</View>
      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <SessionCard session={item} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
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

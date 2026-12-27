import { View, Text, StyleSheet } from 'react-native';
import { TutorSession } from '../types/tutoring';

type Props = {
  session: TutorSession;
};

export default function SessionCard({ session }: Props) {
  return (
    <View style={styles.card}>
      <Text style={{ color: session.color }}>
        {session.category}
      </Text>

      <Text style={styles.title}>
        {session.subject}
      </Text>

      <Text style={styles.info}>
        {session.tutor}
      </Text>

      <Text style={styles.info}>
        {session.day} | {session.start_time} - {session.end_time}
      </Text>

      <Text style={styles.info}>
        {session.room}
      </Text>

      <Text style={styles.seats}>
        {session.seats} seats left
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginVertical: 8,
  },
  info: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 5,
  },
  seats: {
    color: '#16A34A',
    fontWeight: 'bold',
    marginTop: 8,
  },
});
import { TutorSession } from '../types/tutoring';

export const sessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz, BSIT 4',
    category: 'Programming',
    description: 'Linked lists, stacks, queues, and trees, with worked exercises.',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'ICT Building, Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
  },
  {
  id: 2,
  subject: 'Calculus 1',
  tutor: 'Sample Tutor',
  category: 'Math',
  description: 'Limits and derivatives.',
  day: 'Tue',
  start_time: '10:00',
  end_time: '11:30',
  room: 'Room 101',
  lat: 8.4542,
  lng: 124.6319,
  seats: 6,
  color: '#16A34A',
},
];
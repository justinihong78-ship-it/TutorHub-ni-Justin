import { useState } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase } from '../lib/supabase';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

export default function LoginScreen({
  navigation,
}: {
  navigation: NativeStackNavigationProp<{
    Login: undefined;
    Register: undefined;
  }, 'Login'>;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

const handleLogin = async () => {
  setErrorMessage('');

  if (!email.trim() || !password) {
    setErrorMessage('Please enter your email and password.');
    return;
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password: password,
  });

  if (error) {
    setErrorMessage(error.message);
  }
};
const handleRegister = async () => {
  setErrorMessage('');

  if (!email.trim() || password.length < 6) {
    setErrorMessage(
      'Enter a valid email and at least 6 password characters.'
    );
    return;
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password: password,
  });

  if (error) {
    setErrorMessage(error.message);
  } else if (!data.session) {
    setErrorMessage('Check your email to confirm your account.');
  }
};

  return (
    <View style={styles.container}>
  <Text style={styles.title}>TutorHub</Text>
  <Text style={styles.subtitle}>
    Sign in to book a peer tutor.
  </Text>
      <Text style={styles.label}>Email</Text>
      <TextInput
      style={styles.input}
        placeholder="you@ustp.edu.ph"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
      style={styles.input}
        placeholder="Enter password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
{errorMessage !== '' && (
  <Text style={{ color: '#DC2626', marginBottom: 10 }}>
    {errorMessage}
  </Text>
)}
      <TouchableOpacity
  style={styles.loginButton}
  onPress={handleLogin}
>
  <Text style={styles.loginText}>Log in</Text>
</TouchableOpacity>

     <TouchableOpacity onPress={() => navigation.navigate('Register')}>
  <Text style={styles.registerText}>
    New here? Create an account
  </Text>
</TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#21165D',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 6,
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#111827',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
    color: '#111827',
  },
  loginButton: {
    backgroundColor: '#21165D',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  loginText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  registerText: {
    color: '#21165D',
    textAlign: 'center',
    fontWeight: '600',
    marginTop: 20,
  },
});
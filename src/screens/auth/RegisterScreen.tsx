import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  SafeAreaView,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../store/slices/authSlice';
import { AppDispatch, RootState } from '../../store/store';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';

const BUSINESS_TYPES = [
  { label: 'Coffee Shop', value: 'COFFEE_SHOP' },
  { label: 'Restaurant', value: 'RESTAURANT' },
  { label: 'Retail Store', value: 'RETAIL' },
  { label: 'Fast Food', value: 'FAST_FOOD' },
  { label: 'Bakery', value: 'BAKERY' },
  { label: 'Other', value: 'OTHER' },
];

export const RegisterScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('COFFEE_SHOP');
  const [showBusinessTypes, setShowBusinessTypes] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!firstName.trim()) errors.firstName = 'First name is required';
    if (!lastName.trim()) errors.lastName = 'Last name is required';

    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!businessName.trim()) errors.businessName = 'Business name is required';

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      const result = await dispatch(
        register({
          email,
          password,
          firstName,
          lastName,
          businessName,
          businessType,
        })
      ).unwrap();
      // Navigation will be handled by auth navigation flow
    } catch (err) {
      Alert.alert('Registration Failed', error || 'Please try again');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Set up your business</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Personal Information */}
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <TextInput
            label="First Name"
            placeholder="John"
            value={firstName}
            onChangeText={setFirstName}
            error={validationErrors.firstName}
          />

          <TextInput
            label="Last Name"
            placeholder="Doe"
            value={lastName}
            onChangeText={setLastName}
            error={validationErrors.lastName}
          />

          <TextInput
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            error={validationErrors.email}
          />

          {/* Business Information */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Business Information</Text>

          <TextInput
            label="Business Name"
            placeholder="Your Business Name"
            value={businessName}
            onChangeText={setBusinessName}
            error={validationErrors.businessName}
          />

          {/* Business Type Dropdown */}
          <View style={styles.dropdownContainer}>
            <Text style={styles.label}>Business Type</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowBusinessTypes(!showBusinessTypes)}
            >
              <Text style={styles.dropdownText}>
                {BUSINESS_TYPES.find((t) => t.value === businessType)?.label}
              </Text>
              <Text style={styles.dropdownArrow}>
                {showBusinessTypes ? '▼' : '▶'}
              </Text>
            </TouchableOpacity>

            {showBusinessTypes && (
              <View style={styles.dropdownMenu}>
                {BUSINESS_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={styles.dropdownMenuItem}
                    onPress={() => {
                      setBusinessType(type.value);
                      setShowBusinessTypes(false);
                    }}
                  >
                    <Text style={styles.dropdownMenuItemText}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Password Information */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Security</Text>

          <TextInput
            label="Password"
            placeholder="At least 8 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={validationErrors.password}
          />

          <TextInput
            label="Confirm Password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            error={validationErrors.confirmPassword}
          />

          {/* Register Button */}
          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            style={styles.registerButton}
          />
        </View>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <Button
            title="Sign In"
            onPress={() => navigation.navigate('Login')}
            variant="secondary"
            textStyle={styles.loginButtonText}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2E7D32',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  form: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 12,
  },
  dropdownContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  dropdownText: {
    fontSize: 14,
    color: '#333',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#999',
  },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: '#fff',
    marginTop: -1,
  },
  dropdownMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dropdownMenuItemText: {
    fontSize: 14,
    color: '#333',
  },
  registerButton: {
    marginTop: 24,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  loginText: {
    fontSize: 14,
    color: '#666',
  },
  loginButtonText: {
    color: '#2E7D32',
    fontSize: 14,
  },
});

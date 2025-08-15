import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';

const colors = {
  primary: '#1e40af',
  secondary: '#3b82f6',
  accent: '#0066cc',
  background: '#fafafa',
  surface: '#ffffff',
  text: '#1e293b',
  textSecondary: '#64748b',
  textMuted: '#94a3b8',
  error: '#ef4444',
  success: '#10b981',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
};

interface BiometricAuthProps {
  onAuthSuccess: () => void;
  onAuthFailure: () => void;
  isVisible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
}

export const BiometricAuth: React.FC<BiometricAuthProps> = ({
  onAuthSuccess,
  onAuthFailure,
  isVisible,
  onClose,
  title = 'Secure Authentication',
  subtitle = 'Please authenticate to continue',
}) => {
  const [isSupported, setIsSupported] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      setIsSupported(compatible && enrolled);
      
      if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        setBiometricType('Face ID');
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        setBiometricType('Touch ID');
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        setBiometricType('Iris Scanner');
      } else {
        setBiometricType('Biometric');
      }
    } catch (error) {
      console.log('Biometric check error:', error);
      setIsSupported(false);
    }
  };

  const authenticate = async () => {
    if (!isSupported) {
      Alert.alert(
        'Biometric Authentication Unavailable',
        'Your device does not support biometric authentication or no biometrics are enrolled.',
        [
          { text: 'OK', onPress: onAuthFailure }
        ]
      );
      return;
    }

    setIsAuthenticating(true);

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: `Authenticate with ${biometricType}`,
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: false,
      });

      setIsAuthenticating(false);

      if (result.success) {
        onAuthSuccess();
        onClose();
      } else {
        if (result.error === 'user_cancel') {
          // User cancelled, don't call failure callback
          onClose();
        } else {
          Alert.alert(
            'Authentication Failed',
            'Please try again or use an alternative authentication method.',
            [
              { text: 'Try Again', onPress: authenticate },
              { text: 'Cancel', onPress: onAuthFailure }
            ]
          );
        }
      }
    } catch (error) {
      setIsAuthenticating(false);
      Alert.alert('Error', 'An error occurred during authentication.');
      onAuthFailure();
    }
  };

  const getBiometricIcon = () => {
    switch (biometricType) {
      case 'Face ID':
        return 'scan';
      case 'Touch ID':
        return 'finger-print';
      case 'Iris Scanner':
        return 'eye';
      default:
        return 'shield-checkmark';
    }
  };

  return (
    <Modal
      visible={isVisible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons 
                name={getBiometricIcon()} 
                size={60} 
                color={colors.primary} 
              />
            </View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <View style={styles.content}>
            {isSupported ? (
              <>
                <Text style={styles.instructionText}>
                  Use {biometricType} to authenticate securely
                </Text>
                
                <TouchableOpacity
                  style={[
                    styles.authButton,
                    isAuthenticating && styles.authButtonDisabled
                  ]}
                  onPress={authenticate}
                  disabled={isAuthenticating}
                >
                  <Ionicons 
                    name={getBiometricIcon()} 
                    size={24} 
                    color={colors.surface} 
                  />
                  <Text style={styles.authButtonText}>
                    {isAuthenticating ? 'Authenticating...' : `Use ${biometricType}`}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.alternativeButton}
                  onPress={() => {
                    // Simulate passcode authentication
                    Alert.alert(
                      'Passcode Authentication',
                      'This would open the device passcode prompt.',
                      [
                        { text: 'Cancel' },
                        { text: 'Authenticate', onPress: onAuthSuccess }
                      ]
                    );
                  }}
                >
                  <Text style={styles.alternativeButtonText}>
                    Use Passcode Instead
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.errorText}>
                  Biometric authentication is not available on this device.
                </Text>
                <TouchableOpacity
                  style={styles.fallbackButton}
                  onPress={onAuthSuccess}
                >
                  <Text style={styles.fallbackButtonText}>
                    Continue Without Biometrics
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.securityNote}>
            <Ionicons name="shield-checkmark" size={16} color={colors.success} />
            <Text style={styles.securityNoteText}>
              Your biometric data is processed securely on your device
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Biometric Settings Component
export const BiometricSettings: React.FC<{
  onToggleBiometric: (enabled: boolean) => void;
  biometricEnabled: boolean;
}> = ({ onToggleBiometric, biometricEnabled }) => {
  const [isSupported, setIsSupported] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('');

  useEffect(() => {
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      setIsSupported(compatible && enrolled);
      
      if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        setBiometricType('Face ID');
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        setBiometricType('Touch ID');
      } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        setBiometricType('Iris Scanner');
      } else {
        setBiometricType('Biometric');
      }
    } catch (error) {
      console.log('Biometric check error:', error);
      setIsSupported(false);
    }
  };

  const toggleBiometric = async () => {
    if (!biometricEnabled && isSupported) {
      // Test authentication before enabling
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: `Enable ${biometricType} for secure access`,
          cancelLabel: 'Cancel',
        });

        if (result.success) {
          onToggleBiometric(true);
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to enable biometric authentication.');
      }
    } else {
      onToggleBiometric(!biometricEnabled);
    }
  };

  if (!isSupported) {
    return (
      <View style={styles.settingItem}>
        <View style={styles.settingLeft}>
          <Ionicons name="shield-outline" size={24} color={colors.textMuted} />
          <View style={styles.settingInfo}>
            <Text style={[styles.settingTitle, { color: colors.textMuted }]}>
              Biometric Authentication
            </Text>
            <Text style={styles.settingSubtitle}>
              Not available on this device
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <TouchableOpacity style={styles.settingItem} onPress={toggleBiometric}>
      <View style={styles.settingLeft}>
        <Ionicons 
          name={biometricEnabled ? "shield-checkmark" : "shield-outline"} 
          size={24} 
          color={biometricEnabled ? colors.success : colors.textSecondary} 
        />
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>
            {biometricType} Authentication
          </Text>
          <Text style={styles.settingSubtitle}>
            {biometricEnabled ? 'Enabled' : 'Tap to enable secure access'}
          </Text>
        </View>
      </View>
      <View style={[
        styles.toggle,
        biometricEnabled && styles.toggleEnabled
      ]}>
        <View style={[
          styles.toggleKnob,
          biometricEnabled && styles.toggleKnobEnabled
        ]} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  content: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  instructionText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 24,
  },
  authButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    width: '100%',
    justifyContent: 'center',
  },
  authButtonDisabled: {
    backgroundColor: colors.textMuted,
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
    marginLeft: 8,
  },
  alternativeButton: {
    paddingVertical: 12,
  },
  alternativeButtonText: {
    fontSize: 14,
    color: colors.accent,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
    marginBottom: 16,
  },
  fallbackButton: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  fallbackButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.surface,
  },
  footer: {
    width: '100%',
    marginBottom: 16,
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success + '10',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  securityNoteText: {
    fontSize: 12,
    color: colors.success,
    marginLeft: 6,
    flex: 1,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: 12,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingInfo: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    padding: 2,
    justifyContent: 'center',
  },
  toggleEnabled: {
    backgroundColor: colors.success,
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  toggleKnobEnabled: {
    transform: [{ translateX: 22 }],
  },
});
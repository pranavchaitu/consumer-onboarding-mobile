import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
// Note: For actual voice recognition, you would use @react-native-voice/voice
// This is a mock implementation for demonstration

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

interface VoiceInputProps {
  onResult: (text: string) => void;
  placeholder?: string;
  fieldName?: string;
  style?: any;
  disabled?: boolean;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({
  onResult,
  placeholder = 'Tap to speak',
  fieldName = 'field',
  style,
  disabled = false,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    if (isListening) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();
      return () => pulseAnimation.stop();
    }
  }, [isListening]);

  const startListening = async () => {
    if (disabled) return;

    try {
      setShowModal(true);
      setIsListening(true);
      setTranscribedText('');

      // Simulate voice recognition process
      // In real implementation, you would use @react-native-voice/voice
      setTimeout(() => {
        simulateVoiceRecognition();
      }, 1000);

    } catch (error) {
      Alert.alert('Error', 'Failed to start voice recognition');
      stopListening();
    }
  };

  const simulateVoiceRecognition = () => {
    setIsProcessing(true);
    
    // Mock voice recognition results based on field type
    const mockResults = {
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@email.com',
      phone: '555-123-4567',
      address: '123 Main Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      employerName: 'ABC Corporation',
      position: 'Software Engineer',
      monthlyIncome: '5000',
      default: 'Voice input recognized',
    };

    const result = mockResults[fieldName as keyof typeof mockResults] || mockResults.default;
    
    setTimeout(() => {
      setTranscribedText(result);
      setIsProcessing(false);
      setIsListening(false);
    }, 2000);
  };

  const stopListening = () => {
    setIsListening(false);
    setIsProcessing(false);
  };

  const confirmText = () => {
    onResult(transcribedText);
    setShowModal(false);
    setTranscribedText('');
  };

  const retryListening = () => {
    setTranscribedText('');
    startListening();
  };

  const speakText = (text: string) => {
    Speech.speak(text, {
      language: 'en-US',
      pitch: 1.0,
      rate: 0.8,
    });
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.voiceButton, style, disabled && styles.voiceButtonDisabled]}
        onPress={startListening}
        disabled={disabled}
      >
        <Ionicons 
          name="mic" 
          size={20} 
          color={disabled ? colors.textMuted : colors.primary} 
        />
        <Text 
          style={[
            styles.voiceButtonText,
            disabled && styles.voiceButtonTextDisabled,
          ]}
        >
          {placeholder}
        </Text>
      </TouchableOpacity>

      {/* Voice Recognition Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent
        onRequestClose={() => {
          stopListening();
          setShowModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Voice Input</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  stopListening();
                  setShowModal(false);
                }}
              >
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.voiceVisualizer}>
              {isListening && (
                <Animated.View
                  style={[
                    styles.microphoneIcon,
                    { transform: [{ scale: pulseAnim }] },
                  ]}
                >
                  <Ionicons name="mic" size={60} color={colors.primary} />
                </Animated.View>
              )}

              {isProcessing && (
                <View style={styles.processingContainer}>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={styles.processingText}>Processing speech...</Text>
                </View>
              )}

              {transcribedText && !isProcessing && !isListening && (
                <View style={styles.transcriptionContainer}>
                  <Ionicons name="checkmark-circle" size={60} color={colors.success} />
                  <Text style={styles.transcriptionText}>"{transcribedText}"</Text>
                </View>
              )}
            </View>

            <View style={styles.statusContainer}>
              {isListening && (
                <Text style={styles.statusText}>
                  Listening... Speak clearly into your device
                </Text>
              )}
              {isProcessing && (
                <Text style={styles.statusText}>
                  Converting speech to text...
                </Text>
              )}
              {transcribedText && !isProcessing && !isListening && (
                <View style={styles.actionContainer}>
                  <Text style={styles.statusText}>
                    Is this correct?
                  </Text>
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => speakText(transcribedText)}
                    >
                      <Ionicons name="volume-high" size={20} color={colors.accent} />
                      <Text style={styles.actionButtonText}>Read Back</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={retryListening}
                    >
                      <Ionicons name="refresh" size={20} color={colors.secondary} />
                      <Text style={styles.actionButtonText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {transcribedText && !isProcessing && !isListening && (
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={confirmText}
                >
                  <Text style={styles.confirmButtonText}>Use This Text</Text>
                </TouchableOpacity>
              </View>
            )}

            {isListening && (
              <TouchableOpacity
                style={styles.stopButton}
                onPress={stopListening}
              >
                <Ionicons name="stop" size={24} color={colors.surface} />
                <Text style={styles.stopButtonText}>Stop Listening</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

// Voice Commands Component for navigation and actions
export const VoiceCommands: React.FC<{
  onCommand: (command: string, data?: any) => void;
  isActive: boolean;
}> = ({ onCommand, isActive }) => {
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    if (!isActive) return;
    setIsListening(true);
    
    // Simulate listening for commands
    setTimeout(() => {
      const commands = [
        'next section',
        'previous section',
        'save progress',
        'upload document',
        'read current section',
        'what do I need here',
      ];
      
      const randomCommand = commands[Math.floor(Math.random() * commands.length)];
      onCommand(randomCommand);
      setIsListening(false);
    }, 2000);
  };

  return (
    <TouchableOpacity
      style={[
        styles.voiceCommandButton,
        isListening && styles.voiceCommandButtonActive,
        !isActive && styles.voiceCommandButtonDisabled,
      ]}
      onPress={startListening}
      disabled={!isActive}
    >
      <Ionicons 
        name={isListening ? "mic" : "mic-outline"} 
        size={24} 
        color={isActive ? colors.primary : colors.textMuted} 
      />
      {isListening && (
        <View style={styles.listeningIndicator}>
          <Text style={styles.listeningText}>Listening...</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 6,
  },
  voiceButtonDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.borderLight,
  },
  voiceButtonText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  voiceButtonTextDisabled: {
    color: colors.textMuted,
  },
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
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  voiceVisualizer: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  microphoneIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingContainer: {
    alignItems: 'center',
    gap: 12,
  },
  processingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  transcriptionContainer: {
    alignItems: 'center',
    gap: 12,
  },
  transcriptionText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: 16,
  },
  statusContainer: {
    minHeight: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  actionContainer: {
    alignItems: 'center',
    gap: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionButtonText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    color: colors.surface,
    fontWeight: '600',
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.error,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  stopButtonText: {
    fontSize: 16,
    color: colors.surface,
    fontWeight: '600',
  },
  voiceCommandButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  voiceCommandButtonActive: {
    backgroundColor: colors.primary,
  },
  voiceCommandButtonDisabled: {
    borderColor: colors.textMuted,
    backgroundColor: colors.background,
  },
  listeningIndicator: {
    position: 'absolute',
    bottom: -30,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  listeningText: {
    fontSize: 10,
    color: colors.surface,
    fontWeight: '500',
  },
});
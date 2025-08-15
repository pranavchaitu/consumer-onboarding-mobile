import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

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

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  type?: 'text' | 'quick-reply' | 'form-fill' | 'status-update';
  data?: any;
}

interface ChatbotProps {
  currentSection?: string;
  applicationData?: any;
  onFormDataUpdate?: (data: any) => void;
  onNavigationCommand?: (command: string) => void;
  isVisible: boolean;
  onClose: () => void;
}

export const Chatbot: React.FC<ChatbotProps> = ({
  currentSection = 'introduction',
  applicationData = {},
  onFormDataUpdate,
  onNavigationCommand,
  isVisible,
  onClose,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (isVisible && messages.length === 0) {
      // Initial greeting
      setTimeout(() => {
        addBotMessage(
          "👋 Hi! I'm your AI assistant. I'm here to help you with your mortgage application. You can ask me about:\n\n• Application status\n• Required documents\n• Form assistance\n• Next steps\n\nHow can I help you today?"
        );
      }, 500);
    }
  }, [isVisible]);

  const addBotMessage = (text: string, type: string = 'text', data?: any) => {
    const message: Message = {
      id: Date.now().toString(),
      text,
      isUser: false,
      timestamp: new Date(),
      type: type as any,
      data,
    };
    setMessages(prev => [...prev, message]);
  };

  const addUserMessage = (text: string) => {
    const message: Message = {
      id: Date.now().toString(),
      text,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, message]);
  };

  const processUserMessage = async (userInput: string) => {
    addUserMessage(userInput);
    setIsTyping(true);

    // Simulate AI processing delay
    setTimeout(() => {
      const response = generateBotResponse(userInput.toLowerCase());
      setIsTyping(false);
      
      if (response.action) {
        handleBotAction(response.action, response.data);
      }
      
      if (response.message) {
        addBotMessage(response.message, response.type, response.data);
      }
    }, 1000 + Math.random() * 1000);
  };

  const generateBotResponse = (input: string): any => {
    // Status-related queries
    if (input.includes('status') || input.includes('progress')) {
      return {
        message: `📊 Your application status:\n\n• Current Section: ${currentSection.charAt(0).toUpperCase() + currentSection.slice(1)}\n• Progress: ${calculateProgress()}%\n• Documents: ${getDocumentStatus()}\n• Next Step: ${getNextStep()}\n\nWould you like me to guide you through the next section?`,
        type: 'status-update',
      };
    }

    // Document-related queries
    if (input.includes('document') || input.includes('upload') || input.includes('paper')) {
      return {
        message: `📄 For the ${currentSection} section, you may need:\n\n${getRequiredDocuments()}\n\nI can help you understand what each document should contain. Which document would you like to know more about?`,
        type: 'quick-reply',
        data: ['Driver License', 'Pay Stub', 'Bank Statement', 'W-2 Form'],
      };
    }

    // Form filling assistance
    if (input.includes('fill') || input.includes('form') || input.includes('help me')) {
      return {
        message: "✏️ I can help you fill out the form through our conversation! Let me ask you the questions and I'll populate the fields for you.\n\nWould you like to start with the current section?",
        type: 'form-fill',
        action: 'start-form-filling',
      };
    }

    // Navigation commands
    if (input.includes('next') || input.includes('continue')) {
      return {
        message: "➡️ Moving to the next section...",
        action: 'navigate',
        data: 'next',
      };
    }

    if (input.includes('back') || input.includes('previous')) {
      return {
        message: "⬅️ Going back to the previous section...",
        action: 'navigate',
        data: 'previous',
      };
    }

    // Specific field help
    if (input.includes('income') || input.includes('salary')) {
      return {
        message: "💰 For income information:\n\n• Include your gross monthly income (before taxes)\n• Add overtime, bonuses, and commissions\n• Include all income sources\n• Use your most recent pay stub for accuracy\n\nWould you like me to help you calculate your total monthly income?",
      };
    }

    if (input.includes('employment') || input.includes('job')) {
      return {
        message: "💼 Employment information needed:\n\n• Current employer name and address\n• Your job title/position\n• Start date of employment\n• Work phone number\n• Length of employment\n\nDo you have multiple jobs or sources of employment?",
      };
    }

    // Error resolution
    if (input.includes('error') || input.includes('problem') || input.includes('stuck')) {
      return {
        message: "🔧 I'm here to help resolve any issues!\n\nCommon solutions:\n• Check all required fields are filled\n• Ensure phone numbers are in correct format\n• Verify email address is valid\n• Make sure dates are realistic\n\nWhat specific error are you encountering?",
      };
    }

    // Default responses with contextual help
    const contextualHelp = getContextualHelp(currentSection);
    
    return {
      message: `I understand you're asking about "${input}". ${contextualHelp}\n\nYou can also ask me:\n• "What's my status?"\n• "What documents do I need?"\n• "Help me fill the form"\n• "Next section"\n\nWhat would you like to know?`,
    };
  };

  const handleBotAction = (action: string, data?: any) => {
    switch (action) {
      case 'navigate':
        if (onNavigationCommand) {
          onNavigationCommand(data);
        }
        break;
      case 'start-form-filling':
        startFormFilling();
        break;
      default:
        break;
    }
  };

  const startFormFilling = () => {
    // Start conversational form filling based on current section
    const sectionQuestions = getFormQuestions(currentSection);
    if (sectionQuestions.length > 0) {
      setTimeout(() => {
        addBotMessage(`Let's fill out the ${currentSection} section together! ${sectionQuestions[0]}`);
      }, 1000);
    }
  };

  const getFormQuestions = (section: string): string[] => {
    const questions: { [key: string]: string[] } = {
      personalInfo: [
        "What's your first name?",
        "What's your last name?", 
        "What's your email address?",
        "What's your date of birth?",
      ],
      contactInfo: [
        "What's your home phone number?",
        "What's your cell phone number?",
        "What's your preferred contact method?",
      ],
      employmentHistory: [
        "What's your current employer's name?",
        "What's your job title?",
        "When did you start working there?",
        "What's your monthly income?",
      ],
      // Add more sections as needed
    };
    
    return questions[section] || [];
  };

  const calculateProgress = (): number => {
    const sections = ['introduction', 'personalInfo', 'contactInfo', 'addressHistory', 'employment', 'otherIncome', 'declarations', 'demographics', 'dependents', 'review'];
    const currentIndex = sections.indexOf(currentSection);
    return Math.round(((currentIndex + 1) / sections.length) * 100);
  };

  const getDocumentStatus = (): string => {
    // Mock document status based on application data
    return "3 uploaded, 2 pending";
  };

  const getNextStep = (): string => {
    const nextSteps: { [key: string]: string } = {
      introduction: "Complete personal information",
      personalInfo: "Add contact information", 
      contactInfo: "Provide address history",
      addressHistory: "Enter employment details",
      employment: "Add income information",
      otherIncome: "Complete declarations",
      declarations: "Provide demographics (optional)",
      demographics: "Add dependents information",
      dependents: "Review and submit application",
    };
    
    return nextSteps[currentSection] || "Continue with next section";
  };

  const getRequiredDocuments = (): string => {
    const documents: { [key: string]: string } = {
      introduction: "• Government-issued ID\n• Social Security card",
      personalInfo: "• Driver's license or passport\n• Social Security card",
      employment: "• Recent pay stubs (2-3 months)\n• W-2 forms (2 years)\n• Employment verification letter",
      otherIncome: "• Bank statements (2-3 months)\n• Tax returns (2 years)\n• Investment statements",
      // Add more as needed
    };
    
    return documents[currentSection] || "• As needed for verification";
  };

  const getContextualHelp = (section: string): string => {
    const help: { [key: string]: string } = {
      introduction: "In this section, we're getting basic information to start your application.",
      personalInfo: "Here we need your personal details for identity verification.",
      contactInfo: "This section helps us know how to reach you during the process.",
      employment: "Employment information helps us verify your income and stability.",
      // Add more contextual help
    };
    
    return help[section] || "Let me help you with this section.";
  };

  const sendMessage = () => {
    if (inputText.trim()) {
      processUserMessage(inputText.trim());
      setInputText('');
    }
  };

  const handleQuickReply = (reply: string) => {
    processUserMessage(reply);
  };

  const renderMessage = (message: Message) => {
    return (
      <View
        key={message.id}
        style={[
          styles.messageContainer,
          message.isUser ? styles.userMessageContainer : styles.botMessageContainer,
        ]}
      >
        {!message.isUser && (
          <View style={styles.botAvatar}>
            <Ionicons name="chatbubble-ellipses" size={20} color={colors.primary} />
          </View>
        )}
        <View
          style={[
            styles.messageBubble,
            message.isUser ? styles.userMessageBubble : styles.botMessageBubble,
          ]}
        >
          <Text style={[
            styles.messageText,
            message.isUser ? styles.userMessageText : styles.botMessageText,
          ]}>
            {message.text}
          </Text>
          
          {message.type === 'quick-reply' && message.data && (
            <View style={styles.quickReplies}>
              {message.data.map((reply: string, index: number) => (
                <TouchableOpacity
                  key={index}
                  style={styles.quickReplyButton}
                  onPress={() => handleQuickReply(reply)}
                >
                  <Text style={styles.quickReplyText}>{reply}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <Text style={styles.timestamp}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  if (!isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.aiIndicator}>
              <Ionicons name="sparkles" size={16} color={colors.primary} />
              <Text style={styles.aiText}>AI Assistant</Text>
            </View>
            <View style={styles.statusIndicator}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Online</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => setIsMinimized(!isMinimized)}
            >
              <Ionicons 
                name={isMinimized ? "expand" : "contract"} 
                size={20} 
                color={colors.textSecondary} 
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton} onPress={onClose}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {!isMinimized && (
          <>
            {/* Messages */}
            <ScrollView
              ref={scrollViewRef}
              style={styles.messagesContainer}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
              {messages.map(renderMessage)}
              
              {isTyping && (
                <View style={[styles.messageContainer, styles.botMessageContainer]}>
                  <View style={styles.botAvatar}>
                    <Ionicons name="chatbubble-ellipses" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.typingIndicator}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.typingText}>Assistant is typing...</Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Input */}
            <View style={styles.inputContainer}>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  value={inputText}
                  onChangeText={setInputText}
                  placeholder="Ask me anything about your application..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                  maxLength={500}
                  onSubmitEditing={sendMessage}
                />
                <TouchableOpacity 
                  style={[
                    styles.sendButton,
                    !inputText.trim() && styles.sendButtonDisabled,
                  ]}
                  onPress={sendMessage}
                  disabled={!inputText.trim()}
                >
                  <Ionicons 
                    name="send" 
                    size={20} 
                    color={inputText.trim() ? colors.surface : colors.textMuted} 
                  />
                </TouchableOpacity>
              </View>
              
              {/* Quick Actions */}
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.quickActions}
              >
                <TouchableOpacity 
                  style={styles.quickAction}
                  onPress={() => processUserMessage("What's my status?")}
                >
                  <Ionicons name="analytics" size={16} color={colors.primary} />
                  <Text style={styles.quickActionText}>My Status</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.quickAction}
                  onPress={() => processUserMessage("What documents do I need?")}
                >
                  <Ionicons name="document-text" size={16} color={colors.primary} />
                  <Text style={styles.quickActionText}>Documents</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.quickAction}
                  onPress={() => processUserMessage("Help me fill the form")}
                >
                  <Ionicons name="create" size={16} color={colors.primary} />
                  <Text style={styles.quickActionText}>Fill Form</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.quickAction}
                  onPress={() => processUserMessage("Next section")}
                >
                  <Ionicons name="arrow-forward" size={16} color={colors.primary} />
                  <Text style={styles.quickActionText}>Next</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
};

// Floating Chat Button
export const ChatbotButton: React.FC<{
  onPress: () => void;
  hasUnreadMessages?: boolean;
}> = ({ onPress, hasUnreadMessages = false }) => {
  return (
    <TouchableOpacity style={styles.floatingButton} onPress={onPress}>
      <Ionicons name="chatbubble-ellipses" size={28} color={colors.surface} />
      {hasUnreadMessages && <View style={styles.notificationBadge} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flex: 1,
  },
  aiIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  aiText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 6,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    padding: 8,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    marginVertical: 4,
    alignItems: 'flex-end',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  botMessageContainer: {
    justifyContent: 'flex-start',
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 16,
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 2,
  },
  userMessageBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  botMessageBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userMessageText: {
    color: colors.surface,
  },
  botMessageText: {
    color: colors.text,
  },
  timestamp: {
    fontSize: 11,
    color: colors.textMuted,
    marginHorizontal: 8,
    alignSelf: 'flex-end',
  },
  quickReplies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 6,
  },
  quickReplyButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.primary + '10',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  quickReplyText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  typingText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 8,
  },
  inputContainer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.background,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.textMuted,
  },
  quickActions: {
    maxHeight: 40,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    backgroundColor: colors.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickActionText: {
    fontSize: 12,
    color: colors.primary,
    marginLeft: 4,
    fontWeight: '500',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.error,
    borderWidth: 2,
    borderColor: colors.surface,
  },
});
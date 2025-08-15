import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  TextInput,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

export interface Party {
  id: string;
  type: 'primary-borrower' | 'co-borrower' | 'guarantor';
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  status: 'pending' | 'in-progress' | 'completed' | 'invited';
  progress: number;
  invitedAt?: Date;
  completedAt?: Date;
  personalInfo: any;
  contactInfo: any;
  employmentHistory: any;
  financialInfo: any;
  documents: any[];
}

export interface MultiPartyApplicationData {
  applicationId: string;
  primaryBorrower: Party;
  parties: Party[];
  sharedData: {
    propertyInfo: any;
    loanDetails: any;
    applicationSettings: any;
  };
  permissions: {
    [partyId: string]: {
      canEdit: string[];
      canView: string[];
      canInvite: boolean;
      canSubmit: boolean;
    };
  };
}

interface MultiPartyManagerProps {
  applicationData: MultiPartyApplicationData;
  currentPartyId: string;
  onPartyChange: (partyId: string) => void;
  onPartyUpdate: (party: Party) => void;
  onInviteParty: (partyInfo: Partial<Party>) => void;
  onRemoveParty: (partyId: string) => void;
}

export const MultiPartyManager: React.FC<MultiPartyManagerProps> = ({
  applicationData,
  currentPartyId,
  onPartyChange,
  onPartyUpdate,
  onInviteParty,
  onRemoveParty,
}) => {
  const [showPartySelector, setShowPartySelector] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [inviteForm, setInviteForm] = useState({
    type: 'co-borrower' as 'co-borrower' | 'guarantor',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
  });

  const currentParty = applicationData.parties.find(p => p.id === currentPartyId) || applicationData.primaryBorrower;
  const allParties = [applicationData.primaryBorrower, ...applicationData.parties];

  const getPartyTypeLabel = (type: string) => {
    switch (type) {
      case 'primary-borrower': return 'Primary Borrower';
      case 'co-borrower': return 'Co-Borrower';
      case 'guarantor': return 'Guarantor';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return colors.success;
      case 'in-progress': return colors.accent;
      case 'pending': return colors.error;
      case 'invited': return colors.textMuted;
      default: return colors.textMuted;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return 'checkmark-circle';
      case 'in-progress': return 'time';
      case 'pending': return 'alert-circle';
      case 'invited': return 'mail';
      default: return 'help-circle';
    }
  };

  const calculateOverallProgress = () => {
    const totalParties = allParties.length;
    const totalProgress = allParties.reduce((sum, party) => sum + party.progress, 0);
    return Math.round(totalProgress / totalParties);
  };

  const inviteParty = () => {
    if (!inviteForm.firstName || !inviteForm.lastName || !inviteForm.email) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newParty: Partial<Party> = {
      ...inviteForm,
      id: Date.now().toString(),
      status: 'invited',
      progress: 0,
      invitedAt: new Date(),
      personalInfo: {},
      contactInfo: {},
      employmentHistory: {},
      financialInfo: {},
      documents: [],
    };

    onInviteParty(newParty);
    setShowInviteModal(false);
    setInviteForm({
      type: 'co-borrower',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: '',
    });

    Alert.alert(
      'Invitation Sent',
      `An invitation has been sent to ${inviteForm.firstName} ${inviteForm.lastName} at ${inviteForm.email}`,
      [{ text: 'OK' }]
    );
  };

  const removeParty = (party: Party) => {
    Alert.alert(
      'Remove Party',
      `Are you sure you want to remove ${party.firstName} ${party.lastName} from this application?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => onRemoveParty(party.id),
        },
      ]
    );
  };

  const resendInvitation = (party: Party) => {
    Alert.alert(
      'Resend Invitation',
      `Resend invitation to ${party.firstName} ${party.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Resend',
          onPress: () => {
            // Implement resend logic
            Alert.alert('Success', 'Invitation has been resent');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Current Party Header */}
      <TouchableOpacity 
        style={styles.currentPartyHeader}
        onPress={() => setShowPartySelector(true)}
      >
        <View style={styles.currentPartyInfo}>
          <View style={styles.partyAvatar}>
            <Text style={styles.partyInitials}>
              {currentParty.firstName[0]}{currentParty.lastName[0]}
            </Text>
          </View>
          <View style={styles.partyDetails}>
            <Text style={styles.partyName}>
              {currentParty.firstName} {currentParty.lastName}
            </Text>
            <Text style={styles.partyType}>
              {getPartyTypeLabel(currentParty.type)}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>{currentParty.progress}%</Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${currentParty.progress}%` }
                ]} 
              />
            </View>
          </View>
          <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
        </View>
      </TouchableOpacity>

      {/* Overall Application Progress */}
      <View style={styles.overallProgress}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Application Progress</Text>
          <Text style={styles.overallProgressText}>
            {calculateOverallProgress()}% Complete
          </Text>
        </View>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${calculateOverallProgress()}%` }
            ]} 
          />
        </View>
        <Text style={styles.progressSubtext}>
          {allParties.filter(p => p.status === 'completed').length} of {allParties.length} parties completed
        </Text>
      </View>

      {/* Party Selector Modal */}
      <Modal
        visible={showPartySelector}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPartySelector(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Application Parties</Text>
              <TouchableOpacity
                onPress={() => setShowPartySelector(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.partiesList}>
              {allParties.map((party) => (
                <TouchableOpacity
                  key={party.id}
                  style={[
                    styles.partyItem,
                    party.id === currentPartyId && styles.selectedPartyItem,
                  ]}
                  onPress={() => {
                    onPartyChange(party.id);
                    setShowPartySelector(false);
                  }}
                >
                  <View style={styles.partyItemLeft}>
                    <View style={styles.partyItemAvatar}>
                      <Text style={styles.partyItemInitials}>
                        {party.firstName[0]}{party.lastName[0]}
                      </Text>
                    </View>
                    <View style={styles.partyItemInfo}>
                      <Text style={styles.partyItemName}>
                        {party.firstName} {party.lastName}
                      </Text>
                      <Text style={styles.partyItemType}>
                        {getPartyTypeLabel(party.type)}
                      </Text>
                      {party.email && (
                        <Text style={styles.partyItemContact}>{party.email}</Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.partyItemRight}>
                    <View style={styles.statusContainer}>
                      <Ionicons 
                        name={getStatusIcon(party.status)} 
                        size={16} 
                        color={getStatusColor(party.status)} 
                      />
                      <Text style={[
                        styles.statusText, 
                        { color: getStatusColor(party.status) }
                      ]}>
                        {party.status.charAt(0).toUpperCase() + party.status.slice(1)}
                      </Text>
                    </View>
                    <View style={styles.progressIndicator}>
                      <Text style={styles.progressPercentage}>{party.progress}%</Text>
                      <View style={styles.miniProgressBar}>
                        <View 
                          style={[
                            styles.miniProgressFill, 
                            { width: `${party.progress}%` }
                          ]} 
                        />
                      </View>
                    </View>
                    {party.type !== 'primary-borrower' && (
                      <TouchableOpacity
                        style={styles.partyActions}
                        onPress={() => {
                          setSelectedParty(party);
                          setShowPartySelector(false);
                          // Show party actions menu
                        }}
                      >
                        <Ionicons name="ellipsis-vertical" size={16} color={colors.textMuted} />
                      </TouchableOpacity>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Add Party Button */}
            <TouchableOpacity
              style={styles.addPartyButton}
              onPress={() => {
                setShowPartySelector(false);
                setShowInviteModal(true);
              }}
            >
              <Ionicons name="person-add" size={20} color={colors.primary} />
              <Text style={styles.addPartyText}>Add Co-Borrower or Guarantor</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Invite Party Modal */}
      <Modal
        visible={showInviteModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowInviteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Invite Party</Text>
              <TouchableOpacity
                onPress={() => setShowInviteModal(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.inviteForm}>
              <Text style={styles.formLabel}>Party Type *</Text>
              <View style={styles.partyTypeSelector}>
                <TouchableOpacity
                  style={[
                    styles.partyTypeOption,
                    inviteForm.type === 'co-borrower' && styles.selectedPartyType,
                  ]}
                  onPress={() => setInviteForm({ ...inviteForm, type: 'co-borrower' })}
                >
                  <Text style={[
                    styles.partyTypeText,
                    inviteForm.type === 'co-borrower' && styles.selectedPartyTypeText,
                  ]}>
                    Co-Borrower
                  </Text>
                  <Text style={styles.partyTypeDescription}>
                    Equal responsibility for the loan
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.partyTypeOption,
                    inviteForm.type === 'guarantor' && styles.selectedPartyType,
                  ]}
                  onPress={() => setInviteForm({ ...inviteForm, type: 'guarantor' })}
                >
                  <Text style={[
                    styles.partyTypeText,
                    inviteForm.type === 'guarantor' && styles.selectedPartyTypeText,
                  ]}>
                    Guarantor
                  </Text>
                  <Text style={styles.partyTypeDescription}>
                    Guarantees the loan if borrower defaults
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.formLabel}>First Name *</Text>
              <TextInput
                style={styles.formInput}
                value={inviteForm.firstName}
                onChangeText={(text) => setInviteForm({ ...inviteForm, firstName: text })}
                placeholder="Enter first name"
                placeholderTextColor={colors.textMuted}
              />

              <Text style={styles.formLabel}>Last Name *</Text>
              <TextInput
                style={styles.formInput}
                value={inviteForm.lastName}
                onChangeText={(text) => setInviteForm({ ...inviteForm, lastName: text })}
                placeholder="Enter last name"
                placeholderTextColor={colors.textMuted}
              />

              <Text style={styles.formLabel}>Email Address *</Text>
              <TextInput
                style={styles.formInput}
                value={inviteForm.email}
                onChangeText={(text) => setInviteForm({ ...inviteForm, email: text })}
                placeholder="Enter email address"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.formLabel}>Phone Number</Text>
              <TextInput
                style={styles.formInput}
                value={inviteForm.phone}
                onChangeText={(text) => setInviteForm({ ...inviteForm, phone: text })}
                placeholder="Enter phone number"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
              />

              <Text style={styles.formLabel}>Role/Relationship</Text>
              <TextInput
                style={styles.formInput}
                value={inviteForm.role}
                onChangeText={(text) => setInviteForm({ ...inviteForm, role: text })}
                placeholder="e.g., Spouse, Business Partner"
                placeholderTextColor={colors.textMuted}
              />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowInviteModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.inviteButton}
                onPress={inviteParty}
              >
                <Text style={styles.inviteButtonText}>Send Invitation</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Communication Hub Component
export const CommunicationHub: React.FC<{
  applicationData: MultiPartyApplicationData;
  currentPartyId: string;
}> = ({ applicationData, currentPartyId }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  return (
    <View style={styles.communicationHub}>
      <Text style={styles.hubTitle}>Party Communication</Text>
      <ScrollView style={styles.messagesList}>
        {messages.map((message, index) => (
          <View key={index} style={styles.messageItem}>
            <Text style={styles.messageSender}>{message.sender}</Text>
            <Text style={styles.messageContent}>{message.content}</Text>
            <Text style={styles.messageTime}>{message.timestamp}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.messageInput}>
        <TextInput
          style={styles.messageTextInput}
          value={newMessage}
          onChangeText={setNewMessage}
          placeholder="Send a message to all parties..."
          placeholderTextColor={colors.textMuted}
          multiline
        />
        <TouchableOpacity style={styles.sendButton}>
          <Ionicons name="send" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
  },
  currentPartyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  currentPartyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  partyAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  partyInitials: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.surface,
  },
  partyDetails: {
    flex: 1,
  },
  partyName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  partyType: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  headerActions: {
    alignItems: 'flex-end',
  },
  progressContainer: {
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  progressBar: {
    width: 60,
    height: 4,
    backgroundColor: colors.borderLight,
    borderRadius: 2,
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  overallProgress: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  overallProgressText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accent,
  },
  progressSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  partiesList: {
    maxHeight: 400,
    paddingHorizontal: 20,
  },
  partyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  selectedPartyItem: {
    backgroundColor: colors.primary + '10',
    marginHorizontal: -20,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  partyItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  partyItemAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  partyItemInitials: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
  partyItemInfo: {
    flex: 1,
  },
  partyItemName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  partyItemType: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  partyItemContact: {
    fontSize: 12,
    color: colors.textMuted,
  },
  partyItemRight: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '500',
    marginLeft: 4,
  },
  progressIndicator: {
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  progressPercentage: {
    fontSize: 10,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  miniProgressBar: {
    width: 40,
    height: 2,
    backgroundColor: colors.borderLight,
    borderRadius: 1,
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 1,
  },
  partyActions: {
    padding: 4,
  },
  addPartyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginHorizontal: 20,
    marginTop: 16,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  addPartyText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
    marginLeft: 8,
  },
  inviteForm: {
    paddingHorizontal: 20,
    maxHeight: 400,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 8,
    marginTop: 16,
  },
  partyTypeSelector: {
    gap: 12,
    marginBottom: 8,
  },
  partyTypeOption: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  selectedPartyType: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  partyTypeText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
  },
  selectedPartyTypeText: {
    color: colors.primary,
  },
  partyTypeDescription: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  formInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
    marginBottom: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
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
  inviteButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  inviteButtonText: {
    fontSize: 16,
    color: colors.surface,
    fontWeight: '600',
  },
  communicationHub: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  hubTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  messagesList: {
    maxHeight: 200,
    marginBottom: 12,
  },
  messageItem: {
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  messageSender: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  messageContent: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  messageTime: {
    fontSize: 10,
    color: colors.textMuted,
  },
  messageInput: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  messageTextInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxHeight: 80,
    fontSize: 14,
    color: colors.text,
  },
  sendButton: {
    padding: 8,
  },
});
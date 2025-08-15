import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  ScrollView,
  Modal,
  ActivityIndicator,
  Dimensions,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Camera, CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system';

const { width, height } = Dimensions.get('window');

// Document categories and types
export const DOCUMENT_CATEGORIES = {
  INCOME: {
    id: 'income',
    name: 'Income Documents',
    types: ['Pay Stub', 'W-2 Form', 'Bank Statement', 'Tax Return'],
    required: true,
  },
  IDENTITY: {
    id: 'identity',
    name: 'Identity Verification',
    types: ['Driver License', 'Passport', 'SSN Card', 'State ID'],
    required: true,
  },
  EMPLOYMENT: {
    id: 'employment',
    name: 'Employment Verification',
    types: ['Employment Letter', 'HR Verification', 'Business License'],
    required: true,
  },
  PROPERTY: {
    id: 'property',
    name: 'Property Documents',
    types: ['Purchase Agreement', 'Property Insurance', 'Appraisal'],
    required: false,
  },
  FINANCIAL: {
    id: 'financial',
    name: 'Financial Documents',
    types: ['Asset Statement', 'Credit Report', 'Investment Account'],
    required: false,
  },
  ADDITIONAL: {
    id: 'additional',
    name: 'Additional Documents',
    types: ['Other', 'Supporting Document'],
    required: false,
  },
};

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

interface DocumentUploadProps {
  category: keyof typeof DOCUMENT_CATEGORIES;
  onDocumentsChange: (documents: UploadedDocument[]) => void;
  existingDocuments?: UploadedDocument[];
  maxDocuments?: number;
}

export interface UploadedDocument {
  id: string;
  name: string;
  type: string;
  uri: string;
  size: number;
  mimeType: string;
  category: string;
  documentType: string;
  uploadedAt: Date;
  extractedData?: any;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  category,
  onDocumentsChange,
  existingDocuments = [],
  maxDocuments = 5,
}) => {
  const [documents, setDocuments] = useState<UploadedDocument[]>(existingDocuments);
  const [showCamera, setShowCamera] = useState(false);
  const [showDocumentTypeModal, setShowDocumentTypeModal] = useState(false);
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('');
  const [pendingDocument, setPendingDocument] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [customFileName, setCustomFileName] = useState<string>('');
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [documentToRename, setDocumentToRename] = useState<UploadedDocument | null>(null);
  const [newDocumentName, setNewDocumentName] = useState<string>('');

  const categoryInfo = DOCUMENT_CATEGORIES[category];

  useEffect(() => {
    onDocumentsChange(documents);
  }, [documents]);

  const requestCameraPermission = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      return granted;
    }
    return true;
  };

  const showUploadOptions = () => {
    Alert.alert(
      'Upload Document',
      'Choose how you want to upload your document',
      [
        {
          text: 'Camera',
          onPress: openCamera,
          style: 'default',
        },
        {
          text: 'Photo Library',
          onPress: openImagePicker,
          style: 'default',
        },
        {
          text: 'Files',
          onPress: openDocumentPicker,
          style: 'default',
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Required', 'Camera permission is required to take photos.');
      return;
    }
    setShowCamera(true);
  };

  const takePicture = async (camera: any) => {
    if (camera) {
      const photo = await camera.takePictureAsync({
        quality: 0.8,
        base64: false,
      });
      setShowCamera(false);
      processDocument(photo, 'image/jpeg');
    }
  };

  const openImagePicker = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Photo library permission is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      processDocument(result.assets[0], 'image/jpeg');
    }
  };

  const openDocumentPicker = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets[0]) {
        processDocument(result.assets[0], result.assets[0].mimeType || 'application/octet-stream');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const processDocument = (documentInfo: any, mimeType: string) => {
    setPendingDocument({ ...documentInfo, mimeType });
    // Set default custom file name based on original name or generate one
    let defaultName;
    if (documentInfo.name) {
      defaultName = documentInfo.name.replace(/\.[^/.]+$/, ""); // Remove extension
    } else {
      // Generate meaningful default names based on file type
      if (mimeType.startsWith('image/')) {
        defaultName = `photo_${new Date().toISOString().slice(0, 10)}_${Date.now()}`;
      } else {
        defaultName = `document_${new Date().toISOString().slice(0, 10)}_${Date.now()}`;
      }
    }
    setCustomFileName(defaultName);
    setShowDocumentTypeModal(true);
  };

  const saveDocument = async () => {
    if (!pendingDocument || !selectedDocumentType) return;

    setIsUploading(true);
    try {
      const fileInfo = await FileSystem.getInfoAsync(pendingDocument.uri);
      // Use custom file name if provided, otherwise use original name or generate one
      const fileExtension = pendingDocument.mimeType?.split('/')[1] || 'jpg';
      const finalFileName = customFileName.trim() 
        ? `${customFileName.trim()}.${fileExtension}`
        : pendingDocument.name || `document_${Date.now()}.${fileExtension}`;
      const fileSize = 'size' in fileInfo ? fileInfo.size : (pendingDocument.fileSize || 0);

      const newDocument: UploadedDocument = {
        id: Date.now().toString(),
        name: finalFileName,
        type: selectedDocumentType,
        uri: pendingDocument.uri,
        size: fileSize,
        mimeType: pendingDocument.mimeType,
        category: categoryInfo.id,
        documentType: selectedDocumentType,
        uploadedAt: new Date(),
      };

      // Simulate OCR processing (would integrate with actual OCR service)
      if (pendingDocument.mimeType?.startsWith('image/') || pendingDocument.mimeType === 'application/pdf') {
        newDocument.extractedData = await simulateOCR(newDocument);
      }

      setDocuments(prev => [...prev, newDocument]);
      setShowDocumentTypeModal(false);
      setPendingDocument(null);
      setSelectedDocumentType('');
      setCustomFileName('');
    } catch (error) {
      Alert.alert('Error', 'Failed to save document');
    } finally {
      setIsUploading(false);
    }
  };

  const simulateOCR = async (document: UploadedDocument): Promise<any> => {
    // Simulate OCR processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock extracted data based on document type
    switch (document.documentType) {
      case 'Driver License':
        return {
          firstName: 'John',
          lastName: 'Doe',
          licenseNumber: 'DL123456789',
          dateOfBirth: '1990-01-01',
          address: '123 Main St, City, State 12345',
        };
      case 'Pay Stub':
        return {
          employerName: 'ABC Company',
          payPeriod: '2024-01-01 to 2024-01-15',
          grossPay: '$3,500.00',
          netPay: '$2,800.00',
        };
      default:
        return { extracted: true, confidence: 0.95 };
    }
  };

  const removeDocument = (documentId: string) => {
    Alert.alert(
      'Remove Document',
      'Are you sure you want to remove this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => setDocuments(prev => prev.filter(doc => doc.id !== documentId)),
        },
      ]
    );
  };

  const previewDocument = (document: UploadedDocument) => {
    if (document.mimeType.startsWith('image/')) {
      Alert.alert(
        document.name,
        `Type: ${document.documentType}\nSize: ${formatFileSize(document.size)}\nUploaded: ${document.uploadedAt.toLocaleDateString()}`,
        [
          { text: 'OK' },
          { text: 'Rename', onPress: () => startRenaming(document) },
          { text: 'View Details', onPress: () => showDocumentDetails(document) },
        ]
      );
    }
  };

  const startRenaming = (document: UploadedDocument) => {
    setDocumentToRename(document);
    // Remove extension from current name for editing
    const nameWithoutExtension = document.name.replace(/\.[^/.]+$/, "");
    setNewDocumentName(nameWithoutExtension);
    setShowRenameModal(true);
  };

  const saveRename = () => {
    if (!documentToRename || !newDocumentName.trim()) return;

    // Get original file extension
    const extension = documentToRename.name.split('.').pop() || '';
    const updatedName = `${newDocumentName.trim()}.${extension}`;

    setDocuments(prev => 
      prev.map(doc => 
        doc.id === documentToRename.id 
          ? { ...doc, name: updatedName }
          : doc
      )
    );

    setShowRenameModal(false);
    setDocumentToRename(null);
    setNewDocumentName('');
  };

  const showDocumentDetails = (document: UploadedDocument) => {
    let details = `Name: ${document.name}\nType: ${document.documentType}\nSize: ${formatFileSize(document.size)}\nUploaded: ${document.uploadedAt.toLocaleString()}`;
    
    if (document.extractedData) {
      details += '\n\nExtracted Information:';
      Object.entries(document.extractedData).forEach(([key, value]) => {
        details += `\n${key}: ${value}`;
      });
    }

    Alert.alert('Document Details', details);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCompletionStatus = () => {
    if (!categoryInfo.required) return 'optional';
    return documents.length > 0 ? 'completed' : 'pending';
  };

  const getStatusColor = () => {
    const status = getCompletionStatus();
    switch (status) {
      case 'completed': return colors.success;
      case 'pending': return colors.error;
      case 'optional': return colors.textSecondary;
      default: return colors.textSecondary;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.categoryTitle}>{categoryInfo.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {getCompletionStatus().toUpperCase()}
            </Text>
          </View>
        </View>
        <Text style={styles.documentCount}>
          {documents.length}/{maxDocuments}
        </Text>
      </View>

      {/* Upload Button */}
      {documents.length < maxDocuments && (
        <TouchableOpacity style={styles.uploadButton} onPress={showUploadOptions}>
          <Ionicons name="cloud-upload-outline" size={24} color={colors.primary} />
          <Text style={styles.uploadButtonText}>Upload Document</Text>
        </TouchableOpacity>
      )}

      {/* Document List */}
      {documents.length > 0 && (
        <ScrollView style={styles.documentList} showsVerticalScrollIndicator={false}>
          {documents.map((document) => (
            <TouchableOpacity
              key={document.id}
              style={styles.documentItem}
              onPress={() => previewDocument(document)}
            >
              <View style={styles.documentIcon}>
                <Ionicons
                  name={document.mimeType.startsWith('image/') ? 'image' : 'document-text'}
                  size={24}
                  color={colors.primary}
                />
              </View>
              <View style={styles.documentInfo}>
                <Text style={styles.documentName} numberOfLines={1}>
                  {document.name}
                </Text>
                <Text style={styles.documentType}>{document.documentType}</Text>
                <Text style={styles.documentSize}>{formatFileSize(document.size)}</Text>
                {document.extractedData && (
                  <View style={styles.extractedBadge}>
                    <Ionicons name="checkmark-circle" size={12} color={colors.success} />
                    <Text style={styles.extractedText}>Data Extracted</Text>
                  </View>
                )}
              </View>
              <View style={styles.documentActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => startRenaming(document)}
                >
                  <Ionicons name="pencil-outline" size={18} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => removeDocument(document.id)}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Camera Modal */}
      <Modal visible={showCamera} animationType="slide" statusBarTranslucent>
        <View style={styles.cameraContainer}>
          <CameraView style={styles.camera} facing="back" ref={(ref: any) => {
            if (ref) {
              // Store camera ref for takePicture function
            }
          }}>
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={styles.cameraButton}
                onPress={() => {
                  // Camera functionality would be implemented here
                  // For now, simulate taking a picture
                  setShowCamera(false);
                  Alert.alert('Camera', 'Camera functionality would capture image here');
                }}
              >
                <Ionicons name="camera" size={32} color={colors.surface} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cameraCloseButton}
                onPress={() => setShowCamera(false)}
              >
                <Ionicons name="close" size={24} color={colors.surface} />
              </TouchableOpacity>
            </View>
          </CameraView>
        </View>
      </Modal>

      {/* Document Type Selection Modal */}
      <Modal visible={showDocumentTypeModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Document Type</Text>
            <ScrollView style={styles.documentTypeList}>
              {categoryInfo.types.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.documentTypeOption,
                    selectedDocumentType === type && styles.selectedDocumentType,
                  ]}
                  onPress={() => setSelectedDocumentType(type)}
                >
                  <Text
                    style={[
                      styles.documentTypeText,
                      selectedDocumentType === type && styles.selectedDocumentTypeText,
                    ]}
                  >
                    {type}
                  </Text>
                  {selectedDocumentType === type && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            {/* Custom File Name Input */}
            <View style={styles.fileNameSection}>
              <Text style={styles.fileNameLabel}>Custom File Name</Text>
              <TextInput
                style={styles.fileNameInput}
                value={customFileName}
                onChangeText={setCustomFileName}
                placeholder="Enter custom file name"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Text style={styles.fileNameHint}>
                Leave empty to use original name. Extension will be added automatically.
              </Text>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowDocumentTypeModal(false);
                  setPendingDocument(null);
                  setSelectedDocumentType('');
                  setCustomFileName('');
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalSaveButton,
                  (!selectedDocumentType || isUploading) && styles.modalSaveButtonDisabled,
                ]}
                onPress={saveDocument}
                disabled={!selectedDocumentType || isUploading}
              >
                {isUploading ? (
                  <ActivityIndicator color={colors.surface} size="small" />
                ) : (
                  <Text style={styles.modalSaveText}>Save Document</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Rename Document Modal */}
      <Modal visible={showRenameModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.renameModalContent}>
            <Text style={styles.modalTitle}>Rename Document</Text>
            <Text style={styles.currentNameText}>
              Current name: {documentToRename?.name}
            </Text>
            <View style={styles.fileNameSection}>
              <Text style={styles.fileNameLabel}>New File Name</Text>
              <TextInput
                style={styles.fileNameInput}
                value={newDocumentName}
                onChangeText={setNewDocumentName}
                placeholder="Enter new file name"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus={true}
              />
              <Text style={styles.fileNameHint}>
                Extension will be preserved automatically.
              </Text>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowRenameModal(false);
                  setDocumentToRename(null);
                  setNewDocumentName('');
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalSaveButton,
                  !newDocumentName.trim() && styles.modalSaveButtonDisabled,
                ]}
                onPress={saveRename}
                disabled={!newDocumentName.trim()}
              >
                <Text style={styles.modalSaveText}>Rename</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  documentCount: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 16,
    marginBottom: 12,
    backgroundColor: colors.primary + '05',
  },
  uploadButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
  },
  documentList: {
    maxHeight: 200,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  documentIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primary + '10',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 2,
  },
  documentType: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  documentSize: {
    fontSize: 11,
    color: colors.textMuted,
  },
  extractedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  extractedText: {
    fontSize: 10,
    color: colors.success,
    marginLeft: 2,
    fontWeight: '500',
  },
  removeButton: {
    padding: 8,
  },
  documentActions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionButton: {
    padding: 8,
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraCloseButton: {
    position: 'absolute',
    top: -200,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    width: width * 0.9,
    maxHeight: height * 0.7,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  documentTypeList: {
    maxHeight: 300,
  },
  documentTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: colors.background,
  },
  selectedDocumentType: {
    backgroundColor: colors.primary + '10',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  documentTypeText: {
    fontSize: 16,
    color: colors.text,
  },
  selectedDocumentTypeText: {
    color: colors.primary,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  modalSaveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  modalSaveButtonDisabled: {
    backgroundColor: colors.textMuted,
  },
  modalSaveText: {
    fontSize: 16,
    color: colors.surface,
    fontWeight: '600',
  },
  fileNameSection: {
    marginTop: 16,
    marginBottom: 8,
  },
  fileNameLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 8,
  },
  fileNameInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
    marginBottom: 6,
  },
  fileNameHint: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  renameModalContent: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    width: width * 0.9,
    maxHeight: height * 0.5,
  },
  currentNameText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
    fontStyle: 'italic',
  },
});
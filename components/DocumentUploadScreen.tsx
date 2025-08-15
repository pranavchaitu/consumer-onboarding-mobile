import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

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

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uri: string;
  uploadedAt: Date;
}

interface DocumentUploadScreenProps {
  onClose: () => void;
  onFilesChange: (files: UploadedFile[]) => void;
  existingFiles?: UploadedFile[];
}

export const DocumentUploadScreen: React.FC<DocumentUploadScreenProps> = ({
  onClose,
  onFilesChange,
  existingFiles = [],
}) => {
  const [files, setFiles] = useState<UploadedFile[]>(existingFiles);
  const [isUploading, setIsUploading] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [pendingFile, setPendingFile] = useState<any>(null);
  const [customFileName, setCustomFileName] = useState<string>('');
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [fileToRename, setFileToRename] = useState<UploadedFile | null>(null);
  const [newFileName, setNewFileName] = useState<string>('');

  const processFileForNaming = (fileData: any, defaultName: string) => {
    setPendingFile(fileData);
    setCustomFileName(defaultName);
    setShowNameModal(true);
  };

  const saveFileWithCustomName = () => {
    if (!pendingFile || !customFileName.trim()) return;

    // Get the file extension from the original file
    const originalExtension = pendingFile.name.split('.').pop() || '';
    const finalName = originalExtension ? `${customFileName.trim()}.${originalExtension}` : customFileName.trim();
    
    const newFile: UploadedFile = {
      ...pendingFile,
      name: finalName,
    };

    const updatedFiles = [...files, newFile];
    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
    
    // Reset state
    setShowNameModal(false);
    setPendingFile(null);
    setCustomFileName('');
  };

  const startRenaming = (file: UploadedFile) => {
    setFileToRename(file);
    const nameWithoutExtension = file.name.replace(/\.[^/.]+$/, "");
    setNewFileName(nameWithoutExtension);
    setShowRenameModal(true);
  };

  const saveRename = () => {
    if (!fileToRename || !newFileName.trim()) return;

    const extension = fileToRename.name.split('.').pop() || '';
    const updatedName = extension ? `${newFileName.trim()}.${extension}` : newFileName.trim();

    const updatedFiles = files.map(file => 
      file.id === fileToRename.id 
        ? { ...file, name: updatedName }
        : file
    );

    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
    setShowRenameModal(false);
    setFileToRename(null);
    setNewFileName('');
  };

  const handleDocumentPicker = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (!result.canceled && result.assets) {
        // Process files one by one for naming
        if (result.assets.length === 1) {
          const asset = result.assets[0];
          const defaultName = asset.name ? asset.name.replace(/\.[^/.]+$/, "") : `document_${new Date().toISOString().slice(0, 10)}`;
          const fileData = {
            id: Date.now().toString() + Math.random(),
            name: asset.name,
            size: asset.size || 0,
            type: asset.mimeType || 'application/octet-stream',
            uri: asset.uri,
            uploadedAt: new Date(),
          };
          processFileForNaming(fileData, defaultName);
        } else {
          // Multiple files - add with default names (could be enhanced later for batch naming)
          const newFiles = result.assets.map((asset) => ({
            id: Date.now().toString() + Math.random(),
            name: asset.name,
            size: asset.size || 0,
            type: asset.mimeType || 'application/octet-stream',
            uri: asset.uri,
            uploadedAt: new Date(),
          }));

          const updatedFiles = [...files, ...newFiles];
          setFiles(updatedFiles);
          onFilesChange(updatedFiles);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const handleImagePicker = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Photo library permission is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      // Process images one by one for naming
      if (result.assets.length === 1) {
        const asset = result.assets[0];
        const defaultName = `photo_${new Date().toISOString().slice(0, 10)}`;
        const fileData = {
          id: Date.now().toString() + Math.random(),
          name: asset.fileName || `image_${Date.now()}.jpg`,
          size: asset.fileSize || 0,
          type: 'image/jpeg',
          uri: asset.uri,
          uploadedAt: new Date(),
        };
        processFileForNaming(fileData, defaultName);
      } else {
        // Multiple images - add with default names
        const newFiles = result.assets.map((asset) => ({
          id: Date.now().toString() + Math.random(),
          name: asset.fileName || `image_${Date.now()}.jpg`,
          size: asset.fileSize || 0,
          type: 'image/jpeg',
          uri: asset.uri,
          uploadedAt: new Date(),
        }));

        const updatedFiles = [...files, ...newFiles];
        setFiles(updatedFiles);
        onFilesChange(updatedFiles);
      }
    }
  };

  const handleCameraPicker = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera permission is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const defaultName = `photo_${new Date().toISOString().slice(0, 10)}`;
      const fileData: UploadedFile = {
        id: Date.now().toString(),
        name: `photo_${Date.now()}.jpg`,
        size: asset.fileSize || 0,
        type: 'image/jpeg',
        uri: asset.uri,
        uploadedAt: new Date(),
      };

      processFileForNaming(fileData, defaultName);
    }
  };

  const removeFile = (fileId: string) => {
    Alert.alert(
      'Remove File',
      'Are you sure you want to remove this file?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const updatedFiles = files.filter(file => file.id !== fileId);
            setFiles(updatedFiles);
            onFilesChange(updatedFiles);
          },
        },
      ]
    );
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return 'image';
    } else if (type === 'application/pdf') {
      return 'document-text';
    } else {
      return 'document';
    }
  };

  const showUploadOptions = () => {
    Alert.alert(
      'Upload Document',
      'Choose how you want to upload your document',
      [
        { text: 'Camera', onPress: handleCameraPicker },
        { text: 'Photo Library', onPress: handleImagePicker },
        { text: 'Files', onPress: handleDocumentPicker },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onClose}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Documents</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Upload Area */}
        <TouchableOpacity style={styles.uploadArea} onPress={showUploadOptions}>
          <View style={styles.uploadIcon}>
            <Ionicons name="cloud-upload-outline" size={48} color={colors.primary} />
          </View>
          <Text style={styles.uploadTitle}>Tap to Upload Documents</Text>
          <Text style={styles.uploadSubtitle}>
            Support for PDF, JPG, PNG, DOC files
          </Text>
          <Text style={styles.uploadHint}>
            Or drag and drop files here
          </Text>
        </TouchableOpacity>

        {/* Upload Options */}
        <View style={styles.uploadOptions}>
          <TouchableOpacity style={styles.uploadOption} onPress={handleCameraPicker}>
            <Ionicons name="camera" size={24} color={colors.primary} />
            <Text style={styles.uploadOptionText}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.uploadOption} onPress={handleImagePicker}>
            <Ionicons name="image" size={24} color={colors.primary} />
            <Text style={styles.uploadOptionText}>Photos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.uploadOption} onPress={handleDocumentPicker}>
            <Ionicons name="folder" size={24} color={colors.primary} />
            <Text style={styles.uploadOptionText}>Files</Text>
          </TouchableOpacity>
        </View>

        {/* File List */}
        {files.length > 0 && (
          <View style={styles.fileList}>
            <Text style={styles.fileListTitle}>
              Uploaded Files ({files.length})
            </Text>
            
            {files.map((file) => (
              <View key={file.id} style={styles.fileItem}>
                <View style={styles.fileIcon}>
                  <Ionicons 
                    name={getFileIcon(file.type)} 
                    size={24} 
                    color={colors.primary} 
                  />
                </View>
                
                <View style={styles.fileInfo}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {file.name}
                  </Text>
                  <Text style={styles.fileSize}>
                    {formatFileSize(file.size)} • {file.uploadedAt.toLocaleDateString()}
                  </Text>
                </View>

                {file.type.startsWith('image/') && (
                  <Image source={{ uri: file.uri }} style={styles.filePreview} />
                )}

                <View style={styles.fileActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => startRenaming(file)}
                  >
                    <Ionicons name="pencil-outline" size={18} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => removeFile(file.id)}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {files.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={64} color={colors.textMuted} />
            <Text style={styles.emptyStateText}>No documents uploaded yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Upload your documents to get started
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={onClose}>
          <Text style={styles.saveButtonText}>Done ({files.length} files)</Text>
        </TouchableOpacity>
      </View>

      {/* File Naming Modal */}
      <Modal visible={showNameModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Name Your File</Text>
            <Text style={styles.modalSubtitle}>
              Give your file a custom name to help organize your documents
            </Text>
            
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>File Name</Text>
              <TextInput
                style={styles.fileNameInput}
                value={customFileName}
                onChangeText={setCustomFileName}
                placeholder="Enter file name"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus={true}
              />
              <Text style={styles.inputHint}>
                File extension will be added automatically
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowNameModal(false);
                  setPendingFile(null);
                  setCustomFileName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  !customFileName.trim() && styles.saveButtonDisabled,
                ]}
                onPress={saveFileWithCustomName}
                disabled={!customFileName.trim()}
              >
                <Text style={styles.saveButtonText}>Save File</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Rename Modal */}
      <Modal visible={showRenameModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Rename File</Text>
            <Text style={styles.currentNameText}>
              Current name: {fileToRename?.name}
            </Text>
            
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>New File Name</Text>
              <TextInput
                style={styles.fileNameInput}
                value={newFileName}
                onChangeText={setNewFileName}
                placeholder="Enter new file name"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus={true}
              />
              <Text style={styles.inputHint}>
                File extension will be preserved
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowRenameModal(false);
                  setFileToRename(null);
                  setNewFileName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  !newFileName.trim() && styles.saveButtonDisabled,
                ]}
                onPress={saveRename}
                disabled={!newFileName.trim()}
              >
                <Text style={styles.saveButtonText}>Rename</Text>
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
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  uploadArea: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    marginVertical: 16,
    borderWidth: 2,
    borderColor: colors.primary + '30',
    borderStyle: 'dashed',
  },
  uploadIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary + '10',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  uploadSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  uploadHint: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  uploadOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  uploadOption: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    flex: 1,
    marginHorizontal: 4,
  },
  uploadOptionText: {
    fontSize: 12,
    color: colors.primary,
    marginTop: 8,
    fontWeight: '500',
  },
  fileList: {
    marginBottom: 24,
  },
  fileListTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primary + '10',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  filePreview: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginRight: 12,
  },
  removeButton: {
    padding: 8,
  },
  fileActions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionButton: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  saveButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.surface,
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
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  currentNameText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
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
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
    marginBottom: 6,
  },
  inputHint: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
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
  saveButtonDisabled: {
    backgroundColor: colors.textMuted,
  },
});
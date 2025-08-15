import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView, TextInput, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DocumentUpload, DOCUMENT_CATEGORIES, UploadedDocument } from './components/DocumentUpload';
import { VoiceInput, VoiceCommands } from './components/VoiceInput';
import { Chatbot, ChatbotButton } from './components/Chatbot';
import { DocumentUploadScreen } from './components/DocumentUploadScreen';

const Stack = createStackNavigator();

// Minimal Premium Design System
const colors = {
  primary: '#1e40af',        // Deep blue for premium feel
  secondary: '#3b82f6',      // Medium blue
  accent: '#0066cc',         // Professional blue for highlights
  background: '#fafafa',     // Light gray background
  surface: '#ffffff',        // Pure white surfaces
  text: '#1e293b',           // Dark slate for text
  textSecondary: '#64748b',  // Medium slate for secondary text
  textMuted: '#94a3b8',      // Light slate for muted text
  error: '#ef4444',          // Red
  success: '#10b981',        // Green
  border: '#e2e8f0',         // Light border
  borderLight: '#f1f5f9',    // Very light border
  borderFocus: '#3b82f6',    // Blue focus border
};

const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, '2xl': 24, '3xl': 32,
};

// GoRascal Data interfaces
interface CustomerData {
  mortgageInfo: {
    purchaseStatus: string;
    propertyType: string;
    propertyUsage: string;
    businessOperation: boolean;
    monthlyHousingPayment: string;
    hasRealEstateAgent: string;
    propertyPrice: string;
    downPaymentAmount: string;
    downPaymentPercent: string;
  };
  personalInfo: {
    firstName: string;
    middleName: string;
    lastName: string;
    suffix: string;
    hasAlternateNames: boolean;
    alternateNames: string;
    hasNickname: boolean;
    nickname: string;
    email: string;
    cellPhone: string;
    workPhone: string;
    homePhone: string;
    currentAddress: string;
    mailingAddressSame: boolean;
    mailingAddress: string;
    propertyOwnership: string;
    yearsAtAddress: string;
    monthsAtAddress: string;
    isMilitaryVeteran: string;
    residencyType: string;
    maritalStatus: string;
    hasDependents: string;
  };
  coborowers: any[];
  coBorrowerSole: boolean;
  income: any[];
  assets: any[];
  assetsSole: boolean;
  realEstate: {
    ownsRealEstate: string;
    address: string;
    propertyValue: string;
    propertyUsage: string;
    propertyStatus: string;
    propertyType: string;
    monthlyExpenses: string;
  };
  declarations: {
    primaryResidence: string;
    ownershipInterest: string;
    familyRelationship: string;
    borrowingMoney: string;
    otherMortgage: string;
    newCredit: string;
    propertyLien: string;
    coSignerGuarantor: string;
    outstandingJudgements: string;
    federalDebt: string;
    lawsuit: string;
    conveyedTitle: string;
    preForeclosureSale: string;
    propertyForeclosed: string;
    bankruptcy: string;
  };
  demographics: {
    race?: {
      americanIndian?: boolean;
      americanIndianTribe?: string;
      asian?: boolean;
      asianIndian?: boolean;
      chinese?: boolean;
      filipino?: boolean;
      japanese?: boolean;
      korean?: boolean;
      vietnamese?: boolean;
      otherAsian?: boolean;
      otherAsianSpecify?: string;
      blackAfrican?: boolean;
      nativeHawaiian?: boolean;
      nativeHawaiianNative?: boolean;
      samoan?: boolean;
      guamanian?: boolean;
      otherPacific?: boolean;
      otherPacificSpecify?: string;
      white?: boolean;
      doNotWishToProvide?: boolean;
    };
    ethnicity?: {
      hispanicLatino?: boolean;
      cuban?: boolean;
      mexican?: boolean;
      puertoRican?: boolean;
      other?: boolean;
      otherSpecify?: string;
      notHispanicLatino?: boolean;
      doNotWishToProvide?: boolean;
    };
    gender?: {
      male?: boolean;
      female?: boolean;
      doNotWishToProvide?: boolean;
    };
  };
  credit: {
    dateOfBirth: string;
    age: string;
    socialSecurityNumber: string;
    confirmSocialSecurityNumber: string;
    estimatedCreditScore: string;
  };
  additionalQuestions: {
    propertiesOwned: string;
    solarPanels: string;
    workingWithRealtor: string;
    realtorDetails: string;
    nationalDoNotCallRegistry: string;
    howDidYouHear: string;
    additionalFinancialInfo: string;
  };
  documents: {
    [category: string]: UploadedDocument[];
  };
}

// Initial data
const initialData: CustomerData = {
  mortgageInfo: {
    purchaseStatus: '',
    propertyType: '',
    propertyUsage: '',
    businessOperation: false,
    monthlyHousingPayment: '',
    hasRealEstateAgent: '',
    propertyPrice: '',
    downPaymentAmount: '',
    downPaymentPercent: '',
  },
  personalInfo: {
    firstName: '',
    middleName: '',
    lastName: '',
    suffix: '',
    hasAlternateNames: false,
    alternateNames: '',
    hasNickname: false,
    nickname: '',
    email: '',
    cellPhone: '',
    workPhone: '',
    homePhone: '',
    currentAddress: '',
    mailingAddressSame: true,
    mailingAddress: '',
    propertyOwnership: '',
    yearsAtAddress: '',
    monthsAtAddress: '',
    isMilitaryVeteran: '',
    residencyType: '',
    maritalStatus: '',
    hasDependents: '',
  },
  coborowers: [],
  coBorrowerSole: false,
  income: [],
  assets: [],
  assetsSole: false,
  realEstate: {
    ownsRealEstate: '',
    address: '',
    propertyValue: '',
    propertyUsage: '',
    propertyStatus: '',
    propertyType: '',
    monthlyExpenses: '',
  },
  declarations: {
    primaryResidence: '',
    ownershipInterest: '',
    familyRelationship: '',
    borrowingMoney: '',
    otherMortgage: '',
    newCredit: '',
    propertyLien: '',
    coSignerGuarantor: '',
    outstandingJudgements: '',
    federalDebt: '',
    lawsuit: '',
    conveyedTitle: '',
    preForeclosureSale: '',
    propertyForeclosed: '',
    bankruptcy: '',
  },
  demographics: {
    race: {},
    ethnicity: {},
    gender: {},
  },
  credit: {
    dateOfBirth: '',
    age: '',
    socialSecurityNumber: '',
    confirmSocialSecurityNumber: '',
    estimatedCreditScore: '',
  },
  additionalQuestions: {
    propertiesOwned: '',
    solarPanels: '',
    workingWithRealtor: '',
    realtorDetails: '',
    nationalDoNotCallRegistry: '',
    howDidYouHear: '',
    additionalFinancialInfo: '',
  },
  documents: {
    identity: [],
    income: [],
    employment: [],
    property: [],
    financial: [],
    additional: [],
  },
};

// Simple UI Components
const Input = ({ label, value, onChangeText, placeholder, required, error, keyboardType = 'default', secureTextEntry = false, style, multiline = false }: any) => (
  <View style={{ marginBottom: spacing.lg }}>
    {label && (
      <Text style={styles.inputLabel}>
        {label}
        {required && <Text style={{ color: colors.error }}> *</Text>}
      </Text>
    )}
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      keyboardType={keyboardType}
      secureTextEntry={secureTextEntry}
      multiline={multiline}
      style={[styles.input, error && { borderColor: colors.error }, style]}
      placeholderTextColor={colors.textMuted}
    />
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

const Select = ({ label, value, onValueChange, options, required, error, placeholder = "Select an option" }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((option: any) => option.value === value);

  return (
    <View style={{ marginBottom: spacing.lg }}>
      {label && (
        <Text style={styles.inputLabel}>
          {label}
          {required && <Text style={{ color: colors.error }}> *</Text>}
        </Text>
      )}
      
      <TouchableOpacity
        style={[styles.selectTrigger, error && { borderColor: colors.error }]}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text 
          style={[
            styles.selectTriggerText,
            !selectedOption && styles.selectPlaceholder
          ]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Ionicons 
          name={isOpen ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={colors.textSecondary} 
        />
      </TouchableOpacity>

      {isOpen && (
        <View style={styles.selectDropdown}>
          <ScrollView 
            style={styles.selectDropdownScroll}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
          >
            {options.map((option: any) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.selectDropdownOption,
                  value === option.value && styles.selectDropdownOptionSelected
                ]}
                onPress={() => {
                  onValueChange(option.value);
                  setIsOpen(false);
                }}
              >
                <Text 
                  style={[
                    styles.selectDropdownOptionText,
                    value === option.value && styles.selectDropdownOptionTextSelected
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {option.label}
                </Text>
                {value === option.value && (
                  <Ionicons name="checkmark" size={16} color={colors.accent} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};


// GoRascal UI Components
const ButtonGroup = ({ label, options, selectedValue, onValueChange, required }: any) => (
  <View style={{ marginBottom: spacing.lg }}>
    {label && (
      <Text style={styles.inputLabel}>
        {label}
        {required && <Text style={{ color: colors.error }}> *</Text>}
      </Text>
    )}
    <View style={styles.buttonGroupContainer}>
      {options.map((option: any) => (
        <TouchableOpacity
          key={option.value}
          style={[
            styles.buttonGroupItem,
            selectedValue === option.value && styles.buttonGroupItemSelected
          ]}
          onPress={() => onValueChange(option.value)}
        >
          <Text 
            style={[
              styles.buttonGroupText,
              selectedValue === option.value && styles.buttonGroupTextSelected
            ]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

const YesNoButtons = ({ label, value, onChange, required }: any) => (
  <View style={{ marginBottom: spacing.lg }}>
    <Text style={styles.inputLabel}>
      {label}
      {required && <Text style={{ color: colors.error }}> *</Text>}
    </Text>
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <TouchableOpacity
        style={[styles.yesNoButton, value === 'Yes' && styles.yesNoButtonSelected]}
        onPress={() => onChange('Yes')}
      >
        <Text style={[styles.yesNoButtonText, value === 'Yes' && styles.yesNoButtonTextSelected]}>
          Yes
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.yesNoButton, value === 'No' && styles.yesNoButtonSelected]}
        onPress={() => onChange('No')}
      >
        <Text style={[styles.yesNoButtonText, value === 'No' && styles.yesNoButtonTextSelected]}>
          No
        </Text>
      </TouchableOpacity>
    </View>
  </View>
);

const Checkbox = ({ label, checked, onPress }: any) => (
  <TouchableOpacity
    style={styles.checkboxContainer}
    onPress={onPress}
  >
    <View style={[styles.checkboxBox, checked && styles.checkboxBoxChecked]}>
      {checked && <Ionicons name="checkmark" size={16} color={colors.surface} />}
    </View>
    <Text style={styles.checkboxText}>{label}</Text>
  </TouchableOpacity>
);

// Add Co-Borrower Modal Component
const AddCoBorrowerModal = ({ visible, onClose, onSave }: any) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSpouse, setIsSpouse] = useState(false);
  const [spouseCanComplete, setSpouseCanComplete] = useState(false);

  const handleSave = () => {
    if (!firstName || !lastName || !email || !phone) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    
    onSave({
      firstName,
      lastName,
      email,
      phone,
      isSpouse,
      spouseCanComplete: isSpouse ? spouseCanComplete : false,
    });
    
    // Reset form
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setIsSpouse(false);
    setSpouseCanComplete(false);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Fill Co-Borrower's information</Text>
          <View style={{ width: 24 }} />
        </View>
        
        <ScrollView style={styles.modalContent}>
          <Input
            label="First Name"
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Required"
            required
          />
          
          <Input
            label="Last Name"
            value={lastName}
            onChangeText={setLastName}
            placeholder="Required"
            required
          />
          
          <Input
            label="Email ID"
            value={email}
            onChangeText={setEmail}
            placeholder="Required"
            keyboardType="email-address"
            required
          />
          
          <Input
            label="Phone"
            value={phone}
            onChangeText={setPhone}
            placeholder="Required"
            keyboardType="phone-pad"
            required
          />
          
          <Checkbox
            label="This borrower is applying with his/her spouse"
            checked={isSpouse}
            onPress={() => setIsSpouse(!isSpouse)}
          />
          
          {isSpouse && (
            <>
              <Text style={styles.sectionSubtitle}>Fill his/her spouse's information</Text>
              <Input
                label="First Name"
                placeholder="Required"
              />
              
              <Input
                label="Last Name"
                placeholder="Required"
              />
              
              <Input
                label="Email ID"
                placeholder="Required"
                keyboardType="email-address"
              />
              
              <Input
                label="Phone"
                placeholder="Required"
                keyboardType="phone-pad"
              />
              
              <Checkbox
                label="This borrower's spouse can complete tasks on his/her behalf"
                checked={spouseCanComplete}
                onPress={() => setSpouseCanComplete(!spouseCanComplete)}
              />
            </>
          )}
        </ScrollView>
        
        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.modalButton} onPress={onClose}>
            <Text style={styles.modalButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalPrimaryButton} onPress={handleSave}>
            <Text style={styles.modalPrimaryButtonText}>Invite</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// Add Income Modal Component
const AddIncomeModal = ({ visible, incomeType, onClose, onSave }: any) => {
  const [employmentType, setEmploymentType] = useState('');
  const [currentlyWork, setCurrentlyWork] = useState(false);
  const [primaryIncome, setPrimaryIncome] = useState(false);
  const [employerName, setEmployerName] = useState('');
  const [position, setPosition] = useState('');
  const [startDate, setStartDate] = useState('');
  const [workPhone, setWorkPhone] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [timeSpentYears, setTimeSpentYears] = useState('');
  const [timeSpentMonths, setTimeSpentMonths] = useState('');
  const [incomeDetailsType, setIncomeDetailsType] = useState('Salary');
  const [baseAmount, setBaseAmount] = useState('');
  const [bonusAmount, setBonusAmount] = useState('');
  const [commissionsAmount, setCommissionsAmount] = useState('');
  const [overtimeAmount, setOvertimeAmount] = useState('');
  const [otherAmount, setOtherAmount] = useState('');
  const [seasonalIncome, setSeasonalIncome] = useState(false);
  const [foreignIncome, setForeignIncome] = useState(false);
  const [familyEmployed, setFamilyEmployed] = useState(false);
  
  // Other income fields
  const [otherIncomeType, setOtherIncomeType] = useState('Other');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const employmentTypeOptions = [
    { label: 'Employed by Company', value: 'company' },
    { label: 'Self-Employed Company', value: 'self_employed' },
    { label: 'Military Income', value: 'military' },
  ];

  const otherIncomeOptions = [
    { label: 'Other', value: 'Other' },
    { label: 'Rental Income', value: 'Rental' },
    { label: 'Investment Income', value: 'Investment' },
    { label: 'Social Security', value: 'Social Security' },
    { label: 'Pension', value: 'Pension' },
  ];

  const handleSave = () => {
    if (incomeType === 'employment') {
      if (!employmentType || !employerName || !position) {
        Alert.alert('Error', 'Please fill in all required fields.');
        return;
      }
      
      onSave({
        employmentType,
        currentlyWork,
        primaryIncome,
        employerName,
        position,
        startDate,
        workPhone,
        officeAddress,
        timeSpentYears,
        timeSpentMonths,
        incomeDetailsType,
        baseAmount,
        bonusAmount,
        commissionsAmount,
        overtimeAmount,
        otherAmount,
        seasonalIncome,
        foreignIncome,
        familyEmployed,
      });
    } else {
      if (!amount || !description) {
        Alert.alert('Error', 'Please fill in all required fields.');
        return;
      }
      
      onSave({
        otherIncomeType,
        amount,
        description,
      });
    }
    
    // Reset form
    setEmploymentType('');
    setCurrentlyWork(false);
    setPrimaryIncome(false);
    setEmployerName('');
    setPosition('');
    setStartDate('');
    setWorkPhone('');
    setOfficeAddress('');
    setTimeSpentYears('');
    setTimeSpentMonths('');
    setIncomeDetailsType('Salary');
    setBaseAmount('');
    setBonusAmount('');
    setCommissionsAmount('');
    setOvertimeAmount('');
    setOtherAmount('');
    setSeasonalIncome(false);
    setForeignIncome(false);
    setFamilyEmployed(false);
    setOtherIncomeType('Other');
    setAmount('');
    setDescription('');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {incomeType === 'employment' ? 'Add Employment Income' : 'Other Income'}
          </Text>
          <View style={{ width: 24 }} />
        </View>
        
        <ScrollView style={styles.modalContent}>
          {incomeType === 'employment' ? (
            <>
              <Text style={styles.sectionNote}>Please let us know your employment history over the last 2 years</Text>
              
              <Select
                label="Select Employment Type"
                value={employmentType}
                onValueChange={setEmploymentType}
                options={employmentTypeOptions}
                placeholder="Select"
                required
              />
              
              <Checkbox
                label="I currently work here"
                checked={currentlyWork}
                onPress={() => setCurrentlyWork(!currentlyWork)}
              />
              
              <Checkbox
                label="My primary income"
                checked={primaryIncome}
                onPress={() => setPrimaryIncome(!primaryIncome)}
              />
              
              <Input
                label="Employer Name"
                value={employerName}
                onChangeText={setEmployerName}
                placeholder="Required"
                required
              />
              
              <Input
                label="Position"
                value={position}
                onChangeText={setPosition}
                placeholder="Required"
                required
              />
              
              <Input
                label="Start Date"
                value={startDate}
                onChangeText={setStartDate}
                placeholder="MM/DD/YYYY"
                required
              />
              
              <Input
                label="Work Phone"
                value={workPhone}
                onChangeText={setWorkPhone}
                placeholder="Required"
                keyboardType="phone-pad"
                required
              />
              
              <Input
                label="Office Address"
                value={officeAddress}
                onChangeText={setOfficeAddress}
                placeholder="Enter ZIP or City"
              />
              
              <View style={styles.timeRow}>
                <View style={styles.timeField}>
                  <Input
                    label="Time Spent (Years)"
                    value={timeSpentYears}
                    onChangeText={setTimeSpentYears}
                    placeholder="Years"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.timeField}>
                  <Input
                    label="Time Spent (Months)"
                    value={timeSpentMonths}
                    onChangeText={setTimeSpentMonths}
                    placeholder="Months"
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              <Text style={styles.sectionSubtitle}>Income Details</Text>
              
              <ButtonGroup
                options={[
                  { label: 'Salary', value: 'Salary' },
                  { label: 'Hourly', value: 'Hourly' },
                ]}
                selectedValue={incomeDetailsType}
                onValueChange={setIncomeDetailsType}
              />
              
              <View style={styles.incomeDetailsGrid}>
                <View style={styles.incomeDetailRow}>
                  <View style={styles.incomeDetailField}>
                    <Input
                      label="Base"
                      value={baseAmount}
                      onChangeText={setBaseAmount}
                      placeholder="Required"
                      keyboardType="numeric"
                      required
                    />
                  </View>
                  <View style={styles.incomeDetailFreq}>
                    <Text style={styles.incomeFreqText}>Monthly</Text>
                  </View>
                </View>
                
                <View style={styles.incomeDetailRow}>
                  <View style={styles.incomeDetailField}>
                    <Input
                      label="Bonus"
                      value={bonusAmount}
                      onChangeText={setBonusAmount}
                      placeholder="Optional"
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.incomeDetailFreq}>
                    <Text style={styles.incomeFreqText}>Annually</Text>
                  </View>
                </View>
                
                <View style={styles.incomeDetailRow}>
                  <View style={styles.incomeDetailField}>
                    <Input
                      label="Commissions"
                      value={commissionsAmount}
                      onChangeText={setCommissionsAmount}
                      placeholder="Optional"
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.incomeDetailFreq}>
                    <Text style={styles.incomeFreqText}>Annually</Text>
                  </View>
                </View>
                
                <View style={styles.incomeDetailRow}>
                  <View style={styles.incomeDetailField}>
                    <Input
                      label="Overtime"
                      value={overtimeAmount}
                      onChangeText={setOvertimeAmount}
                      placeholder="Optional"
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.incomeDetailFreq}>
                    <Text style={styles.incomeFreqText}>Monthly</Text>
                  </View>
                </View>
                
                <View style={styles.incomeDetailRow}>
                  <View style={styles.incomeDetailField}>
                    <Input
                      label="Other"
                      value={otherAmount}
                      onChangeText={setOtherAmount}
                      placeholder="Optional"
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.incomeDetailFreq}>
                    <Text style={styles.incomeFreqText}>Monthly</Text>
                  </View>
                </View>
              </View>
              
              <Checkbox
                label="Seasonal Income"
                checked={seasonalIncome}
                onPress={() => setSeasonalIncome(!seasonalIncome)}
              />
              
              <Checkbox
                label="Foreign Income"
                checked={foreignIncome}
                onPress={() => setForeignIncome(!foreignIncome)}
              />
              
              <Checkbox
                label="Employed by a family member, property seller, real estate agent, etc."
                checked={familyEmployed}
                onPress={() => setFamilyEmployed(!familyEmployed)}
              />
            </>
          ) : (
            <>
              <Text style={styles.warningText}>Note: Do not add employment, self-employment or military income here</Text>
              
              <Select
                label="Select Income"
                value={otherIncomeType}
                onValueChange={setOtherIncomeType}
                options={otherIncomeOptions}
                placeholder="Other"
                required
              />
              
              <View style={styles.incomeDetailRow}>
                <View style={styles.incomeDetailField}>
                  <Input
                    label="Amount"
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="Required"
                    keyboardType="numeric"
                    required
                  />
                </View>
                <View style={styles.incomeDetailFreq}>
                  <Text style={styles.incomeFreqText}>Monthly</Text>
                </View>
              </View>
              
              <Input
                label="Description"
                value={description}
                onChangeText={setDescription}
                placeholder="Required"
                required
              />
            </>
          )}
        </ScrollView>
        
        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.modalButton} onPress={onClose}>
            <Text style={styles.modalButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalPrimaryButton} onPress={handleSave}>
            <Text style={styles.modalPrimaryButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// Add Asset Modal Component
const AddAssetModal = ({ visible, onClose, onSave }: any) => {
  const [assetType, setAssetType] = useState('');
  const [cashOrMarketValue, setCashOrMarketValue] = useState('');

  const assetTypeOptions = [
    { label: 'Checking Account', value: 'checking_account' },
    { label: 'Savings Account', value: 'savings_account' },
    { label: 'Certificate of Deposit', value: 'certificate_of_deposit' },
    { label: 'Money Market Account', value: 'money_market_account' },
    { label: 'Investment Account', value: 'investment_account' },
    { label: 'Retirement Account (401k, IRA)', value: 'retirement_account' },
    { label: 'Stocks/Bonds', value: 'stocks_bonds' },
    { label: 'Mutual Funds', value: 'mutual_funds' },
    { label: 'Life Insurance (Cash Value)', value: 'life_insurance' },
    { label: 'Other', value: 'other' },
  ];

  const handleSave = () => {
    if (!assetType || !cashOrMarketValue) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    
    onSave({
      assetType: assetTypeOptions.find(option => option.value === assetType)?.label || assetType,
      cashOrMarketValue,
    });
    
    // Reset form
    setAssetType('');
    setCashOrMarketValue('');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Fill asset details</Text>
          <View style={{ width: 24 }} />
        </View>
        
        <ScrollView style={styles.modalContent}>
          <Select
            label="Asset Type"
            value={assetType}
            onValueChange={setAssetType}
            options={assetTypeOptions}
            placeholder="- Asset Type -"
            required
          />
          
          <Input
            label="Cash or Market Value"
            value={cashOrMarketValue}
            onChangeText={setCashOrMarketValue}
            placeholder="Required"
            keyboardType="numeric"
            required
          />
        </ScrollView>
        
        <View style={styles.modalFooter}>
          <TouchableOpacity style={styles.modalButton} onPress={onClose}>
            <Text style={styles.modalButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.modalPrimaryButton} onPress={handleSave}>
            <Text style={styles.modalPrimaryButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// Main Onboarding Screen
const OnboardingScreen = ({ navigation }: any) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<CustomerData>(initialData);
  const [showChatbot, setShowChatbot] = useState(false);
  const [voiceCommandsActive, setVoiceCommandsActive] = useState(true);
  const [showDocumentUpload, setShowDocumentUpload] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const [showAddCoBorrower, setShowAddCoBorrower] = useState(false);
  const [showAddIncome, setShowAddIncome] = useState(false);
  const [incomeType, setIncomeType] = useState('');
  const [showAddAsset, setShowAddAsset] = useState(false);
  
  const steps = [
    'Mortgage Info', 'Personal Info', 'Co-Borrowers', 'Income', 'Assets',
    'Real Estate', 'Declarations', 'Demographics', 'Credit', 'Additional Questions'
  ];

  // Auto-save functionality
  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem('customerOnboardingData', JSON.stringify(formData));
      } catch (error) {
        console.log('Save error:', error);
      }
    };
    
    const interval = setInterval(saveData, 30000); // Save every 30 seconds
    return () => clearInterval(interval);
  }, [formData]);

  const updateFormData = (section: string, data: any) => {
    setFormData(prev => ({ ...prev, [section]: { ...prev[section as keyof CustomerData], ...data } }));
  };

  const handleVoiceResult = (fieldName: string, text: string) => {
    // Parse voice input and update appropriate form field
    const [section, field] = fieldName.split('.');
    if (section && field) {
      updateFormData(section, { [field]: text });
    }
  };

  const handleVoiceCommand = (command: string) => {
    switch (command.toLowerCase()) {
      case 'next section':
        handleNext();
        break;
      case 'previous section':
      case 'go back':
        handlePrevious();
        break;
      case 'save progress':
        // Auto-save is already handled
        Alert.alert('Progress Saved', 'Your progress has been saved automatically.');
        break;
      case 'upload document':
        Alert.alert('Document Upload', 'Use the document upload sections in each form area.');
        break;
      case 'open chat':
      case 'help':
        setShowChatbot(true);
        break;
      default:
        Alert.alert('Voice Command', `Command "${command}" recognized but not implemented yet.`);
    }
  };

  const handleChatbotNavigation = (command: string) => {
    switch (command) {
      case 'next':
        handleNext();
        break;
      case 'previous':
        handlePrevious();
        break;
      default:
        break;
    }
  };

  const handleDocumentsChange = (category: string, documents: UploadedDocument[]) => {
    updateFormData('documents', {
      ...formData.documents,
      [category]: documents,
    });
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      Alert.alert('Application Complete!', 'Your customer onboarding form has been submitted successfully.', [
        { text: 'Start Over', onPress: () => { setCurrentStep(0); setFormData(initialData); } },
        { text: 'Exit', onPress: () => navigation.replace('Welcome') }
      ]);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  const renderSection = () => {
    switch (currentStep) {
      case 0: // Mortgage Info
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0 }]}>Where are you in the purchase process?</Text>
            <Select
              value={formData.mortgageInfo.purchaseStatus}
              onValueChange={(value: string) => updateFormData('mortgageInfo', { purchaseStatus: value })}
              options={[
                { label: 'Just starting to look', value: 'starting' },
                { label: 'Found a property', value: 'found' },
                { label: 'Under contract', value: 'contract' },
                { label: 'Other', value: 'other' },
              ]}
              placeholder="- Select Purchase Status -"
              required
            />

            <Text style={styles.sectionSubtitle}>What type of property are you seeking?</Text>
            <Select
              value={formData.mortgageInfo.propertyType}
              onValueChange={(value: string) => updateFormData('mortgageInfo', { propertyType: value })}
              options={[
                { label: 'Single Family', value: 'single_family' },
                { label: 'Townhouse', value: 'townhouse' },
                { label: 'Condominium', value: 'condominium' },
                { label: 'Multi-Family', value: 'multi_family' },
                { label: 'Other', value: 'other' },
              ]}
              placeholder="Single Family"
              required
            />

            <Text style={styles.sectionSubtitle}>How will you be using this property?</Text>
            <ButtonGroup
              options={[
                { label: 'Primary Residence', value: 'primary' },
                { label: 'Investment', value: 'investment' },
                { label: 'Second Home', value: 'second_home' },
              ]}
              selectedValue={formData.mortgageInfo.propertyUsage}
              onValueChange={(value: string) => updateFormData('mortgageInfo', { propertyUsage: value })}
            />

            <Checkbox
              label="I might also operate my business here"
              checked={formData.mortgageInfo.businessOperation}
              onPress={() => updateFormData('mortgageInfo', { businessOperation: !formData.mortgageInfo.businessOperation })}
            />

            <Text style={styles.sectionSubtitle}>What is a comfortable monthly housing payment?</Text>
            <Input
              value={formData.mortgageInfo.monthlyHousingPayment}
              onChangeText={(text: string) => updateFormData('mortgageInfo', { monthlyHousingPayment: text })}
              placeholder="$"
              keyboardType="numeric"
            />

            <YesNoButtons
              label="Are you currently working with a real estate agent?"
              value={formData.mortgageInfo.hasRealEstateAgent}
              onChange={(value: string) => updateFormData('mortgageInfo', { hasRealEstateAgent: value })}
            />

            <Text style={styles.sectionSubtitle}>What is the approximate price of the property you are looking at?</Text>
            <Input
              value={formData.mortgageInfo.propertyPrice}
              onChangeText={(text: string) => updateFormData('mortgageInfo', { propertyPrice: text })}
              placeholder="$"
              keyboardType="numeric"
            />

            <Text style={styles.sectionSubtitle}>How much do you have for down payment?</Text>
            <View style={styles.paymentRow}>
              <View style={styles.paymentAmount}>
                <Input
                  label="Amount ($)"
                  value={formData.mortgageInfo.downPaymentAmount}
                  onChangeText={(text: string) => updateFormData('mortgageInfo', { downPaymentAmount: text })}
                  placeholder="25,000"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.paymentPercent}>
                <Input
                  label="Percent (%)"
                  value={formData.mortgageInfo.downPaymentPercent}
                  onChangeText={(text: string) => updateFormData('mortgageInfo', { downPaymentPercent: text })}
                  placeholder="20"
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>
        );

      case 1: // Personal Info
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0 }]}>Please fill your full, legal name</Text>
            <Input
              label="First Name"
              value={formData.personalInfo.firstName}
              onChangeText={(text: string) => updateFormData('personalInfo', { firstName: text })}
              placeholder="First Name"
              required
            />
            
            <Input
              label="Middle Name"
              value={formData.personalInfo.middleName}
              onChangeText={(text: string) => updateFormData('personalInfo', { middleName: text })}
              placeholder="Middle Name"
            />
            
            <Input
              label="Last Name"
              value={formData.personalInfo.lastName}
              onChangeText={(text: string) => updateFormData('personalInfo', { lastName: text })}
              placeholder="Last Name"
              required
            />
            
            <Input
              label="Suffix"
              value={formData.personalInfo.suffix}
              onChangeText={(text: string) => updateFormData('personalInfo', { suffix: text })}
              placeholder="Jr., Sr., etc."
            />

            <Checkbox
              label="I have alternate names"
              checked={formData.personalInfo.hasAlternateNames}
              onPress={() => updateFormData('personalInfo', { hasAlternateNames: !formData.personalInfo.hasAlternateNames })}
            />

            {formData.personalInfo.hasAlternateNames && (
              <Input
                value={formData.personalInfo.alternateNames}
                onChangeText={(text: string) => updateFormData('personalInfo', { alternateNames: text })}
                placeholder="Enter all names here separated by comma"
              />
            )}

            <Checkbox
              label="I have a nickname"
              checked={formData.personalInfo.hasNickname}
              onPress={() => updateFormData('personalInfo', { hasNickname: !formData.personalInfo.hasNickname })}
            />

            {formData.personalInfo.hasNickname && (
              <Input
                value={formData.personalInfo.nickname}
                onChangeText={(text: string) => updateFormData('personalInfo', { nickname: text })}
                placeholder="Enter nickname with no space"
              />
            )}

            <Text style={styles.sectionSubtitle}>Please fill your contact information</Text>
            <Input
              label="Email ID"
              value={formData.personalInfo.email}
              onChangeText={(text: string) => updateFormData('personalInfo', { email: text })}
              placeholder="Enter your email address"
              keyboardType="email-address"
              required
            />

            <Input
              label="Cell Phone"
              value={formData.personalInfo.cellPhone}
              onChangeText={(text: string) => updateFormData('personalInfo', { cellPhone: text })}
              keyboardType="phone-pad"
            />

            <View style={styles.phoneRow}>
              <View style={styles.phoneField}>
                <Input
                  label="Work Phone"
                  value={formData.personalInfo.workPhone}
                  onChangeText={(text: string) => updateFormData('personalInfo', { workPhone: text })}
                  keyboardType="phone-pad"
                  placeholder="(555) 123-4567"
                />
              </View>
              <View style={styles.extField}>
                <Input
                  label="Ext"
                  value={formData.personalInfo.workPhone}
                  onChangeText={(text: string) => updateFormData('personalInfo', { workPhone: text })}
                  keyboardType="phone-pad"
                  placeholder="1234"
                />
              </View>
            </View>

            <Input
              label="Home Phone"
              value={formData.personalInfo.homePhone}
              onChangeText={(text: string) => updateFormData('personalInfo', { homePhone: text })}
              keyboardType="phone-pad"
            />

            <Text style={styles.sectionSubtitle}>Where do you live currently?</Text>
            <Input
              value={formData.personalInfo.currentAddress}
              onChangeText={(text: string) => updateFormData('personalInfo', { currentAddress: text })}
              placeholder="Enter Address"
              required
            />

            <Checkbox
              label="My mailing address is the same as my current address"
              checked={formData.personalInfo.mailingAddressSame}
              onPress={() => updateFormData('personalInfo', { mailingAddressSame: !formData.personalInfo.mailingAddressSame })}
            />

            {!formData.personalInfo.mailingAddressSame && (
              <Input
                value={formData.personalInfo.mailingAddress}
                onChangeText={(text: string) => updateFormData('personalInfo', { mailingAddress: text })}
                placeholder="Enter Mailing Address"
              />
            )}

            <Text style={styles.sectionSubtitle}>Do you own this property or do you rent?</Text>
            <ButtonGroup
              options={[
                { label: 'Own', value: 'Own' },
                { label: 'Rent', value: 'Rent' },
                { label: 'Living Rent Free', value: 'Living Rent Free' },
              ]}
              selectedValue={formData.personalInfo.propertyOwnership}
              onValueChange={(value: string) => updateFormData('personalInfo', { propertyOwnership: value })}
            />

            <Text style={styles.sectionSubtitle}>How long have you lived there?</Text>
            <View style={styles.timeRow}>
              <View style={styles.timeField}>
                <Input
                  label="Years"
                  value={formData.personalInfo.yearsAtAddress}
                  onChangeText={(text: string) => updateFormData('personalInfo', { yearsAtAddress: text })}
                  keyboardType="numeric"
                  placeholder="0"
                />
                <Text style={styles.inputHelper}>Years required</Text>
              </View>
              <View style={styles.timeField}>
                <Input
                  label="Months"
                  value={formData.personalInfo.monthsAtAddress}
                  onChangeText={(text: string) => updateFormData('personalInfo', { monthsAtAddress: text })}
                  keyboardType="numeric"
                  placeholder="0"
                />
                <Text style={styles.inputHelper}>Months required</Text>
              </View>
            </View>

            <YesNoButtons
              label="Are you currently active in the military or a veteran?"
              value={formData.personalInfo.isMilitaryVeteran}
              onChange={(value: string) => updateFormData('personalInfo', { isMilitaryVeteran: value })}
            />

            <Text style={styles.sectionSubtitle}>What's your residency type?</Text>
            <ButtonGroup
              options={[
                { label: 'US Citizen', value: 'US Citizen' },
                { label: 'Permanent Resident Alien', value: 'Permanent Resident Alien' },
                { label: 'Non Permanent Resident Alien', value: 'Non Permanent Resident Alien' },
              ]}
              selectedValue={formData.personalInfo.residencyType}
              onValueChange={(value: string) => updateFormData('personalInfo', { residencyType: value })}
            />

            <Text style={styles.sectionSubtitle}>What's your marital status?</Text>
            <ButtonGroup
              options={[
                { label: 'Married', value: 'Married' },
                { label: 'Unmarried', value: 'Unmarried' },
                { label: 'Separated', value: 'Separated' },
              ]}
              selectedValue={formData.personalInfo.maritalStatus}
              onValueChange={(value: string) => updateFormData('personalInfo', { maritalStatus: value })}
            />

            <YesNoButtons
              label="Do you have any dependents?"
              value={formData.personalInfo.hasDependents}
              onChange={(value: string) => updateFormData('personalInfo', { hasDependents: value })}
            />

            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Co-Borrowers</Text></Text>
          </View>
        );

      case 2: // Co-Borrowers
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0, marginBottom: spacing.xl }]}>Co-Borrowers</Text>
            
            {formData.coborowers.length === 0 ? (
              <Text style={styles.sectionNote}>No Co-Borrower has been added yet</Text>
            ) : (
              <View style={styles.coBorrowersList}>
                {formData.coborowers.map((coBorrower: any, index: number) => (
                  <View key={index} style={styles.coBorrowerCard}>
                    <View style={styles.coBorrowerHeader}>
                      <Text style={styles.coBorrowerName}>
                        {coBorrower.firstName} {coBorrower.lastName}
                      </Text>
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => {
                          const updatedCoBorrowers = formData.coborowers.filter((_, i) => i !== index);
                          updateFormData('coborowers', updatedCoBorrowers);
                        }}
                      >
                        <Ionicons name="close" size={20} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.coBorrowerEmail}>{coBorrower.email}</Text>
                    {coBorrower.isSpouse && (
                      <Text style={styles.spouseLabel}>Spouse</Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity
              style={styles.addCoBorrowerButton}
              onPress={() => setShowAddCoBorrower(true)}
            >
              <Text style={styles.addCoBorrowerButtonText}>Add Co-Borrower</Text>
            </TouchableOpacity>

            <Checkbox
              label="I am applying solely"
              checked={formData.coBorrowerSole || false}
              onPress={() => updateFormData('coBorrowerSole', !formData.coBorrowerSole)}
            />

            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Income</Text></Text>
          </View>
        );

      case 3: // Income
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0, textAlign: 'center', fontSize: 24, fontWeight: '700' }]}>
              {(formData.personalInfo.firstName || 'Customer').toUpperCase()}
            </Text>
            <Text style={[styles.sectionNote, { textAlign: 'center', marginBottom: spacing.xl }]}>Please provide all the income details</Text>
            
            {formData.income.length === 0 ? (
              <View style={styles.incomeButtons}>
                <TouchableOpacity
                  style={styles.incomeTypeButton}
                  onPress={() => {
                    setIncomeType('employment');
                    setShowAddIncome(true);
                  }}
                >
                  <Ionicons name="add" size={16} color={colors.primary} style={{ marginRight: spacing.sm }} />
                  <Text style={styles.incomeTypeButtonText}>Employment Income</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.incomeTypeButton}
                  onPress={() => {
                    setIncomeType('other');
                    setShowAddIncome(true);
                  }}
                >
                  <Ionicons name="add" size={16} color={colors.primary} style={{ marginRight: spacing.sm }} />
                  <Text style={styles.incomeTypeButtonText}>Other Income</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.incomeList}>
                {formData.income.map((income: any, index: number) => (
                  <View key={index} style={styles.incomeCard}>
                    <View style={styles.incomeHeader}>
                      <Text style={styles.incomeTitle}>
                        {income.type === 'employment' ? 'Employment Income' : 'Other Income'}
                      </Text>
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => {
                          const updatedIncome = formData.income.filter((_, i) => i !== index);
                          updateFormData('income', updatedIncome);
                        }}
                      >
                        <Ionicons name="close" size={20} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.incomeDetails}>
                      {income.employerName && `${income.employerName} - `}
                      ${income.baseAmount || income.amount || '0'}/month
                    </Text>
                  </View>
                ))}
                
                <View style={styles.incomeButtons}>
                  <TouchableOpacity
                    style={styles.incomeTypeButton}
                    onPress={() => {
                      setIncomeType('employment');
                      setShowAddIncome(true);
                    }}
                  >
                    <Ionicons name="add" size={16} color={colors.primary} style={{ marginRight: spacing.sm }} />
                    <Text style={styles.incomeTypeButtonText}>Employment Income</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.incomeTypeButton}
                    onPress={() => {
                      setIncomeType('other');
                      setShowAddIncome(true);
                    }}
                  >
                    <Ionicons name="add" size={16} color={colors.primary} style={{ marginRight: spacing.sm }} />
                    <Text style={styles.incomeTypeButtonText}>Other Income</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Assets</Text></Text>
          </View>
        );

      case 4: // Assets
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0, textAlign: 'center', fontSize: 24, fontWeight: '700' }]}>
              {(formData.personalInfo.firstName || 'Customer').toUpperCase()}
            </Text>
            
            {formData.assets.length === 0 ? (
              <Text style={styles.sectionNote}>No asset has been added yet</Text>
            ) : (
              <View style={styles.assetsList}>
                {formData.assets.map((asset: any, index: number) => (
                  <View key={index} style={styles.assetCard}>
                    <View style={styles.assetHeader}>
                      <Text style={styles.assetTitle}>{asset.assetType}</Text>
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => {
                          const updatedAssets = formData.assets.filter((_, i) => i !== index);
                          updateFormData('assets', updatedAssets);
                        }}
                      >
                        <Ionicons name="close" size={20} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.assetValue}>${asset.cashOrMarketValue}</Text>
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity
              style={styles.addAssetButton}
              onPress={() => setShowAddAsset(true)}
            >
              <Text style={styles.addAssetButtonText}>Add Asset</Text>
            </TouchableOpacity>

            <Checkbox
              label="Don't have any asset"
              checked={formData.assetsSole || false}
              onPress={() => updateFormData('assetsSole', !formData.assetsSole)}
            />
            
            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Real Estate</Text></Text>
          </View>
        );

      case 5: // Real Estate
        return (
          <View>
            <YesNoButtons
              label="Do you own any real estate?"
              value={formData.realEstate.ownsRealEstate}
              onChange={(value: string) => updateFormData('realEstate', { ownsRealEstate: value })}
            />

            {formData.realEstate.ownsRealEstate === 'Yes' && (
              <View style={{ marginTop: spacing.xl }}>
                <Text style={styles.sectionSubtitle}>Fill real estate address and other details</Text>
                
                <Input
                  value={formData.realEstate.address}
                  onChangeText={(text: string) => updateFormData('realEstate', { address: text })}
                  placeholder="Enter Address"
                />

                <Input
                  label="Property Value *"
                  value={formData.realEstate.propertyValue}
                  onChangeText={(text: string) => updateFormData('realEstate', { propertyValue: text })}
                  placeholder="Required"
                  keyboardType="numeric"
                  required
                />

                <Select
                  label="Property Usage *"
                  value={formData.realEstate.propertyUsage}
                  onValueChange={(value: string) => updateFormData('realEstate', { propertyUsage: value })}
                  options={[
                    { label: 'Primary Residence', value: 'primary' },
                    { label: 'Second Home', value: 'second_home' },
                    { label: 'Investment Property', value: 'investment' },
                    { label: 'Other', value: 'other' },
                  ]}
                  placeholder="- Select Property Usage -"
                  required
                />

                <Select
                  label="Property Status *"
                  value={formData.realEstate.propertyStatus}
                  onValueChange={(value: string) => updateFormData('realEstate', { propertyStatus: value })}
                  options={[
                    { label: 'Owned', value: 'owned' },
                    { label: 'Pending Sale', value: 'pending_sale' },
                    { label: 'Sold', value: 'sold' },
                    { label: 'Rental', value: 'rental' },
                  ]}
                  placeholder="- Select Property Status -"
                  required
                />

                <Select
                  label="Property Type *"
                  value={formData.realEstate.propertyType}
                  onValueChange={(value: string) => updateFormData('realEstate', { propertyType: value })}
                  options={[
                    { label: 'Single Family', value: 'single_family' },
                    { label: 'Townhouse', value: 'townhouse' },
                    { label: 'Condominium', value: 'condominium' },
                    { label: 'Multi-Family', value: 'multi_family' },
                    { label: 'Other', value: 'other' },
                  ]}
                  placeholder="- Select Property Type -"
                  required
                />

                <Input
                  label="Monthly Expenses"
                  value={formData.realEstate.monthlyExpenses}
                  onChangeText={(text: string) => updateFormData('realEstate', { monthlyExpenses: text })}
                  placeholder="Ins, Maint, Taxes, etc."
                  keyboardType="numeric"
                />

                <TouchableOpacity style={styles.addPropertyButton}>
                  <Text style={styles.addPropertyButtonText}>Add another real estate property</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Declarations</Text></Text>
          </View>
        );

      case 6: // Declarations
        return (
          <View>
            <YesNoButtons
              label="Will you occupy the property as your primary residence?"
              value={formData.declarations.primaryResidence}
              onChange={(value: string) => updateFormData('declarations', { primaryResidence: value })}
            />

            <YesNoButtons
              label="Have you had an ownership interest in another property in the last three years?"
              value={formData.declarations.ownershipInterest}
              onChange={(value: string) => updateFormData('declarations', { ownershipInterest: value })}
            />

            <Text style={styles.declarationQuestion}>
              If this is a Purchase Transaction: Do you have a family relationship or business affiliation with the seller of the property?
            </Text>
            <YesNoButtons
              value={formData.declarations.familyRelationship}
              onChange={(value: string) => updateFormData('declarations', { familyRelationship: value })}
            />

            <Text style={styles.declarationQuestion}>
              Are you borrowing any money for this real estate transaction (e.g., money for your closing costs or down payment) or obtaining any money from another party, such as the seller or realtor, that you have not disclosed on this loan application?
            </Text>
            <YesNoButtons
              value={formData.declarations.borrowingMoney}
              onChange={(value: string) => updateFormData('declarations', { borrowingMoney: value })}
            />

            <Text style={styles.declarationQuestion}>
              Have you or will you be applying for a mortgage loan on another property (not the property securing this loan) on or before closing this transaction that is not disclosed on this loan application?
            </Text>
            <YesNoButtons
              value={formData.declarations.otherMortgage}
              onChange={(value: string) => updateFormData('declarations', { otherMortgage: value })}
            />

            <Text style={styles.declarationQuestion}>
              Have you or will you be applying for any new credit (e.g., installment loan, credit card, etc.) on or before closing this loan that is not disclosed on this application?
            </Text>
            <YesNoButtons
              value={formData.declarations.newCredit}
              onChange={(value: string) => updateFormData('declarations', { newCredit: value })}
            />

            <Text style={styles.declarationQuestion}>
              Will this property be subject to a lien that could take priority over the first mortgage lien, such as a clean energy lien paid through your property taxes (e.g., the Property Assessed Clean Energy Program)?
            </Text>
            <YesNoButtons
              value={formData.declarations.propertyLien}
              onChange={(value: string) => updateFormData('declarations', { propertyLien: value })}
            />

            <YesNoButtons
              label="Are you a co-signer or guarantor on any debt or loan that is not disclosed on this application?"
              value={formData.declarations.coSignerGuarantor}
              onChange={(value: string) => updateFormData('declarations', { coSignerGuarantor: value })}
            />

            <YesNoButtons
              label="Are there any outstanding judgements against you?"
              value={formData.declarations.outstandingJudgements}
              onChange={(value: string) => updateFormData('declarations', { outstandingJudgements: value })}
            />

            <YesNoButtons
              label="Are you currently delinquent or in default on a Federal debt?"
              value={formData.declarations.federalDebt}
              onChange={(value: string) => updateFormData('declarations', { federalDebt: value })}
            />

            <YesNoButtons
              label="Are you a party to a lawsuit in which you potentially have any personal financial liability?"
              value={formData.declarations.lawsuit}
              onChange={(value: string) => updateFormData('declarations', { lawsuit: value })}
            />

            <YesNoButtons
              label="Have you conveyed title to any property in lieu of foreclosure in the past 7 years?"
              value={formData.declarations.conveyedTitle}
              onChange={(value: string) => updateFormData('declarations', { conveyedTitle: value })}
            />

            <Text style={styles.declarationQuestion}>
              Within the past 7 years, have you completed a pre-foreclosure sale or short sale, whereby the property was sold to a third party and the Lender agreed to accept less than the outstanding mortgage balance due?
            </Text>
            <YesNoButtons
              value={formData.declarations.preForeclosureSale}
              onChange={(value: string) => updateFormData('declarations', { preForeclosureSale: value })}
            />

            <YesNoButtons
              label="Have you had property foreclosed upon in the last 7 years?"
              value={formData.declarations.propertyForeclosed}
              onChange={(value: string) => updateFormData('declarations', { propertyForeclosed: value })}
            />

            <YesNoButtons
              label="Have you declared bankruptcy within the past 7 years?"
              value={formData.declarations.bankruptcy}
              onChange={(value: string) => updateFormData('declarations', { bankruptcy: value })}
            />

            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Demographics</Text></Text>
          </View>
        );

      case 7: // Demographics
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0 }]}>Fill your Race, Ethnicity and Gender Information</Text>
            <Text style={styles.demographicsDisclaimer}>
              The purpose of collecting this information is to help ensure that all applicants are treated fairly and that the 
              housing needs of communities and neighborhoods are being fulfilled. For residential mortgage lending, Federal law 
              requires that we ask applicants for their demographic information (ethnicity, sex, and race) in order to monitor our 
              compliance with equal credit opportunity, fair housing, and home mortgage disclosure laws. You are not required to 
              provide this information, but are encouraged to do so. You may select one or more designations for "Ethnicity" and 
              one or more designations for "Race". The law provides that we may not discriminate on the basis of this 
              information, or on whether you choose to provide it. However, if you choose not to provide the information and you 
              have made this application in person, Federal regulations require us to note your ethnicity, sex, and race on the 
              basis of visual observation or surname. The law also provides that we may not discriminate on the basis of age or 
              marital status information you provide in this application. If you do not wish to provide some or all of this 
              information, please check below.
            </Text>

            <Text style={styles.demographicsSection}>Race</Text>
            
            <Checkbox
              label="American Indian / Alaska Native"
              checked={formData.demographics.race?.americanIndian || false}
              onPress={() => updateFormData('demographics', {
                race: { ...formData.demographics.race, americanIndian: !formData.demographics.race?.americanIndian }
              })}
            />
            
            {formData.demographics.race?.americanIndian && (
              <Input
                value={formData.demographics.race?.americanIndianTribe || ''}
                onChangeText={(text: string) => updateFormData('demographics', {
                  race: { ...formData.demographics.race, americanIndianTribe: text }
                })}
                placeholder="Enter enrolled or principal tribe"
              />
            )}

            <Checkbox
              label="Asian"
              checked={formData.demographics.race?.asian || false}
              onPress={() => updateFormData('demographics', {
                race: { ...formData.demographics.race, asian: !formData.demographics.race?.asian }
              })}
            />

            {formData.demographics.race?.asian && (
              <View style={styles.checkboxGrid}>
                <Checkbox
                  label="Asian Indian"
                  checked={formData.demographics.race?.asianIndian || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, asianIndian: !formData.demographics.race?.asianIndian }
                  })}
                />
                <Checkbox
                  label="Chinese"
                  checked={formData.demographics.race?.chinese || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, chinese: !formData.demographics.race?.chinese }
                  })}
                />
                <Checkbox
                  label="Filipino"
                  checked={formData.demographics.race?.filipino || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, filipino: !formData.demographics.race?.filipino }
                  })}
                />
                <Checkbox
                  label="Japanese"
                  checked={formData.demographics.race?.japanese || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, japanese: !formData.demographics.race?.japanese }
                  })}
                />
                <Checkbox
                  label="Korean"
                  checked={formData.demographics.race?.korean || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, korean: !formData.demographics.race?.korean }
                  })}
                />
                <Checkbox
                  label="Vietnamese"
                  checked={formData.demographics.race?.vietnamese || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, vietnamese: !formData.demographics.race?.vietnamese }
                  })}
                />
                <Checkbox
                  label="Other Asian"
                  checked={formData.demographics.race?.otherAsian || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, otherAsian: !formData.demographics.race?.otherAsian }
                  })}
                />
              </View>
            )}

            {formData.demographics.race?.otherAsian && (
              <Input
                value={formData.demographics.race?.otherAsianSpecify || ''}
                onChangeText={(text: string) => updateFormData('demographics', {
                  race: { ...formData.demographics.race, otherAsianSpecify: text }
                })}
                placeholder="If other, then please specify"
              />
            )}

            <Checkbox
              label="Black Or African American"
              checked={formData.demographics.race?.blackAfrican || false}
              onPress={() => updateFormData('demographics', {
                race: { ...formData.demographics.race, blackAfrican: !formData.demographics.race?.blackAfrican }
              })}
            />

            <Checkbox
              label="Native Hawaiian / Pacific Islander"
              checked={formData.demographics.race?.nativeHawaiian || false}
              onPress={() => updateFormData('demographics', {
                race: { ...formData.demographics.race, nativeHawaiian: !formData.demographics.race?.nativeHawaiian }
              })}
            />

            {formData.demographics.race?.nativeHawaiian && (
              <View style={styles.checkboxGrid}>
                <Checkbox
                  label="Native Hawaiian"
                  checked={formData.demographics.race?.nativeHawaiianNative || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, nativeHawaiianNative: !formData.demographics.race?.nativeHawaiianNative }
                  })}
                />
                <Checkbox
                  label="Samoan"
                  checked={formData.demographics.race?.samoan || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, samoan: !formData.demographics.race?.samoan }
                  })}
                />
                <Checkbox
                  label="Guamanian Or Chamorro"
                  checked={formData.demographics.race?.guamanian || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, guamanian: !formData.demographics.race?.guamanian }
                  })}
                />
                <Checkbox
                  label="Other Pacific Islander"
                  checked={formData.demographics.race?.otherPacific || false}
                  onPress={() => updateFormData('demographics', {
                    race: { ...formData.demographics.race, otherPacific: !formData.demographics.race?.otherPacific }
                  })}
                />
              </View>
            )}

            {formData.demographics.race?.otherPacific && (
              <Input
                value={formData.demographics.race?.otherPacificSpecify || ''}
                onChangeText={(text: string) => updateFormData('demographics', {
                  race: { ...formData.demographics.race, otherPacificSpecify: text }
                })}
                placeholder="If other, then please specify"
              />
            )}

            <Checkbox
              label="White"
              checked={formData.demographics.race?.white || false}
              onPress={() => updateFormData('demographics', {
                race: { ...formData.demographics.race, white: !formData.demographics.race?.white }
              })}
            />

            <Checkbox
              label="Do not wish to provide"
              checked={formData.demographics.race?.doNotWishToProvide || false}
              onPress={() => updateFormData('demographics', {
                race: { ...formData.demographics.race, doNotWishToProvide: !formData.demographics.race?.doNotWishToProvide }
              })}
            />

            <Text style={styles.demographicsSection}>Ethnicity</Text>
            
            <Checkbox
              label="Hispanic/Latino"
              checked={formData.demographics.ethnicity?.hispanicLatino || false}
              onPress={() => updateFormData('demographics', {
                ethnicity: { ...formData.demographics.ethnicity, hispanicLatino: !formData.demographics.ethnicity?.hispanicLatino }
              })}
            />

            {formData.demographics.ethnicity?.hispanicLatino && (
              <View style={styles.checkboxGrid}>
                <Checkbox
                  label="Cuban"
                  checked={formData.demographics.ethnicity?.cuban || false}
                  onPress={() => updateFormData('demographics', {
                    ethnicity: { ...formData.demographics.ethnicity, cuban: !formData.demographics.ethnicity?.cuban }
                  })}
                />
                <Checkbox
                  label="Mexican"
                  checked={formData.demographics.ethnicity?.mexican || false}
                  onPress={() => updateFormData('demographics', {
                    ethnicity: { ...formData.demographics.ethnicity, mexican: !formData.demographics.ethnicity?.mexican }
                  })}
                />
                <Checkbox
                  label="Puerto Rican"
                  checked={formData.demographics.ethnicity?.puertoRican || false}
                  onPress={() => updateFormData('demographics', {
                    ethnicity: { ...formData.demographics.ethnicity, puertoRican: !formData.demographics.ethnicity?.puertoRican }
                  })}
                />
                <Checkbox
                  label="Other"
                  checked={formData.demographics.ethnicity?.other || false}
                  onPress={() => updateFormData('demographics', {
                    ethnicity: { ...formData.demographics.ethnicity, other: !formData.demographics.ethnicity?.other }
                  })}
                />
              </View>
            )}

            {formData.demographics.ethnicity?.other && (
              <Input
                value={formData.demographics.ethnicity?.otherSpecify || ''}
                onChangeText={(text: string) => updateFormData('demographics', {
                  ethnicity: { ...formData.demographics.ethnicity, otherSpecify: text }
                })}
                placeholder="If other, then please specify"
              />
            )}

            <Checkbox
              label="Not Hispanic/Latino"
              checked={formData.demographics.ethnicity?.notHispanicLatino || false}
              onPress={() => updateFormData('demographics', {
                ethnicity: { ...formData.demographics.ethnicity, notHispanicLatino: !formData.demographics.ethnicity?.notHispanicLatino }
              })}
            />

            <Checkbox
              label="Do not wish to provide"
              checked={formData.demographics.ethnicity?.doNotWishToProvide || false}
              onPress={() => updateFormData('demographics', {
                ethnicity: { ...formData.demographics.ethnicity, doNotWishToProvide: !formData.demographics.ethnicity?.doNotWishToProvide }
              })}
            />

            <Text style={styles.demographicsSection}>Gender</Text>
            
            <Checkbox
              label="Male"
              checked={formData.demographics.gender?.male || false}
              onPress={() => updateFormData('demographics', {
                gender: { ...formData.demographics.gender, male: !formData.demographics.gender?.male }
              })}
            />

            <Checkbox
              label="Female"
              checked={formData.demographics.gender?.female || false}
              onPress={() => updateFormData('demographics', {
                gender: { ...formData.demographics.gender, female: !formData.demographics.gender?.female }
              })}
            />

            <Checkbox
              label="Do not wish to provide"
              checked={formData.demographics.gender?.doNotWishToProvide || false}
              onPress={() => updateFormData('demographics', {
                gender: { ...formData.demographics.gender, doNotWishToProvide: !formData.demographics.gender?.doNotWishToProvide }
              })}
            />

            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Credit</Text></Text>
          </View>
        );

      case 8: // Credit
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0 }]}>What is your date of birth?</Text>
            <View style={styles.dateOfBirthRow}>
              <View style={styles.dateField}>
                <Input
                  value={formData.credit.dateOfBirth}
                  onChangeText={(text: string) => updateFormData('credit', { dateOfBirth: text })}
                  placeholder="MM/DD/YYYY"
                />
              </View>
              <View style={styles.ageField}>
                <Input
                  value={formData.credit.age}
                  onChangeText={(text: string) => updateFormData('credit', { age: text })}
                  placeholder="Age"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <Text style={styles.sectionSubtitle}>What is your Social Security Number?</Text>
            <Input
              value={formData.credit.socialSecurityNumber}
              onChangeText={(text: string) => updateFormData('credit', { socialSecurityNumber: text })}
              keyboardType="numeric"
              secureTextEntry
            />

            <View style={styles.securityNotice}>
              <Ionicons name="shield-checkmark" size={16} color={colors.success} />
              <Text style={styles.securityNoticeText}>
                Your application and all personal information are safely stored on secured encrypted servers
              </Text>
            </View>

            <Text style={styles.sectionSubtitle}>Confirm Social Security Number</Text>
            <Input
              value={formData.credit.confirmSocialSecurityNumber}
              onChangeText={(text: string) => updateFormData('credit', { confirmSocialSecurityNumber: text })}
              keyboardType="numeric"
              secureTextEntry
            />

            <Text style={styles.sectionSubtitle}>What is your estimated credit score?</Text>
            <Select
              value={formData.credit.estimatedCreditScore}
              onValueChange={(value: string) => updateFormData('credit', { estimatedCreditScore: value })}
              options={[
                { label: 'Excellent (740+)', value: 'excellent' },
                { label: 'Good (670-739)', value: 'good' },
                { label: 'Fair (580-669)', value: 'fair' },
                { label: 'Poor (Below 580)', value: 'poor' },
                { label: 'I don\'t know', value: 'unknown' },
              ]}
              placeholder="- Select Credit Score -"
            />

            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Additional Questions</Text></Text>
          </View>
        );

      case 9: // Additional Questions
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0 }]}>How many properties do you own?</Text>
            <Select
              value={formData.additionalQuestions.propertiesOwned}
              onValueChange={(value: string) => updateFormData('additionalQuestions', { propertiesOwned: value })}
              options={[
                { label: '0', value: '0' },
                { label: '1', value: '1' },
                { label: '2', value: '2' },
                { label: '3', value: '3' },
                { label: '4+', value: '4+' },
              ]}
              placeholder="- Select -"
            />

            <YesNoButtons
              label="Do you have a solar panels on your home?"
              value={formData.additionalQuestions.solarPanels}
              onChange={(value: string) => updateFormData('additionalQuestions', { solarPanels: value })}
            />

            <YesNoButtons
              label="Are you currently working with a realtor?"
              value={formData.additionalQuestions.workingWithRealtor}
              onChange={(value: string) => updateFormData('additionalQuestions', { workingWithRealtor: value })}
            />

            {formData.additionalQuestions.workingWithRealtor === 'Yes' && (
              <View>
                <Text style={styles.sectionSubtitle}>If yes to realtor, what is their name and phone number?</Text>
                <Input
                  value={formData.additionalQuestions.realtorDetails}
                  onChangeText={(text: string) => updateFormData('additionalQuestions', { realtorDetails: text })}
                  placeholder="Enter realtor name and phone number"
                  multiline
                  style={{ minHeight: 80 }}
                />
              </View>
            )}

            <Text style={styles.longQuestionText}>
              Credit bureaus, such as Equifax, Experian, and TransUnion, may sell your information. Do we have your 
              permission to register your phone number on the National Do Not Call Registry? Please select "yes" if you 
              would like us to assist you in reducing unwanted calls from other marketers including mortgage companies.
            </Text>
            <YesNoButtons
              value={formData.additionalQuestions.nationalDoNotCallRegistry}
              onChange={(value: string) => updateFormData('additionalQuestions', { nationalDoNotCallRegistry: value })}
            />

            <Text style={styles.sectionSubtitle}>How did you hear about us?</Text>
            <Select
              value={formData.additionalQuestions.howDidYouHear}
              onValueChange={(value: string) => updateFormData('additionalQuestions', { howDidYouHear: value })}
              options={[
                { label: 'Google Search', value: 'google' },
                { label: 'Facebook', value: 'facebook' },
                { label: 'Referral', value: 'referral' },
                { label: 'Advertisement', value: 'advertisement' },
                { label: 'Other', value: 'other' },
              ]}
              placeholder="Select"
            />

            <Text style={styles.sectionSubtitle}>Anything else we should know about your financial situation?</Text>
            <Input
              value={formData.additionalQuestions.additionalFinancialInfo}
              onChangeText={(text: string) => updateFormData('additionalQuestions', { additionalFinancialInfo: text })}
              placeholder="Enter any additional information..."
              multiline
              style={{ minHeight: 100 }}
            />

            <Text style={styles.nextStepInfo}>Next is <Text style={styles.nextStepHighlight}>Review and Submit</Text></Text>
          </View>
        );

      case 9: // Review and Submit (index 9, the last step)
        return (
          <View>
            <Text style={[styles.sectionSubtitle, { marginTop: 0 }]}>Quickly review all the details and proceed to submit</Text>
            
            {/* Mortgage Info Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>Mortgage Info</Text>
                <Text style={styles.reviewErrorCount}>3 Errors found</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.reviewContent}>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Loan Purpose</Text>
                  <Text style={styles.reviewValue}>Purchase</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, styles.reviewError]}>Purchase Process</Text>
                  <Text style={[styles.reviewValue, styles.reviewError]}>--</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Property Type</Text>
                  <Text style={styles.reviewValue}>Single Family</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Property Usage</Text>
                  <Text style={styles.reviewValue}>Primary Residence</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, styles.reviewError]}>Property Value</Text>
                  <Text style={[styles.reviewValue, styles.reviewError]}>--</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, styles.reviewError]}>Down Payment</Text>
                  <Text style={[styles.reviewValue, styles.reviewError]}>--</Text>
                </View>
              </View>
            </View>

            {/* Personal Info Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>Personal Info</Text>
                <Text style={styles.reviewErrorCount}>4 Errors found</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.reviewContent}>
                <Text style={styles.reviewPersonName}>{`${formData.personalInfo.firstName || ''} ${formData.personalInfo.lastName || ''}`.trim().toUpperCase() || 'CUSTOMER NAME'}</Text>
                <View style={styles.reviewRow}>
                  <Text style={styles.reviewLabel}>Email</Text>
                  <Text style={styles.reviewValue}>{formData.personalInfo.email || '--'}</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, styles.reviewError]}>Contact Number</Text>
                  <Text style={[styles.reviewValue, styles.reviewError]}>--</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, styles.reviewError]}>Current Address</Text>
                  <Text style={[styles.reviewValue, styles.reviewError]}>--</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, styles.reviewError]}>Military or Veteran</Text>
                  <Text style={[styles.reviewValue, styles.reviewError]}>--</Text>
                </View>
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, styles.reviewError]}>Residency Type</Text>
                  <Text style={[styles.reviewValue, styles.reviewError]}>--</Text>
                </View>
              </View>
            </View>

            {/* Co-Borrowers Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>No Co-Borrowers</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Income Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>No Income</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Assets Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>No Assets</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Real Estate Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>No Real Estate</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Declarations Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>Declarations</Text>
                <Text style={styles.reviewErrorCount}>14 Errors found</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.reviewContent}>
                <View style={styles.reviewLegalDisclosures}>
                  <Ionicons name="document-text" size={16} color={colors.textSecondary} />
                  <Text style={styles.reviewLegalTitle}>Legal Disclosures</Text>
                </View>
                <View style={styles.reviewDeclarationsList}>
                  <Text style={styles.reviewDeclarationItem}>Intent to occupy property as primary residence: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Affiliation with seller: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Borrowing for the down payment: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Applying for mortgage loan on another property: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Applying for new credit: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Property subject to lien: --</Text>
                  <Text style={styles.reviewDeclarationItem}>A co-maker or endorser: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Outstanding judgements: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Delinquent or in default: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Party to a lawsuit: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Title conveyed to any property: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Made a pre-foreclosure or short sale: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Foreclosures: --</Text>
                  <Text style={styles.reviewDeclarationItem}>Bankruptcies: --</Text>
                </View>
              </View>
            </View>

            {/* Demographics Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>Demographics</Text>
                <Text style={styles.reviewErrorCount}>3 Errors found</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.reviewContent}>
                <View style={styles.reviewDemographicItem}>
                  <Ionicons name="person" size={16} color={colors.textSecondary} />
                  <View style={styles.reviewDemographicContent}>
                    <Text style={styles.reviewDemographicTitle}>Race</Text>
                    <Text style={styles.reviewDemographicValue}>--</Text>
                  </View>
                </View>
                <View style={styles.reviewDemographicItem}>
                  <Ionicons name="people" size={16} color={colors.textSecondary} />
                  <View style={styles.reviewDemographicContent}>
                    <Text style={styles.reviewDemographicTitle}>Ethnicity</Text>
                    <Text style={styles.reviewDemographicValue}>--</Text>
                  </View>
                </View>
                <View style={styles.reviewDemographicItem}>
                  <Ionicons name="male-female" size={16} color={colors.textSecondary} />
                  <View style={styles.reviewDemographicContent}>
                    <Text style={styles.reviewDemographicTitle}>Gender</Text>
                    <Text style={styles.reviewDemographicValue}>--</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Credit Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>Credit</Text>
                <Text style={styles.reviewErrorCount}>2 Errors found</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.reviewContent}>
                <View style={styles.reviewDemographicItem}>
                  <Ionicons name="calendar" size={16} color={colors.textSecondary} />
                  <View style={styles.reviewDemographicContent}>
                    <Text style={styles.reviewDemographicTitle}>Birth Date</Text>
                    <Text style={styles.reviewDemographicValue}>--</Text>
                  </View>
                </View>
                <View style={styles.reviewDemographicItem}>
                  <Ionicons name="card" size={16} color={colors.textSecondary} />
                  <View style={styles.reviewDemographicContent}>
                    <Text style={styles.reviewDemographicTitle}>Social Security Number</Text>
                    <Text style={styles.reviewDemographicValue}>--</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Additional Questions Section */}
            <View style={styles.reviewSection}>
              <View style={styles.reviewSectionHeader}>
                <Text style={styles.reviewSectionTitle}>Additional Questions</Text>
                <Text style={styles.reviewErrorCount}>1 Error found</Text>
                <TouchableOpacity style={styles.reviewEditButton}>
                  <Ionicons name="pencil" size={14} color={colors.textSecondary} />
                  <Text style={styles.reviewEditText}>Edit</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.reviewContent}>
                <Text style={styles.reviewQuestionItem}>How many properties do you own?</Text>
                <Text style={styles.reviewAnswerValue}>--</Text>
                <Text style={styles.reviewQuestionItem}>Do you have a solar panels on your home?</Text>
                <Text style={styles.reviewAnswerValue}>--</Text>
                <Text style={styles.reviewQuestionItem}>Are you currently working with a realtor?</Text>
                <Text style={styles.reviewAnswerValue}>--</Text>
                <Text style={styles.reviewQuestionItem}>If yes to realtor, what is their name and phone number?</Text>
                <Text style={styles.reviewAnswerValue}>--</Text>
                <Text style={styles.reviewQuestionLong}>
                  Credit bureaus, such as Equifax, Experian, and TransUnion, may sell your information. Do we have your 
                  permission to register your phone number on the National Do Not Call Registry? Please select "yes" if you 
                  would like us to assist you in reducing unwanted calls from other marketers including mortgage companies.
                </Text>
                <Text style={styles.reviewAnswerValue}>--</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.proceedButton}>
              <Text style={styles.proceedButtonText}>Proceed to Consents</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.surface} style={{ marginLeft: spacing.sm }} />
            </TouchableOpacity>
          </View>
        );

      default:
        return (
          <View>
            <Text style={styles.sectionSubtitle}>Section Not Implemented</Text>
            <Text style={styles.sectionNote}>
              This section is coming soon.
            </Text>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.stepCounter}>Step {currentStep + 1} of {steps.length}</Text>
          <Text style={styles.progressText}>{Math.round(progress)}% Complete</Text>
        </View>
        
        <Text style={styles.sectionTitle}>{steps[currentStep]}</Text>
        
        {/* Progress Bar */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.card}>
            {renderSection()}
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.button}
            onPress={handlePrevious}
            disabled={currentStep === 0}
          >
            <Text style={[styles.buttonText, { opacity: currentStep === 0 ? 0.5 : 1 }]} numberOfLines={1} ellipsizeMode="tail">← Previous</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleNext}
          >
            <Text style={styles.primaryButtonText} numberOfLines={1} ellipsizeMode="tail">
              {currentStep === steps.length - 1 ? 'Submit Application' : 'Save & Continue →'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Floating Action Buttons */}
      <View style={styles.floatingButtons}>
        <TouchableOpacity
          style={styles.voiceCommandButton}
          onPress={() => {
            Alert.alert('Voice Commands', 'Voice commands feature ready! Say "next section", "previous section", or "help" to navigate.');
          }}
        >
          <Ionicons name="mic" size={24} color={colors.surface} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={() => setShowDocumentUpload(true)}
        >
          <Ionicons name="cloud-upload" size={24} color={colors.surface} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => setShowChatbot(true)}
        >
          <Ionicons name="chatbubble-ellipses" size={24} color={colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Document Upload Modal */}
      <Modal
        visible={showDocumentUpload}
        animationType="slide"
        onRequestClose={() => setShowDocumentUpload(false)}
      >
        <DocumentUploadScreen
          onClose={() => setShowDocumentUpload(false)}
          onFilesChange={setUploadedFiles}
          existingFiles={uploadedFiles}
        />
      </Modal>

      {/* Chatbot Modal */}
      <Chatbot
        currentSection={steps[currentStep].toLowerCase().replace(' ', '')}
        applicationData={formData}
        onFormDataUpdate={(data) => setFormData(prev => ({ ...prev, ...data }))}
        onNavigationCommand={handleChatbotNavigation}
        isVisible={showChatbot}
        onClose={() => setShowChatbot(false)}
      />

      {/* Add Co-Borrower Modal */}
      <AddCoBorrowerModal
        visible={showAddCoBorrower}
        onClose={() => setShowAddCoBorrower(false)}
        onSave={(coBorrowerData) => {
          const updatedCoBorrowers = [...formData.coborowers, coBorrowerData];
          updateFormData('coborowers', updatedCoBorrowers);
          setShowAddCoBorrower(false);
        }}
      />

      {/* Add Income Modal */}
      <AddIncomeModal
        visible={showAddIncome}
        incomeType={incomeType}
        onClose={() => setShowAddIncome(false)}
        onSave={(incomeData) => {
          const updatedIncome = [...formData.income, { ...incomeData, type: incomeType }];
          updateFormData('income', updatedIncome);
          setShowAddIncome(false);
        }}
      />

      {/* Add Asset Modal */}
      <AddAssetModal
        visible={showAddAsset}
        onClose={() => setShowAddAsset(false)}
        onSave={(assetData) => {
          const updatedAssets = [...formData.assets, assetData];
          updateFormData('assets', updatedAssets);
          setShowAddAsset(false);
        }}
      />
    </View>
  );
};

// App component and navigation setup
const App = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.surface, paddingHorizontal: 24, paddingTop: 50, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  stepCounter: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  progressText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  progressBar: { height: 6, backgroundColor: colors.borderLight, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  scrollContainer: { flex: 1 },
  content: { padding: 24 },
  card: { backgroundColor: colors.surface, borderRadius: 12, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  sectionSubtitle: { fontSize: 18, fontWeight: '600', color: colors.text, marginBottom: spacing.lg, marginTop: spacing.xl },
  sectionNote: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.lg, lineHeight: 20 },
  
  inputLabel: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  input: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: colors.text, minHeight: 50 },
  errorText: { fontSize: 12, color: colors.error, marginTop: 4 },
  
  selectTrigger: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 50 },
  selectTriggerText: { fontSize: 16, color: colors.text, flex: 1 },
  selectPlaceholder: { color: colors.textMuted },
  selectDropdown: { position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 8, marginTop: 4, zIndex: 1000, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 },
  selectDropdownScroll: { maxHeight: 200 },
  selectDropdownOption: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selectDropdownOptionSelected: { backgroundColor: colors.primary + '10' },
  selectDropdownOptionText: { fontSize: 16, color: colors.text },
  selectDropdownOptionTextSelected: { color: colors.accent },
  
  floatingButtons: { position: 'absolute', bottom: 140, right: 20, gap: 12 },
  voiceCommandButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 8 },
  uploadButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 8 },
  chatButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 8 },
  
  footer: { backgroundColor: colors.surface, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40, borderTopWidth: 1, borderTopColor: '#f3f4f6', marginBottom: 0 },
  buttonRow: { flexDirection: 'row', gap: 12 },
  button: { flex: 1, paddingVertical: 16, paddingHorizontal: 24, borderRadius: 8, borderWidth: 1.5, borderColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  primaryButton: { paddingVertical: 16, paddingHorizontal: 24, borderRadius: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.primary },
  buttonText: { fontSize: 16, fontWeight: '600', color: colors.primary, textAlign: 'center', flexShrink: 0 },
  primaryButtonText: { fontSize: 16, fontWeight: '600', color: colors.surface },

  // GoRascal styles
  buttonGroupContainer: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  buttonGroupItem: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 8, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, flex: 1, alignItems: 'center', minHeight: 48, minWidth: 100 },
  buttonGroupItemSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  buttonGroupText: { fontSize: 14, color: colors.text, fontWeight: '500', textAlign: 'center' },
  buttonGroupTextSelected: { color: colors.surface },
  yesNoButton: { paddingVertical: 14, paddingHorizontal: 32, borderRadius: 8, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface, minWidth: 80 },
  yesNoButtonSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  yesNoButtonText: { fontSize: 14, color: colors.text, fontWeight: '500', textAlign: 'center' },
  yesNoButtonTextSelected: { color: colors.surface },
  checkboxContainer: { flexDirection: 'row', alignItems: 'flex-start', marginVertical: spacing.md, paddingHorizontal: 4 },
  checkboxBox: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: colors.border, marginRight: spacing.md, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  checkboxBoxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkboxText: { fontSize: 14, color: colors.text, flex: 1, lineHeight: 20 },
  inputHelper: { fontSize: 12, color: colors.textSecondary, marginTop: 6, fontStyle: 'italic' },
  nextStepInfo: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl, paddingVertical: spacing.md },
  nextStepHighlight: { color: colors.primary, fontWeight: '600' },

  // Responsive layout styles
  nameRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  nameField: { flex: 2, minWidth: 150 },
  nameFieldSmall: { flex: 1, minWidth: 80 },
  
  phoneRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  phoneField: { flex: 3, minWidth: 180 },
  extField: { flex: 1, minWidth: 80 },
  
  timeRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  timeField: { flex: 1, minWidth: 100 },
  
  paymentRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  paymentAmount: { flex: 2, minWidth: 150 },
  paymentPercent: { flex: 1, minWidth: 100 },

  // Co-Borrower styles
  coBorrowersList: { marginBottom: spacing.lg },
  coBorrowerCard: { backgroundColor: colors.borderLight, borderRadius: 8, padding: spacing.lg, marginBottom: spacing.md },
  coBorrowerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  coBorrowerName: { fontSize: 16, fontWeight: '600', color: colors.text },
  coBorrowerEmail: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  spouseLabel: { fontSize: 12, color: colors.primary, marginTop: 4, fontWeight: '500' },
  removeButton: { padding: 4 },
  addCoBorrowerButton: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primary, borderRadius: 8, paddingVertical: 14, paddingHorizontal: 24, marginBottom: spacing.lg, alignItems: 'center' },
  addCoBorrowerButtonText: { fontSize: 16, fontWeight: '600', color: colors.primary },

  // Income styles
  incomeButtons: { marginBottom: spacing.xl },
  incomeTypeButton: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primary, borderRadius: 8, paddingVertical: 14, paddingHorizontal: 24, marginBottom: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  incomeTypeButtonText: { fontSize: 16, fontWeight: '600', color: colors.primary },
  incomeList: { marginBottom: spacing.lg },
  incomeCard: { backgroundColor: colors.borderLight, borderRadius: 8, padding: spacing.lg, marginBottom: spacing.md },
  incomeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  incomeTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  incomeDetails: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },

  // Asset styles
  assetsList: { marginBottom: spacing.lg },
  assetCard: { backgroundColor: colors.borderLight, borderRadius: 8, padding: spacing.lg, marginBottom: spacing.md },
  assetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  assetTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  assetValue: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  addAssetButton: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primary, borderRadius: 8, paddingVertical: 14, paddingHorizontal: 24, marginBottom: spacing.lg, alignItems: 'center' },
  addAssetButtonText: { fontSize: 16, fontWeight: '600', color: colors.primary },

  // Modal styles
  modalContainer: { flex: 1, backgroundColor: colors.background },
  modalHeader: { backgroundColor: colors.surface, paddingHorizontal: 24, paddingTop: 50, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.borderLight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  modalContent: { flex: 1, padding: 24 },
  modalFooter: { backgroundColor: colors.surface, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40, borderTopWidth: 1, borderTopColor: colors.borderLight, flexDirection: 'row', gap: 12 },
  modalButton: { flex: 1, paddingVertical: 16, paddingHorizontal: 24, borderRadius: 8, borderWidth: 1.5, borderColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
  modalButtonText: { fontSize: 16, fontWeight: '600', color: colors.primary },
  modalPrimaryButton: { paddingVertical: 16, paddingHorizontal: 24, borderRadius: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.primary },
  modalPrimaryButtonText: { fontSize: 16, fontWeight: '600', color: colors.surface },
  warningText: { fontSize: 14, color: colors.error, marginBottom: spacing.lg, fontStyle: 'italic' },

  // Income details grid
  incomeDetailsGrid: { marginTop: spacing.lg },
  incomeDetailRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: spacing.md, gap: spacing.sm },
  incomeDetailField: { flex: 2 },
  incomeDetailFreq: { flex: 1, paddingBottom: 14, alignItems: 'center' },
  incomeFreqText: { fontSize: 14, color: colors.textSecondary, fontWeight: '500' },

  // Real Estate styles
  addPropertyButton: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 16, marginTop: spacing.lg, alignItems: 'center' },
  addPropertyButtonText: { fontSize: 14, color: colors.textSecondary },

  // Declarations styles
  declarationQuestion: { fontSize: 16, fontWeight: '500', color: colors.text, marginBottom: spacing.md, marginTop: spacing.lg, lineHeight: 22 },

  // Demographics styles
  demographicsDisclaimer: { fontSize: 13, color: colors.textSecondary, lineHeight: 18, marginBottom: spacing.xl, fontStyle: 'italic' },
  demographicsSection: { fontSize: 18, fontWeight: '600', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
  checkboxGrid: { marginLeft: spacing.lg, marginBottom: spacing.md },

  // Credit styles
  dateOfBirthRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  dateField: { flex: 2 },
  ageField: { flex: 1 },
  securityNotice: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.success + '10', padding: spacing.md, borderRadius: 8, marginBottom: spacing.lg },
  securityNoticeText: { fontSize: 12, color: colors.success, marginLeft: spacing.sm, flex: 1, lineHeight: 16 },

  // Additional Questions styles
  longQuestionText: { fontSize: 16, fontWeight: '500', color: colors.text, marginBottom: spacing.md, marginTop: spacing.lg, lineHeight: 22 },

  // Review and Submit styles
  reviewSection: { backgroundColor: colors.surface, borderRadius: 8, marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.border },
  reviewSectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  reviewSectionTitle: { fontSize: 16, fontWeight: '600', color: colors.text, flex: 1 },
  reviewErrorCount: { fontSize: 12, color: colors.error, marginRight: spacing.md },
  reviewEditButton: { flexDirection: 'row', alignItems: 'center', padding: spacing.sm },
  reviewEditText: { fontSize: 12, color: colors.textSecondary, marginLeft: 4 },
  reviewContent: { padding: spacing.lg },
  reviewRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  reviewLabel: { fontSize: 14, color: colors.textSecondary, flex: 1 },
  reviewValue: { fontSize: 14, color: colors.text, fontWeight: '500' },
  reviewError: { color: colors.error },
  reviewPersonName: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  reviewLegalDisclosures: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  reviewLegalTitle: { fontSize: 14, fontWeight: '600', color: colors.text, marginLeft: spacing.sm },
  reviewDeclarationsList: { marginLeft: spacing.lg },
  reviewDeclarationItem: { fontSize: 12, color: colors.textSecondary, marginBottom: 4, lineHeight: 16 },
  reviewDemographicItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  reviewDemographicContent: { marginLeft: spacing.sm, flex: 1 },
  reviewDemographicTitle: { fontSize: 14, fontWeight: '500', color: colors.text },
  reviewDemographicValue: { fontSize: 12, color: colors.textSecondary },
  reviewQuestionItem: { fontSize: 14, color: colors.textSecondary, marginBottom: 4 },
  reviewQuestionLong: { fontSize: 12, color: colors.textSecondary, marginBottom: 4, lineHeight: 16 },
  reviewAnswerValue: { fontSize: 14, color: colors.text, fontWeight: '500', marginBottom: spacing.md },
  proceedButton: { backgroundColor: colors.primary, borderRadius: 8, paddingVertical: spacing.lg, paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: spacing.xl },
  proceedButtonText: { fontSize: 16, fontWeight: '600', color: colors.surface },
});

export default App;

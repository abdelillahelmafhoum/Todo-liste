import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const FAQData = [
  {
    id: 1,
    question: 'Comment ajouter une nouvelle tâche ?',
    answer:
      'Cliquez sur l\'onglet "Ajouter" dans la barre de navigation en bas. Remplissez le titre, la description, sélectionnez une catégorie et une priorité, puis cliquez sur "Ajouter la tâche".',
  },
  {
    id: 2,
    question: 'Comment modifier une tâche existante ?',
    answer:
      'Sur l\'écran d\'accueil, cliquez sur une tâche pour la sélectionner, puis appuyez sur le bouton "Modifier". Vous pouvez ensuite éditer tous les détails de la tâche.',
  },
  {
    id: 3,
    question: 'Comment supprimer une tâche ?',
    answer:
      'Balayez une tâche vers la gauche ou la droite sur l\'écran d\'accueil et appuyez sur le bouton "Supprimer". Notez que seuls les administrateurs peuvent supprimer des tâches.',
  },
  {
    id: 4,
    question: 'Quelle est la différence entre les rôles utilisateur et administrateur ?',
    answer:
      'Les utilisateurs normaux peuvent voir et ajouter des tâches, tandis que les administrateurs (ROOT) peuvent également modifier et supprimer toutes les tâches.',
  },
  {
    id: 5,
    question: 'Comment changer le thème de l\'application ?',
    answer:
      'Allez dans Profil > Préférences, puis sélectionnez le thème clair ou sombre selon votre préférence.',
  },
  {
    id: 6,
    question: 'Comment activer les notifications ?',
    answer:
      'Allez dans Profil > Notifications et activez les types de notifications que vous souhaitez recevoir (rappels, résumé quotidien, alertes prioritaires).',
  },
  {
    id: 7,
    question: 'Mes données sont-elles sauvegardées ?',
    answer:
      'Oui, toutes vos tâches et préférences sont automatiquement sauvegardées localement sur votre appareil et synchronisées avec le serveur si vous êtes connecté.',
  },
  {
    id: 8,
    question: 'Comment se déconnecter ?',
    answer:
      'Allez dans l\'onglet Profil et faites défiler jusqu\'en bas. Cliquez sur le bouton "Déconnexion" et confirmez votre choix.',
  },
];

const HelpSupportScreen = ({ navigation }) => {
  const [expandedFAQ, setExpandedFAQ] = useState(null);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [showContactForm, setShowContactForm] = useState(false);

  const toggleFAQ = (id) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmitContact = () => {
    // Validation
    if (!contactName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer votre nom');
      return;
    }

    if (!contactEmail.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer votre email');
      return;
    }

    if (!validateEmail(contactEmail)) {
      Alert.alert('Erreur', 'Veuillez entrer un email valide');
      return;
    }

    if (!contactMessage.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer votre message');
      return;
    }

    if (contactMessage.trim().length < 10) {
      Alert.alert('Erreur', 'Le message doit contenir au moins 10 caractères');
      return;
    }

    // Simulate sending message
    Alert.alert(
      'Message envoyé',
      'Merci pour votre message ! Notre équipe vous répondra dans les plus brefs délais.',
      [
        {
          text: 'OK',
          onPress: () => {
            setContactName('');
            setContactEmail('');
            setContactMessage('');
            setShowContactForm(false);
          },
        },
      ]
    );
  };

  const FAQItem = ({ item }) => {
    const isExpanded = expandedFAQ === item.id;
    return (
      <TouchableOpacity
        style={styles.faqItem}
        onPress={() => toggleFAQ(item.id)}
        activeOpacity={0.7}
      >
        <View style={styles.faqHeader}>
          <Ionicons
            name={isExpanded ? 'remove-circle' : 'add-circle'}
            size={24}
            color={isExpanded ? '#6366f1' : '#6b7280'}
          />
          <Text style={[styles.faqQuestion, isExpanded && styles.faqQuestionActive]}>
            {item.question}
          </Text>
        </View>
        {isExpanded && (
          <View style={styles.faqAnswer}>
            <Text style={styles.faqAnswerText}>{item.answer}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header Info */}
        <View style={styles.headerBox}>
          <Ionicons name="help-circle" size={48} color="#6366f1" />
          <Text style={styles.headerTitle}>Comment pouvons-nous vous aider ?</Text>
          <Text style={styles.headerSubtitle}>
            Consultez notre FAQ ou contactez-nous directement
          </Text>
        </View>

        {/* Toggle Buttons */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, !showContactForm && styles.toggleButtonActive]}
            onPress={() => setShowContactForm(false)}
          >
            <Ionicons
              name="help-buoy"
              size={20}
              color={!showContactForm ? '#fff' : '#6b7280'}
            />
            <Text
              style={[
                styles.toggleButtonText,
                !showContactForm && styles.toggleButtonTextActive,
              ]}
            >
              FAQ
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, showContactForm && styles.toggleButtonActive]}
            onPress={() => setShowContactForm(true)}
          >
            <Ionicons
              name="mail"
              size={20}
              color={showContactForm ? '#fff' : '#6b7280'}
            />
            <Text
              style={[
                styles.toggleButtonText,
                showContactForm && styles.toggleButtonTextActive,
              ]}
            >
              Contact
            </Text>
          </TouchableOpacity>
        </View>

        {/* FAQ Section */}
        {!showContactForm && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Questions fréquentes</Text>
            {FAQData.map((item) => (
              <FAQItem key={item.id} item={item} />
            ))}
          </View>
        )}

        {/* Contact Form */}
        {showContactForm && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contactez-nous</Text>
            <Text style={styles.sectionDescription}>
              Notre équipe vous répondra dans les plus brefs délais
            </Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Nom <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="#6b7280" />
                <TextInput
                  style={styles.input}
                  placeholder="Votre nom"
                  value={contactName}
                  onChangeText={setContactName}
                  maxLength={50}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Email <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color="#6b7280" />
                <TextInput
                  style={styles.input}
                  placeholder="votre.email@exemple.com"
                  value={contactEmail}
                  onChangeText={setContactEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  maxLength={100}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>
                Message <Text style={styles.required}>*</Text>
              </Text>
              <View style={[styles.inputContainer, styles.textAreaContainer]}>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Décrivez votre problème ou question..."
                  value={contactMessage}
                  onChangeText={setContactMessage}
                  multiline
                  numberOfLines={6}
                  maxLength={1000}
                  textAlignVertical="top"
                />
              </View>
              <Text style={styles.charCount}>{contactMessage.length}/1000</Text>
            </View>

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmitContact}>
              <Ionicons name="send" size={20} color="#fff" />
              <Text style={styles.submitButtonText}>Envoyer le message</Text>
            </TouchableOpacity>

            {/* Contact Info */}
            <View style={styles.contactInfo}>
              <Text style={styles.contactInfoTitle}>Autres moyens de contact</Text>
              <View style={styles.contactInfoItem}>
                <Ionicons name="mail" size={18} color="#6366f1" />
                <Text style={styles.contactInfoText}>support@todoapp.ma</Text>
              </View>
              <View style={styles.contactInfoItem}>
                <Ionicons name="call" size={18} color="#6366f1" />
                <Text style={styles.contactInfoText}>+212 5XX-XXXXXX</Text>
              </View>
              <View style={styles.contactInfoItem}>
                <Ionicons name="time" size={18} color="#6366f1" />
                <Text style={styles.contactInfoText}>Lun - Ven : 9h00 - 18h00</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    padding: 20,
  },
  headerBox: {
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 12,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  toggleButtonActive: {
    backgroundColor: '#6366f1',
  },
  toggleButtonText: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '600',
    color: '#6b7280',
  },
  toggleButtonTextActive: {
    color: '#fff',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  faqItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
  },
  faqQuestionActive: {
    color: '#6366f1',
  },
  faqAnswer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  faqAnswerText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#ef4444',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingLeft: 10,
    fontSize: 16,
    color: '#1f2937',
  },
  textAreaContainer: {
    alignItems: 'flex-start',
  },
  textArea: {
    paddingTop: 14,
    minHeight: 120,
  },
  charCount: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'right',
    marginTop: 4,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    elevation: 2,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  contactInfo: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  contactInfoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 12,
  },
  contactInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  contactInfoText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#6b7280',
  },
});

export default HelpSupportScreen;

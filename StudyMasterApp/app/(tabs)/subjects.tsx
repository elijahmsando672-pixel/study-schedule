import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, SafeAreaView, RefreshControl, ActivityIndicator, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, BookOpen, Edit, Trash2, Palette as PaletteIcon, Search, X } from 'lucide-react-native';
import { useStore } from '@/store/useStore';
import { useAppTheme } from '@/hooks/use-app-theme';
import { Subject } from '@/types';

const COLORS = [
  '#EF4444', '#F59E0B', '#10B981', '#3B82F6',
  '#6366F1', '#8B5CF6', '#EC4899', '#14B8A6',
];

export default function SubjectsScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { subjects, loadSubjects, addSubject, updateSubject, deleteSubject, isLoading } = useStore();
  const isDark = theme.text === '#f1f5f9';
const [refreshing, setRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [targetHours, setTargetHours] = useState('10');
  const [studyGuide, setStudyGuide] = useState('');
  const [editingInline, setEditingInline] = useState<number | null>(null);
  const [inlineName, setInlineName] = useState('');
  const [inlineTargetHours, setInlineTargetHours] = useState('');

  useEffect(() => {
    loadSubjects();
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Subject name is required');
      return;
    }

    try {
      if (editingSubject) {
        await updateSubject(editingSubject.id, {
          name: name.trim(),
          color,
          targetHours: parseInt(targetHours) || 10,
          studyGuide: studyGuide.trim() || undefined,
        });
        Alert.alert('Success', 'Subject updated!');
      } else {
        await addSubject({
          name: name.trim(),
          color,
          targetHours: parseInt(targetHours) || 10,
          studyGuide: studyGuide.trim() || undefined,
        });
        Alert.alert('Success', 'Subject created!');
      }
      resetForm();
    } catch (error) {
      console.error('Error saving subject:', error);
      Alert.alert('Error', 'Failed to save subject');
    }
  };

  const handleDelete = (subject: Subject) => {
    Alert.alert(
      'Delete Subject',
      `Are you sure you want to delete "${subject.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSubject(subject.id);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete subject');
            }
          },
        },
      ]
    );
  };

  const handleEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setName(subject.name);
    setColor(subject.color);
    setTargetHours(subject.targetHours.toString());
    setStudyGuide(subject.studyGuide || '');
    setShowModal(true);
  };

  const resetForm = () => {
    setName('');
    setColor(COLORS[0]);
    setTargetHours('10');
    setStudyGuide('');
    setEditingSubject(null);
    setShowModal(false);
  };

  const getProgress = (subjectId: number) => {
    const store = useStore.getState();
    const subjectSessions = store.sessions.filter(s => s.subjectId === subjectId);
    const totalMinutes = subjectSessions.reduce((acc, s) => acc + s.duration, 0);
    const subject = subjects.find(s => s.id === subjectId);
    const targetMinutes = (subject?.targetHours || 10) * 60;
    return targetMinutes > 0 ? Math.min(100, Math.round((totalMinutes / targetMinutes) * 100)) : 0;
  };

  const filteredSubjects = subjects.filter(s => !searchQuery || s.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (subjects.length === 0 && !isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.emptyContainer}>
        <BookOpen size={64} color={theme.textTertiary} />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>No subjects yet</Text>
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
          Create subjects to organize your study tasks and track progress per topic.
        </Text>
        <TouchableOpacity style={[styles.emptyBtn, { backgroundColor: theme.primary }]} onPress={() => setShowModal(true)}>
          <Plus size={20} color="#fff" />
          <Text style={styles.emptyBtnText}>Add First Subject</Text>
        </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading && subjects.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading subjects...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const startInlineEdit = (subject: Subject) => {
    setEditingInline(subject.id);
    setInlineName(subject.name);
    setInlineTargetHours(subject.targetHours.toString());
  };

  const saveInlineEdit = async (subject: Subject) => {
    try {
      await updateSubject(subject.id, {
        name: inlineName.trim(),
        targetHours: parseInt(inlineTargetHours) || 10,
      });
      setEditingInline(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to update subject');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Subjects</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{filteredSubjects.length} active subjects</Text>
        </View>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: theme.primary }]} onPress={() => setShowModal(true)}>
          <Plus size={18} color="#fff" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <View style={[styles.searchBox, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
          <Search size={16} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search subjects..."
            placeholderTextColor={theme.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color={theme.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.grid}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadSubjects().then(() => setRefreshing(false)); }} />
        }
      >
        {filteredSubjects.map((subject) => {
          const progress = getProgress(subject.id);
          const isInlineEditing = editingInline === subject.id;

          return (
            <View key={subject.id} style={[styles.card, { backgroundColor: theme.backgroundSecondary, shadowColor: theme.cardShadow }]}>
              <View style={[styles.cardHeader, { backgroundColor: subject.color }]}>
                <View style={styles.colorInfo}>
                  <PaletteIcon size={20} color="#fff" />
                  <Text style={styles.colorName}>{subject.name.slice(0, 10)}</Text>
                </View>
              </View>

              <View style={styles.cardBody}>
                {isInlineEditing ? (
                  <>
                    <TextInput
                      style={[styles.inlineInput, { borderColor: theme.border, color: theme.text }]}
                      value={inlineName}
                      onChangeText={setInlineName}
                      autoFocus
                    />
                    <TextInput
                      style={[styles.inlineInput, { borderColor: theme.border, color: theme.text }]}
                      value={inlineTargetHours}
                      onChangeText={setInlineTargetHours}
                      keyboardType="numeric"
                      placeholder="Target hours"
                      placeholderTextColor={theme.textTertiary}
                    />
                    <View style={styles.inlineActions}>
                      <TouchableOpacity style={[styles.inlineSaveBtn, { backgroundColor: theme.primary }]} onPress={() => saveInlineEdit(subject)}>
                        <Text style={styles.inlineSaveText}>Save</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.inlineCancelBtn, { borderColor: theme.border, backgroundColor: theme.backgroundSecondary }]} onPress={() => setEditingInline(null)}>
                        <Text style={[styles.inlineCancelText, { color: theme.textSecondary }]}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>{subject.name}</Text>

                    <View style={styles.cardMeta}>
                      <Text style={[styles.metaItem, { color: theme.textSecondary }]}>Goal: {subject.targetHours}h/week</Text>
                      <Text style={[styles.metaItem, { color: theme.textSecondary }]}>{progress}% complete</Text>
                    </View>

                    {subject.studyGuide && (
                      <Text style={[styles.guideText, { color: theme.textTertiary }]} numberOfLines={2}>
                        📝 {subject.studyGuide}
                      </Text>
                    )}

                    <View style={styles.progressContainer}>
                      <View style={[styles.progressBg, { backgroundColor: theme.backgroundTertiary }]}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${progress}%`, backgroundColor: subject.color },
                          ]}
                        />
                      </View>
                    </View>

                    <View style={styles.cardActions}>
                      <TouchableOpacity style={[styles.editBtn, { backgroundColor: theme.infoLight }]} onPress={() => startInlineEdit(subject)}>
                        <Edit size={16} color={theme.info} />
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.deleteBtn, { backgroundColor: theme.dangerLight }]} onPress={() => handleDelete(subject)}>
                        <Trash2 size={16} color={theme.danger} />
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modal, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingSubject ? 'Edit Subject' : 'New Subject'}
              </Text>
              <TouchableOpacity onPress={resetForm}>
                <Text style={[styles.closeBtn, { color: theme.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Name *</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, backgroundColor: theme.backgroundTertiary, color: theme.text }]}
                  placeholder="e.g. Mathematics"
                  placeholderTextColor={theme.textTertiary}
                  value={name}
                  onChangeText={setName}
                  autoFocus
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Weekly Goal (hours)</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, backgroundColor: theme.backgroundTertiary, color: theme.text }]}
                  placeholder="10"
                  placeholderTextColor={theme.textTertiary}
                  value={targetHours}
                  onChangeText={setTargetHours}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Color</Text>
                <View style={styles.colorGrid}>
                  {COLORS.map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[
                        styles.colorBtn,
                        { backgroundColor: c },
                        color === c && { borderColor: theme.text },
                      ]}
                      onPress={() => setColor(c)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Study Guide (optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea, { borderColor: theme.border, backgroundColor: theme.backgroundTertiary, color: theme.text }]}
                  placeholder="Add study notes, resources, tips..."
                  placeholderTextColor={theme.textTertiary}
                  value={studyGuide}
                  onChangeText={setStudyGuide}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={[styles.cancelBtn, { borderColor: theme.border, backgroundColor: theme.backgroundSecondary }]} onPress={resetForm}>
                  <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: theme.primary }, !name && [styles.saveBtnDisabled, { backgroundColor: theme.textTertiary }]]}
                  onPress={handleCreate}
                  disabled={!name}
                >
                  <Text style={styles.saveBtnText}>{editingSubject ? 'Update' : 'Create'}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 14, marginTop: 4 },
  searchRow: { paddingHorizontal: 20, marginBottom: 12, marginTop: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  searchInput: { flex: 1, fontSize: 14 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  addBtnText: { color: '#fff', fontWeight: '600' },

  grid: { padding: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { width: '47%', borderRadius: 16, overflow: 'hidden', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  cardHeader: { padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  colorInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  colorName: { fontSize: 12, fontWeight: '600', color: '#fff' },

  cardBody: { padding: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  metaItem: { fontSize: 12 },
  guideText: { fontSize: 12, marginBottom: 12, fontStyle: 'italic' },

  progressContainer: { marginTop: 8 },
  progressBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },

  cardActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 12 },
  editBtn: { padding: 6, borderRadius: 6 },
  deleteBtn: { padding: 6, borderRadius: 6 },

  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 24, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 15, textAlign: 'center', marginBottom: 24 },
  emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12 },
  emptyBtnText: { color: '#fff', fontWeight: '600' },

  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: SCREEN_HEIGHT * 0.9 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  closeBtn: { fontSize: 24 },

  modalBody: { padding: 20 },
  formGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  colorBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: 'transparent' },

  modalActions: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 20 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 2, alignItems: 'center' },
  cancelBtnText: { fontWeight: '600' },
  saveBtn: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  saveBtnDisabled: {},
  saveBtnText: { color: '#fff', fontWeight: '600' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: { fontSize: 14, marginTop: 12 },
  inlineInput: { borderWidth: 1, borderRadius: 8, padding: 8, fontSize: 14, marginBottom: 8 },
  inlineActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  inlineSaveBtn: { flex: 1, padding: 8, borderRadius: 8, alignItems: 'center' },
  inlineSaveText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  inlineCancelBtn: { flex: 1, padding: 8, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  inlineCancelText: { fontWeight: '600', fontSize: 14 },
});

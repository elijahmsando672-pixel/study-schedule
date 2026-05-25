import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Share, Modal, TextInput, Alert, ActivityIndicator } from 'react-native';
import { BarChart3, Target, Trophy, TrendingUp, Calendar, Clock, Flame, Download, Award, Lock, Plus, Edit3, Trash2, X } from 'lucide-react-native';
import { useStore } from '@/store/useStore';
import { useAppTheme } from '@/hooks/use-app-theme';

const BADGES = [
  { id: 'first_session', name: 'First Steps', desc: 'Complete your first study session', icon: '1', check: (sessions: any[]) => sessions.length >= 1 },
  { id: 'five_sessions', name: 'Getting Started', desc: 'Complete 5 study sessions', icon: '5', check: (sessions: any[]) => sessions.length >= 5 },
  { id: 'ten_hours', name: 'Dedicated', desc: 'Study for 10 hours total', icon: '10', check: (_: any[], totalHours: number) => totalHours >= 10 },
  { id: 'streak_3', name: 'On Fire', desc: '3-day study streak', icon: '3', check: (_: any[], __: number, streak: number) => streak >= 3 },
  { id: 'streak_7', name: 'Week Warrior', desc: '7-day study streak', icon: '7', check: (_: any[], __: number, streak: number) => streak >= 7 },
  { id: 'streak_30', name: 'Monthly Master', desc: '30-day study streak', icon: '30', check: (_: any[], __: number, streak: number) => streak >= 30 },
  { id: 'perfect_day', name: 'Perfect Day', desc: 'Complete all tasks in a day', icon: '*', check: (sessions: any[], _: number, __: number, tasks: any[]) => {
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter((t: any) => t.date === today);
    return todayTasks.length > 0 && todayTasks.every((t: any) => t.status === 'completed');
  }},
  { id: 'five_subjects', name: 'Scholar', desc: 'Add 5 subjects', icon: 'S', check: (_: any[], __: number, ___: number, ____: any[], subjects: any[]) => subjects.length >= 5 },
  { id: 'hundred_hours', name: 'Century', desc: 'Study for 100 hours total', icon: '100', check: (_: any[], totalHours: number) => totalHours >= 100 },
];

function getEarnedBadges(sessions: any[], totalHours: number, streak: number, tasks: any[], subjects: any[]) {
  return BADGES.map(badge => ({
    ...badge,
    earned: badge.check(sessions, totalHours, streak, tasks, subjects),
  }));
}

async function exportCSV(sessions: any[], totalHours: number, completionRate: number, streak: number) {
  const headers = 'Date,Subject,Duration (min),Notes';
  const rows = sessions.map(s => `${s.date},${s.subjectName || 'Unknown'},${s.duration},"${(s.notes || '').replace(/"/g, '""')}"`);
  const summary = [
    '',
    'Summary',
    `Total Hours,${totalHours}`,
    `Completion Rate,${completionRate}%`,
    `Streak,${streak} days`,
  ];

  const csv = [headers, ...rows, ...summary].join('\n');

  try {
    await Share.share({
      message: csv,
      title: 'Study Stats Export',
    });
  } catch (error) {
    console.error('Error sharing CSV:', error);
  }
}

export default function StatsScreen() {
  const theme = useAppTheme();
  const { tasks, sessions, goals, subjects, weeklyProgress, subjectProgress, loadTasks, loadSessions, loadGoals, loadDashboardData, addGoal, updateGoal, deleteGoal } = useStore();

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [goalSubjectId, setGoalSubjectId] = useState('');
  const [goalTargetHours, setGoalTargetHours] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');
  const [goalSaving, setGoalSaving] = useState(false);

  useEffect(() => {
    refreshStats();
  }, []);

  const openAddGoal = () => {
    setEditingGoal(null);
    setGoalTitle('');
    setGoalDescription('');
    setGoalSubjectId('');
    setGoalTargetHours('');
    setGoalDeadline('');
    setShowGoalModal(true);
  };

  const openEditGoal = (goal: any) => {
    setEditingGoal(goal);
    setGoalTitle(goal.title);
    setGoalDescription(goal.description || '');
    setGoalSubjectId(goal.subjectId?.toString() || '');
    setGoalTargetHours(goal.targetHours.toString());
    setGoalDeadline(goal.deadline || '');
    setShowGoalModal(true);
  };

  const handleSaveGoal = async () => {
    if (!goalTitle || !goalTargetHours) {
      Alert.alert('Error', 'Title and target hours are required');
      return;
    }
    setGoalSaving(true);
    try {
      if (editingGoal) {
        await updateGoal(editingGoal.id!, {
          title: goalTitle,
          description: goalDescription,
          subjectId: goalSubjectId ? parseInt(goalSubjectId) : undefined,
          targetHours: parseFloat(goalTargetHours),
          deadline: goalDeadline || undefined,
        });
      } else {
        await addGoal({
          title: goalTitle,
          description: goalDescription,
          subjectId: goalSubjectId ? parseInt(goalSubjectId) : undefined,
          targetHours: parseFloat(goalTargetHours),
          deadline: goalDeadline || undefined,
        });
      }
      setShowGoalModal(false);
      await loadGoals();
    } catch (error) {
      console.error('Error saving goal:', error);
      Alert.alert('Error', 'Failed to save goal');
    } finally {
      setGoalSaving(false);
    }
  };

  const handleDeleteGoal = (id: number) => {
    Alert.alert('Delete Goal', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await deleteGoal(id);
        await loadGoals();
      }},
    ]);
  };

  const refreshStats = async () => {
    await Promise.all([
      loadTasks(),
      loadSessions(),
      loadGoals(),
      loadDashboardData(),
    ]);
  };

  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const totalMinutes = sessions.reduce((acc, s) => acc + s.duration, 0);
  const totalHours = Math.round(totalMinutes / 60);
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;
  const streak = calculateStreak(tasks);

  function calculateStreak(tasks: any[]): number {
    if (completedTasks.length === 0) return 0;

    const completedDates = new Set(
      completedTasks
        .filter((t) => t.completedAt)
        .map((t) => new Date(t.completedAt!).toISOString().split('T')[0])
    );

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];

      if (completedDates.has(dateStr)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return streak;
  }

  const earnedBadges = getEarnedBadges(sessions, totalHours, streak, tasks, useStore.getState().subjects);

  const handleExport = () => {
    exportCSV(sessions, totalHours, completionRate, streak);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.backgroundSecondary, borderBottomColor: theme.border }]}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Statistics</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Your learning journey</Text>
          </View>
          <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
            <Download size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={[styles.iconBox, { backgroundColor: `${theme.info}20` }]}>
              <Target size={24} color={theme.info} />
            </View>
            <Text style={[styles.summaryValue, { color: theme.text }]}>{tasks.length}</Text>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Total Tasks</Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={[styles.iconBox, { backgroundColor: `${theme.success}20` }]}>
              <Trophy size={24} color={theme.success} />
            </View>
            <Text style={[styles.summaryValue, { color: theme.text }]}>{completedTasks.length}</Text>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Completed</Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={[styles.iconBox, { backgroundColor: `${theme.warning}20` }]}>
              <Clock size={24} color={theme.warning} />
            </View>
            <Text style={[styles.summaryValue, { color: theme.text }]}>{totalHours}h</Text>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Time Studied</Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={[styles.iconBox, { backgroundColor: `${theme.danger}20` }]}>
              <Flame size={24} color={theme.danger} />
            </View>
            <Text style={[styles.summaryValue, { color: theme.text }]}>{streak}</Text>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Day Streak</Text>
          </View>
        </View>

        {/* Progress Section */}
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Overall Progress</Text>
            <Text style={[styles.cardValue, { color: theme.primary }]}>{completionRate}%</Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: theme.backgroundTertiary }]}>
            <View style={[styles.progressFill, { width: `${completionRate}%`, backgroundColor: theme.primary }]} />
          </View>
          <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
            {completedTasks.length} of {tasks.length} tasks completed
          </Text>
        </View>

        {/* Weekly Progress */}
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.cardHeader}>
            <BarChart3 size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text }]}>Weekly Activity</Text>
          </View>
          {weeklyProgress.length > 0 ? (
            <View style={styles.chartContainer}>
              {weeklyProgress.map((day, index) => {
                const maxMinutes = Math.max(...weeklyProgress.map((d) => d.minutes), 1);
                const height = (day.minutes / maxMinutes) * 120;

                return (
                  <View key={index} style={styles.chartBarContainer}>
                    <View style={styles.chartBarWrapper}>
                      <View
                        style={[
                          styles.chartBar,
                          {
                            height: Math.max(height, 4),
                            backgroundColor: index === 6 ? theme.success : theme.info,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.chartLabel, { color: theme.textSecondary }]}>{day.dayLabel}</Text>
                    <Text style={[styles.chartValue, { color: theme.textTertiary }]}>{Math.round(day.minutes / 60)}h</Text>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text style={[styles.noDataText, { color: theme.textTertiary }]}>No activity this week</Text>
          )}
        </View>

        {/* Subject Breakdown */}
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.cardHeader}>
            <TrendingUp size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text }]}>By Subject</Text>
          </View>
          {subjectProgress.length > 0 ? (
            <View style={styles.subjectList}>
              {subjectProgress.map((subject, index) => (
                <View key={index} style={styles.subjectItem}>
                  <View style={styles.subjectInfo}>
                    <View style={[styles.subjectDot, { backgroundColor: subject.color }]} />
                    <Text style={[styles.subjectName, { color: theme.text }]}>{subject.subjectName}</Text>
                  </View>
                  <View style={styles.subjectStats}>
                    <Text style={[styles.subjectHours, { color: theme.textSecondary }]}>
                      {Math.round(subject.minutesThisWeek / 60)}h / {Math.round(subject.goalMinutesPerWeek / 60)}h
                    </Text>
                    <Text style={[styles.subjectPercent, { color: theme.text }]}>{subject.percent}%</Text>
                  </View>
                  <View style={[styles.progressBarSmall, { backgroundColor: theme.backgroundTertiary }]}>
                    <View
                      style={[
                        styles.progressFillSmall,
                        {
                          width: `${subject.percent}%`,
                          backgroundColor: subject.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.noDataText, { color: theme.textTertiary }]}>No subjects yet</Text>
          )}
        </View>

        {/* Goals Progress */}
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.cardHeader}>
            <Target size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text }]}>Goals</Text>
            <TouchableOpacity style={styles.goalAddBtn} onPress={openAddGoal}>
              <Plus size={18} color={theme.primary} />
            </TouchableOpacity>
          </View>
          {goals.length > 0 ? (
            <View style={styles.goalList}>
              {goals.map((goal) => {
                const percent = goal.targetHours > 0
                  ? Math.min(100, Math.round((goal.currentHours / goal.targetHours) * 100))
                  : 0;

                return (
                  <View key={goal.id} style={[styles.goalItem, { backgroundColor: theme.backgroundTertiary }]}>
                    <View style={styles.goalInfo}>
                      <Text style={[styles.goalTitle, { color: theme.text }]}>{goal.title}</Text>
                      <View style={[styles.goalProgressBg, { backgroundColor: theme.background }]}>
                        <View style={[styles.goalProgressFill, { width: `${percent}%`, backgroundColor: percent >= 100 ? theme.success : theme.info }]} />
                      </View>
                      <Text style={[styles.goalMeta, { color: theme.textSecondary }]}>
                        {goal.currentHours}h / {goal.targetHours}h
                      </Text>
                    </View>
                    <View style={styles.goalActions}>
                      <View style={[styles.goalStatus, { backgroundColor: getStatusColor(goal.status, theme) }]}>
                        <Text style={[styles.goalStatusText, { color: theme.text }]}>{goal.status}</Text>
                      </View>
                      <TouchableOpacity onPress={() => openEditGoal(goal)} style={styles.goalActionBtn}>
                        <Edit3 size={14} color={theme.textSecondary} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeleteGoal(goal.id!)} style={styles.goalActionBtn}>
                        <Trash2 size={14} color={theme.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <TouchableOpacity style={styles.goalEmptyCta} onPress={openAddGoal}>
              <Plus size={20} color={theme.primary} />
              <Text style={[styles.goalEmptyCtaText, { color: theme.primary }]}>Set your first goal</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Achievements Section */}
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.cardHeader}>
            <Award size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text }]}>Achievements</Text>
          </View>
          <View style={styles.badgeGrid}>
            {earnedBadges.map((badge) => (
              <View
                key={badge.id}
                style={[
                  styles.badgeItem,
                  { backgroundColor: badge.earned ? theme.backgroundTertiary : `${theme.backgroundTertiary}50` }
                ]}
              >
                <Text style={[styles.badgeIcon, !badge.earned && styles.badgeIconLocked]}>
                  {badge.earned ? badge.icon : <Lock size={24} color={theme.textTertiary} />}
                </Text>
                <Text style={[styles.badgeName, { color: badge.earned ? theme.text : theme.textTertiary }]}>
                  {badge.name}
                </Text>
                <Text style={[styles.badgeDesc, { color: badge.earned ? theme.textSecondary : theme.textTertiary }]}>
                  {badge.desc}
                </Text>
                {badge.earned && (
                  <View style={[styles.badgeEarned, { backgroundColor: `${theme.success}30` }]}>
                    <Text style={[styles.badgeEarnedText, { color: theme.success }]}>✓</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Recent Sessions */}
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary }]}>
          <View style={styles.cardHeader}>
            <Calendar size={20} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.text }]}>Recent Sessions</Text>
          </View>
          {sessions.length > 0 ? (
            <View style={styles.sessionList}>
              {sessions.slice(0, 5).map((session) => (
                <View key={session.id} style={[styles.sessionItem, { borderBottomColor: theme.border }]}>
                  <Text style={[styles.sessionDate, { color: theme.textSecondary }]}>
                    {new Date(session.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                  <Text style={[styles.sessionDuration, { color: theme.text }]}>{session.duration} min</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.noDataText, { color: theme.textTertiary }]}>No sessions recorded</Text>
          )}
        </View>
      </ScrollView>

      {/* Goal Modal */}
      <Modal
        visible={showGoalModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowGoalModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingGoal ? 'Edit Goal' : 'New Goal'}
              </Text>
              <TouchableOpacity onPress={() => setShowGoalModal(false)}>
                <X size={24} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={[styles.modalLabel, { color: theme.text }]}>Title *</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: theme.backgroundTertiary, borderColor: theme.border, color: theme.text }]}
                placeholder="e.g. Master JavaScript"
                placeholderTextColor={theme.textTertiary}
                value={goalTitle}
                onChangeText={setGoalTitle}
              />

              <Text style={[styles.modalLabel, { color: theme.text }]}>Description</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: theme.backgroundTertiary, borderColor: theme.border, color: theme.text, height: 80 }]}
                placeholder="Optional description"
                placeholderTextColor={theme.textTertiary}
                value={goalDescription}
                onChangeText={setGoalDescription}
                multiline
              />

              <Text style={[styles.modalLabel, { color: theme.text }]}>Related Subject</Text>
              <View style={styles.select}>
                <TouchableOpacity
                  style={[styles.selectOption, { backgroundColor: theme.backgroundTertiary }, !goalSubjectId && [styles.selectOptionActive, { backgroundColor: theme.text }]]}
                  onPress={() => setGoalSubjectId('')}
                >
                  <Text style={[styles.selectText, { color: theme.text }, !goalSubjectId && [styles.selectTextActive, { color: theme.background }]]}>None</Text>
                </TouchableOpacity>
                {subjects.map(s => (
                  <TouchableOpacity
                    key={s.id}
                    style={[
                      styles.selectOption,
                      { backgroundColor: theme.backgroundTertiary },
                      goalSubjectId === s.id.toString() && [styles.selectOptionActive, { backgroundColor: theme.text }],
                    ]}
                    onPress={() => setGoalSubjectId(s.id.toString())}
                  >
                    <View style={[styles.subjectDotSm, { backgroundColor: s.color }]} />
                    <Text
                      style={[
                        styles.selectText,
                        { color: theme.text },
                        goalSubjectId === s.id.toString() && [styles.selectTextActive, { color: theme.background }],
                      ]}
                    >
                      {s.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.modalLabel, { color: theme.text }]}>Target Hours *</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: theme.backgroundTertiary, borderColor: theme.border, color: theme.text }]}
                placeholder="e.g. 20"
                placeholderTextColor={theme.textTertiary}
                value={goalTargetHours}
                onChangeText={setGoalTargetHours}
                keyboardType="numeric"
              />

              <Text style={[styles.modalLabel, { color: theme.text }]}>Deadline</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: theme.backgroundTertiary, borderColor: theme.border, color: theme.text }]}
                placeholder="YYYY-MM-DD (optional)"
                placeholderTextColor={theme.textTertiary}
                value={goalDeadline}
                onChangeText={setGoalDeadline}
              />

              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: theme.primary }, goalSaving && styles.saveBtnDisabled]}
                onPress={handleSaveGoal}
                disabled={goalSaving}
              >
                {goalSaving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>{editingGoal ? 'Update Goal' : 'Create Goal'}</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function getStatusColor(status: string, theme: any): string {
  switch (status) {
    case 'completed':
      return `${theme.success}30`;
    case 'active':
      return `${theme.info}30`;
    case 'paused':
      return `${theme.warning}30`;
    default:
      return theme.backgroundTertiary;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { padding: 20, paddingTop: 20, borderBottomWidth: 1, borderBottomColor: '#e2e8f0', backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#0f172a' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  exportBtn: { padding: 8, borderRadius: 8, backgroundColor: '#eef2ff' },

  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    padding: 20,
  },
  summaryCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconBox: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  summaryValue: { fontSize: 24, fontWeight: 'bold', color: '#0f172a' },
  summaryLabel: { fontSize: 12, color: '#64748b', marginTop: 4 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#0f172a' },
  cardValue: { fontSize: 24, fontWeight: 'bold', color: '#6366F1', marginLeft: 'auto' },

  progressBar: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: '#6366F1' },
  cardSubtitle: { fontSize: 13, color: '#64748b', marginTop: 12, textAlign: 'center' },

  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 160, paddingTop: 20 },
  chartBarContainer: { alignItems: 'center', flex: 1 },
  chartBarWrapper: { height: 120, justifyContent: 'flex-end' },
  chartBar: { width: 24, borderRadius: 6 },
  chartLabel: { fontSize: 12, color: '#64748b', marginTop: 8 },
  chartValue: { fontSize: 10, color: '#94a3b8', marginTop: 2 },

  subjectList: { gap: 12 },
  subjectItem: { marginBottom: 12 },
  subjectInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  subjectDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  subjectName: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  subjectStats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  subjectHours: { fontSize: 13, color: '#64748b' },
  subjectPercent: { fontSize: 13, fontWeight: '600', color: '#0f172a' },
  progressBarSmall: { height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, overflow: 'hidden' },
  progressFillSmall: { height: '100%', borderRadius: 3 },

  goalList: { gap: 8 },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },
  goalInfo: { flex: 1, marginRight: 8 },
  goalTitle: { fontSize: 15, fontWeight: '600', color: '#0f172a', marginBottom: 4 },
  goalProgressBg: { height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 4 },
  goalProgressFill: { height: '100%', borderRadius: 2 },
  goalMeta: { fontSize: 12, color: '#64748b' },
  goalStatus: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  goalStatusText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  goalActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  goalActionBtn: { padding: 4 },
  goalAddBtn: { marginLeft: 'auto', padding: 6, borderRadius: 8, backgroundColor: 'transparent' },
  goalEmptyCta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 20 },
  goalEmptyCtaText: { fontSize: 15, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%', padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  modalBody: { gap: 12 },
  modalLabel: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  modalInput: { height: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, fontSize: 16 },
  select: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selectOption: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  selectOptionActive: {},
  selectText: { fontSize: 14 },
  selectTextActive: {},
  subjectDotSm: { width: 10, height: 10, borderRadius: 5 },
  saveBtn: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  sessionList: { gap: 8 },
  sessionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  sessionDate: { fontSize: 14, color: '#64748b' },
  sessionDuration: { fontSize: 14, fontWeight: '600', color: '#0f172a' },

  noDataText: { textAlign: 'center', color: '#94a3b8', fontSize: 14, paddingVertical: 20 },

  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badgeItem: { width: '47%', padding: 12, borderRadius: 12, alignItems: 'center', position: 'relative' },
  badgeIcon: { fontSize: 32, marginBottom: 8, textAlign: 'center' },
  badgeIconLocked: { opacity: 0.4 },
  badgeName: { fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 4 },
  badgeDesc: { fontSize: 11, textAlign: 'center', lineHeight: 16 },
  badgeEarned: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  badgeEarnedText: { fontSize: 12, fontWeight: 'bold' },
});

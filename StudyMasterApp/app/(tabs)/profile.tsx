import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  SafeAreaView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { User, Mail, Lock, LogOut, Edit3, Shield, Database, RefreshCw, Wifi, WifiOff, Sun, Moon, Smartphone } from 'lucide-react-native';
import { useStore } from '@/store/useStore';
import { api } from '@/services/api';
import { dbService } from '@/services/database';
import { syncService } from '@/services/sync';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setThemePreference } from '@/hooks/use-color-scheme';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function ProfileScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const { user, setUser, isAuthenticated, setAuthenticated, dashboardSummary, sessions, loadDashboardData } = useStore();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isServerAvailable, setIsServerAvailable] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [pendingSyncs, setPendingSyncs] = useState(0);
const [themePref, setThemePref] = useState<'auto' | 'light' | 'dark'>('auto');
const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    checkServerAndDB();
    checkPendingSyncs();

    // Check status every 5 seconds
    const interval = setInterval(() => {
      checkServerAndDB();
      checkPendingSyncs();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('themePreference').then(val => {
      if (val) setThemePref(val as 'auto' | 'light' | 'dark');
    });
  }, []);

  const checkServerAndDB = async () => {
    try {
      const isServerUp = await api.ping();
      setIsServerAvailable(isServerUp);
    } catch (error) {
      setIsServerAvailable(false);
    }
  };

  const checkPendingSyncs = async () => {
    try {
      const syncs = await dbService.getPendingSyncs();
      setPendingSyncs(syncs.length);
    } catch (error) {
      console.error('Error checking pending syncs:', error);
    }
  };

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!isLogin && !name) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    setIsLoading(true);

    try {
      let response;

      if (isLogin) {
        response = await api.login(email, password);
      } else {
        response = await api.register({ email, password, name });
      }

      await api.setToken(response.token);
      setUser(response.user);
      setAuthenticated(true);
      setShowAuthModal(false);
      resetForm();

      Alert.alert('Success', `Welcome ${response.user.name}!`);

      // Trigger initial sync
      await performSync();
    } catch (error: any) {
      console.error('Auth error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await api.clearToken();
          setUser(null);
          setAuthenticated(false);
        },
      },
    ]);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    resetForm();
  };

  const performSync = async () => {
    if (!(await api.isAuthenticated())) {
      Alert.alert('Not Connected', 'Please login to sync with the cloud.');
      return;
    }

    setIsSyncing(true);
    try {
      const success = await syncService.forceSync();
      if (success) {
        setLastSyncTime(new Date());
        setPendingSyncs(0);
        Alert.alert('Success', 'All changes synced to cloud!');
      } else {
        Alert.alert('Info', 'No changes to sync or offline.');
      }
    } catch (error) {
      console.error('Sync error:', error);
      Alert.alert('Error', 'Failed to sync. Check your connection.');
    } finally {
      setIsSyncing(false);
    }
  };

  const getConnectionStatus = () => {
    if (isServerAvailable && isAuthenticated) {
      return { color: '#22c55e', text: 'Synced', icon: Wifi };
    }
    if (isServerAvailable) {
      return { color: '#f59e0b', text: 'Online (Login)', icon: Wifi };
    }
    return { color: '#ef4444', text: 'Offline', icon: WifiOff };
  };

  const toggleTheme = () => {
    const order: ('auto' | 'light' | 'dark')[] = ['auto', 'light', 'dark'];
    const nextIndex = (order.indexOf(themePref) + 1) % 3;
    const next = order[nextIndex];
    setThemePref(next);
    setThemePreference(next);
  };

  const status = getConnectionStatus();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={theme.textSecondary}
            colors={[theme.primary]}
            onRefresh={() => {
              setRefreshing(true);
              Promise.all([checkServerAndDB(), checkPendingSyncs()]).then(() => setRefreshing(false));
            }}
          />
        }
      >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.backgroundSecondary, borderBottomColor: theme.border }]}>
        <View style={[styles.avatar, { backgroundColor: user?.avatar ? 'transparent' : theme.primaryLight, borderColor: theme.borderLight }]}>
          {user?.avatar ? (
            <Text style={styles.avatarEmoji}>{user.avatar}</Text>
          ) : (
            <User size={48} color={theme.primary} />
          )}
        </View>
        <Text style={[styles.userName, { color: theme.text }]}>{user?.name || 'Guest'}</Text>
        <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{user?.email || 'Not logged in'}</Text>

        <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
          <status.icon size={14} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>{status.text}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundSecondary, shadowColor: theme.cardShadow }]}>
          <Text style={[styles.statValue, { color: theme.text }]}>{`${Math.round((dashboardSummary?.minutesToday || 0) / 60)}h`}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Productivity</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundSecondary, shadowColor: theme.cardShadow }]}>
          <Text style={[styles.statValue, { color: theme.text }]}>{`${dashboardSummary?.currentStreakDays || 0}d`}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundSecondary, shadowColor: theme.cardShadow }]}>
          <Text style={[styles.statValue, { color: theme.text }]}>{`${Math.round(sessions.reduce((a, s) => a + s.duration, 0) / 60)}h`}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total</Text>
        </View>
      </View>

      {/* Sync Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Cloud Sync</Text>
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary, shadowColor: theme.cardShadow }]}>
          <View style={styles.syncRow}>
            <View>
              <Text style={[styles.syncLabel, { color: theme.textSecondary }]}>Last synced</Text>
              <Text style={[styles.syncValue, { color: theme.text }]}>
                {lastSyncTime ? lastSyncTime.toLocaleTimeString() : 'Never'}
              </Text>
              {pendingSyncs > 0 && (
                <Text style={[styles.pendingText, { color: theme.warning }]}>
                  {pendingSyncs} pending change{pendingSyncs > 1 ? 's' : ''}
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={[styles.syncBtn, { backgroundColor: theme.primaryLight }, isSyncing && styles.syncBtnDisabled]}
              onPress={performSync}
              disabled={isSyncing}
            >
              <RefreshCw size={20} color={isSyncing ? theme.textTertiary : theme.primary} />
            </TouchableOpacity>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Database</Text>
            <View style={styles.statusItem}>
              <Database size={14} color={theme.success} />
              <Text style={[styles.infoValue, { color: theme.success }]}>Connected</Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Server</Text>
            <View style={styles.statusItem}>
              <Wifi size={14} color={isServerAvailable ? theme.success : theme.danger} />
              <Text style={[styles.infoValue, { color: isServerAvailable ? theme.success : theme.danger }]}>
                {isServerAvailable ? 'Online' : 'Offline'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Settings */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Account</Text>
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary, shadowColor: theme.cardShadow }]}>
          <TouchableOpacity style={styles.menuItem}>
            <Edit3 size={20} color={theme.textSecondary} />
            <Text style={[styles.menuText, { color: theme.text }]}>Edit Profile</Text>
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <TouchableOpacity style={styles.menuItem}>
            <Shield size={20} color={theme.textSecondary} />
            <Text style={[styles.menuText, { color: theme.text }]}>Privacy & Security</Text>
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <TouchableOpacity style={styles.menuItem} onPress={toggleTheme}>
            {themePref === 'auto' ? <Smartphone size={20} color={theme.textSecondary} /> : themePref === 'dark' ? <Moon size={20} color={theme.textSecondary} /> : <Sun size={20} color={theme.textSecondary} />}
            <Text style={[styles.menuText, { color: theme.text }]}>Theme: {themePref.charAt(0).toUpperCase() + themePref.slice(1)}</Text>
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              Alert.alert('Data Management', 'Clear local data? This will delete all offline data.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Clear',
                  style: 'destructive',
                  onPress: async () => {
                    Alert.alert('Not Implemented', 'Clear all functionality coming soon.');
                  },
                },
              ]);
            }}
          >
            <Database size={20} color={theme.textSecondary} />
            <Text style={[styles.menuText, { color: theme.text }]}>Clear Local Data</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>About</Text>
        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary, shadowColor: theme.cardShadow }]}>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Version</Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>1.0.0</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Database</Text>
            <Text style={[styles.infoValue, { color: status.color }]}>SQLite</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Sync Status</Text>
            <Text style={[styles.infoValue, { color: status.color }]}>{status.text}</Text>
          </View>
        </View>
      </View>

      {/* Auth Button */}
      {isAuthenticated ? (
        <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: theme.dangerLight }]} onPress={handleLogout}>
          <LogOut size={20} color={theme.danger} />
          <Text style={[styles.logoutBtnText, { color: theme.danger }]}>Logout</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={[styles.loginBtn, { backgroundColor: theme.primary }]} onPress={() => setShowAuthModal(true)}>
          <Text style={styles.loginBtnText}>Login / Register</Text>
        </TouchableOpacity>
      )}

      {/* Auth Modal */}
      <Modal
        visible={showAuthModal}
        animationType="slide"
        transparent
        onRequestClose={() => { setShowAuthModal(false); resetForm(); }}
      >
        <View style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.modal, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
              <TouchableOpacity onPress={() => { setShowAuthModal(false); resetForm(); }}>
                <Text style={[styles.closeBtn, { color: theme.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {!isLogin && (
                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: theme.text }]}>Full Name</Text>
                  <View style={[styles.inputWrapper, { borderColor: theme.border, backgroundColor: theme.backgroundTertiary }]}>
                    <User size={18} color={theme.textSecondary} />
                    <TextInput
                      style={[styles.input, { color: theme.text }]}
                      placeholder="John Doe"
                      placeholderTextColor={theme.textTertiary}
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>
              )}

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Email</Text>
                <View style={[styles.inputWrapper, { borderColor: theme.border, backgroundColor: theme.backgroundTertiary }]}>
                  <Mail size={18} color={theme.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: theme.text }]}
                    placeholder="you@example.com"
                    placeholderTextColor={theme.textTertiary}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Password</Text>
                <View style={[styles.inputWrapper, { borderColor: theme.border, backgroundColor: theme.backgroundTertiary }]}>
                  <Lock size={18} color={theme.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: theme.text }]}
                    placeholder="••••••••"
                    placeholderTextColor={theme.textTertiary}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.authBtn, { backgroundColor: theme.primary }, (!email || !password || (!isLogin && !name)) && [styles.authBtnDisabled, { backgroundColor: theme.textTertiary }]]}
                onPress={handleAuth}
                disabled={isLoading || !email || !password || (!isLogin && !name)}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.authBtnText}>{isLogin ? 'Login' : 'Register'}</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.switchModeBtn} onPress={toggleAuthMode}>
                <Text style={[styles.switchModeText, { color: theme.textSecondary }]}>
                  {isLogin ? "Don't have an account? " : 'Already have an account? '}
                  <Text style={[styles.switchModeLink, { color: theme.primary }]}>
                    {isLogin ? 'Register' : 'Login'}
                  </Text>
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
    </SafeAreaView>
  );
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', padding: 30, paddingTop: 20, borderBottomWidth: 1 },
  avatar: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 16, borderWidth: 3 },
  avatarEmoji: { fontSize: 48 },
  userName: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  userEmail: { fontSize: 15, marginBottom: 16 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  statusText: { fontSize: 12, fontWeight: '600' },

  statsGrid: { flexDirection: 'row', justifyContent: 'space-around', padding: 20, marginTop: -20 },
  statCard: { padding: 20, borderRadius: 12, alignItems: 'center', flex: 1, marginHorizontal: 4, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  statValue: { fontSize: 22, fontWeight: 'bold' },
  statLabel: { fontSize: 12, marginTop: 4 },

  section: { marginTop: 16, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  card: { borderRadius: 16, overflow: 'hidden', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  syncRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  syncLabel: { fontSize: 14, marginBottom: 4 },
  syncValue: { fontSize: 16, fontWeight: '600' },
  pendingText: { fontSize: 12, marginTop: 2 },
  syncBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  syncBtnDisabled: { opacity: 0.6 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  menuText: { fontSize: 16 },
  divider: { height: 1, marginLeft: 48 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  infoLabel: { fontSize: 15 },
  infoValue: { fontSize: 15, fontWeight: '600' },
  statusItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  loginBtn: { margin: 20, padding: 16, borderRadius: 16, alignItems: 'center' },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, margin: 20, marginTop: 10, padding: 16, borderRadius: 16 },
  logoutBtnText: { fontSize: 16, fontWeight: '600' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: SCREEN_HEIGHT * 0.9 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  closeBtn: { fontSize: 24 },

  modalBody: { padding: 20 },
  formGroup: { marginBottom: 20 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  input: { flex: 1, marginLeft: 12, fontSize: 16 },
  authBtn: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  authBtnDisabled: {},
  authBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  switchModeBtn: { marginTop: 16, alignItems: 'center' },
  switchModeText: { fontSize: 14 },
  switchModeLink: { fontWeight: '600' },
});

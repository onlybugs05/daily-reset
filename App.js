import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  TextInput,
  Alert,
  Dimensions,
  Platform,
  Animated,
  Easing,
  Image,
  Share,
  Clipboard
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { 
  Heart, 
  Home, 
  BookOpen, 
  Settings as SettingsIcon, 
  HelpCircle,
  ChevronLeft,
  Wind,
  Activity,
  AlertCircle,
  ArrowRight,
  Shield,
  MessageCircle,
  Phone,
  Palette,
  Sparkles,
  Zap,
  Target,
  Trash2,
  Download,
  Share2
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppProvider, useApp, THEMES } from './src/components/AppContext';

const { width } = Dimensions.get('window');

const flowsData = require('./src/data/flows.json');
const helplinesData = require('./src/data/helplines.json');

const QUOTES = [
  "You are enough just as you are.",
  "Deep breaths are like little love notes to your body.",
  "One small step is still progress.",
  "Your feelings are valid. You are not your thoughts.",
  "Be gentle with yourself today.",
  "You don't have to be perfect to be amazing.",
  "This too shall pass, and you will grow from it."
];

// --- Components ---

const ScreenWrapper = ({ children, style }) => {
  const { theme } = useApp();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }, style]}>
      <StatusBar style="light" />
      {children}
    </SafeAreaView>
  );
};

const Header = ({ title, showBack, onBack, rightElement }) => {
  const { theme } = useApp();
  return (
    <View style={styles.header}>
      {showBack ? (
        <TouchableOpacity onPress={onBack} style={[styles.iconBtn, { backgroundColor: theme.card }]}>
          <ChevronLeft size={24} color={theme.text} />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 44 }} />
      )}
      <Text style={[styles.headerTitle, { color: theme.text }]}>{title}</Text>
      {rightElement || <View style={{ width: 44 }} />}
    </View>
  );
};

const WelcomeScreen = ({ onContinue }) => {
  const { theme } = useApp();
  return (
    <View style={styles.centerScreen}>
      <Image 
        source={require('./assets/icon.png')} 
        style={styles.welcomeLogo} 
      />
      <Text style={[styles.title, { color: theme.text }]}>Daily Reset</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Your safe space for mental clarity. 100% Private. 100% Offline.
      </Text>
      <View style={[styles.disclaimerCard, { backgroundColor: 'rgba(255, 234, 0, 0.05)', borderColor: 'rgba(255, 234, 0, 0.2)' }]}>
        <AlertCircle size={16} color="#ffea00" />
        <Text style={[styles.disclaimerText, { color: theme.textSecondary }]}>
          This is a support tool, not professional therapy. In crisis, call local help immediately.
        </Text>
      </View>
      <TouchableOpacity 
        style={[styles.btnPrimary, { backgroundColor: theme.accent }]} 
        onPress={onContinue}
      >
        <Text style={styles.btnText}>Start Journey</Text>
        <ArrowRight size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
};

const HomeDashboard = ({ onSelectMood, onOpenSafetyPlan }) => {
  const { theme } = useApp();
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  const moods = [
    { id: 'ok', label: 'OK', color: '#4ade80', icon: '😊' },
    { id: 'stressed', label: 'Stressed', color: '#facc15', icon: '😰' },
    { id: 'sad', label: 'Sad', color: '#60a5fa', icon: '😢' },
    { id: 'angry', label: 'Angry', color: '#f87171', icon: '😡' },
    { id: 'numb', label: 'Numb', color: '#94a3b8', icon: '😶' },
    { id: 'panic', label: 'Panic', color: '#fb923c', icon: '🚨' },
  ];

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.welcomeRow}>
        <View>
          <Text style={[styles.greeting, { color: theme.textSecondary }]}>Welcome back,</Text>
          <Text style={[styles.mainHeading, { color: theme.text }]}>Daily Reset</Text>
        </View>
        <TouchableOpacity onPress={onOpenSafetyPlan} style={[styles.shieldBtn, { backgroundColor: theme.card }]}>
          <Shield size={24} color={theme.accentSecondary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.quoteCard, { backgroundColor: theme.card }]}>
        <Sparkles size={20} color={theme.accent} style={{ marginBottom: 8 }} />
        <Text style={[styles.quoteText, { color: theme.text }]}>{quote}</Text>
      </View>

      <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>HOW ARE YOU FEELING?</Text>
      <View style={styles.moodGrid}>
        {moods.map(mood => (
          <TouchableOpacity 
            key={mood.id} 
            style={[styles.moodCard, { backgroundColor: theme.card, borderBottomColor: mood.color, borderBottomWidth: 3 }]}
            onPress={() => onSelectMood(mood.id)}
          >
            <Text style={styles.moodEmoji}>{mood.icon}</Text>
            <Text style={[styles.moodText, { color: theme.text }]}>{mood.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.sectionLabel, { color: theme.textSecondary, marginTop: 30 }]}>FULL EXERCISES</Text>
      <View style={styles.actionRow}>
        <TouchableOpacity style={[styles.actionCard, { backgroundColor: theme.card }]} onPress={() => onSelectMood('numb')}>
          <Target size={24} color={theme.accentSecondary} />
          <Text style={[styles.actionText, { color: theme.text }]}>5-4-3-2-1 Grounding</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionCard, { backgroundColor: theme.card }]} onPress={() => onSelectMood('ok')}>
          <Heart size={24} color={theme.accent} />
          <Text style={[styles.actionText, { color: theme.text }]}>Gratitude Flow</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const FlowPlayer = ({ mood, onComplete, onCancel }) => {
  const { theme, addMoodLog } = useApp();
  const availableFlows = Object.values(flowsData).filter(f => f.tags.includes(mood));
  const flow = availableFlows[0] || flowsData.panic_breathing;
  const [stepIndex, setStepIndex] = useState(0);
  const [reflectionText, setReflectionText] = useState('');
  
  const step = flow.steps[stepIndex];
  const isLastStep = stepIndex === flow.steps.length - 1;
  const progress = ((stepIndex + 1) / flow.steps.length);

  const breathAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (step.type === 'breathing') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(breathAnim, { toValue: 1.6, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.delay(1000),
          Animated.timing(breathAnim, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.delay(1000),
        ])
      ).start();
    } else {
      breathAnim.setValue(1);
    }
  }, [stepIndex]);

  const nextStep = () => {
    if (isLastStep) {
      addMoodLog({ mood, flow_id: flow.id, note: reflectionText });
      onComplete();
    } else {
      setStepIndex(prev => prev + 1);
    }
  };

  return (
    <View style={styles.flex1}>
      <View style={[styles.progressBg, { backgroundColor: theme.card }]}>
        <Animated.View style={[styles.progressBar, { width: `${progress * 100}%`, backgroundColor: theme.accent }]} />
      </View>
      
      <Header title={flow.title} showBack onBack={onCancel} />

      <View style={styles.flowMain}>
        <View style={styles.stepContainer}>
          <Text style={[styles.stepTitle, { color: theme.text }]}>{step.title}</Text>
          
          {step.type === 'breathing' ? (
            <View style={styles.breathingWrapper}>
               <Animated.View style={[styles.breathCircle, { backgroundColor: theme.accentSecondary + '15', borderColor: theme.accentSecondary + '33', transform: [{ scale: breathAnim }] }]}>
                  <Wind size={50} color={theme.accentSecondary} />
               </Animated.View>
               <Text style={[styles.stepBody, { color: theme.textSecondary, textAlign: 'center', marginTop: 60 }]}>{step.body}</Text>
            </View>
          ) : (
            <Text style={[styles.stepBody, { color: theme.textSecondary }]}>{step.body || step.prompt}</Text>
          )}

          {step.type === 'reflection' && (
            <TextInput 
              style={[styles.reflectionBox, { backgroundColor: theme.card, color: theme.text }]}
              placeholder="What's on your mind?"
              placeholderTextColor={theme.textSecondary}
              multiline
              value={reflectionText}
              onChangeText={setReflectionText}
            />
          )}
        </View>
      </View>

      <View style={styles.bottomBtnArea}>
        <TouchableOpacity style={[styles.btnPrimary, { backgroundColor: theme.accent }]} onPress={nextStep}>
          <Text style={styles.btnText}>{isLastStep ? 'Complete Reset' : 'Next Step'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const SafetyPlanScreen = ({ onBack }) => {
  const { theme } = useApp();
  const [plan, setPlan] = useState({ signs: '', strategies: '', people: '', places: '' });

  useEffect(() => {
    loadPlan();
  }, []);

  const loadPlan = async () => {
    const saved = await AsyncStorage.getItem('safety_plan');
    if (saved) setPlan(JSON.parse(saved));
  };

  const savePlan = async (newPlan) => {
    setPlan(newPlan);
    await AsyncStorage.setItem('safety_plan', JSON.stringify(newPlan));
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <Header title="My Safety Plan" showBack onBack={onBack} />
      
      <View style={[styles.card, { backgroundColor: theme.card, marginBottom: 24 }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Safe-Keeping</Text>
        <Text style={[styles.cardSub, { color: theme.textSecondary }]}>This is your personal guide for tough moments. It's stored only on this device.</Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.sectionLabel, { color: theme.accent }]}>1. WARNING SIGNS</Text>
        <TextInput 
          style={[styles.reflectionBox, { backgroundColor: theme.card, color: theme.text, marginTop: 4, height: 100 }]} 
          placeholder="How do I know I'm starting to spiral?" 
          placeholderTextColor={theme.textSecondary} 
          multiline 
          value={plan.signs}
          onChangeText={(v) => savePlan({...plan, signs: v})}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.sectionLabel, { color: theme.accentSecondary }]}>2. INTERNAL COPING</Text>
        <TextInput 
          style={[styles.reflectionBox, { backgroundColor: theme.card, color: theme.text, marginTop: 4, height: 100 }]} 
          placeholder="What can I do for myself?" 
          placeholderTextColor={theme.textSecondary} 
          multiline 
          value={plan.strategies}
          onChangeText={(v) => savePlan({...plan, strategies: v})}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.sectionLabel, { color: '#4ade80' }]}>3. PEOPLE & PLACES</Text>
        <TextInput 
          style={[styles.reflectionBox, { backgroundColor: theme.card, color: theme.text, marginTop: 4, height: 100 }]} 
          placeholder="Who can I call? Where can I go?" 
          placeholderTextColor={theme.textSecondary} 
          multiline 
          value={plan.people}
          onChangeText={(v) => savePlan({...plan, people: v})}
        />
      </View>

      <TouchableOpacity style={[styles.btnPrimary, { backgroundColor: theme.accent, marginTop: 20 }]} onPress={onBack}>
        <Text style={styles.btnText}>Done</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const JournalScreen = () => {
  const { theme, moodLogs, clearData } = useApp();

  const exportData = async () => {
    const dataStr = JSON.stringify(moodLogs, null, 2);
    try {
      await Share.share({
        message: dataStr,
        title: 'Daily Reset Log Export'
      });
    } catch (error) {
      Alert.alert('Error', 'Could not export data.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.welcomeRow}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Your Journey</Text>
        <TouchableOpacity onPress={exportData} style={[styles.iconBtn, { backgroundColor: theme.card }]}>
          <Download size={20} color={theme.accent} />
        </TouchableOpacity>
      </View>

      {moodLogs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Activity size={48} color={theme.card} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No check-ins yet. Your progress will appear here.</Text>
        </View>
      ) : (
        <View style={styles.logList}>
          {moodLogs.map((log) => (
            <View key={log.id} style={[styles.logCard, { backgroundColor: theme.card }]}>
              <View style={styles.logEmojiContainer}>
                <Text style={styles.logEmoji}>
                  {log.mood === 'ok' ? '😊' : log.mood === 'stressed' ? '😰' : log.mood === 'sad' ? '😢' : log.mood === 'angry' ? '😡' : log.mood === 'numb' ? '😶' : '🚨'}
                </Text>
              </View>
              <View style={styles.logContent}>
                <Text style={[styles.logDate, { color: theme.textSecondary }]}>{new Date(log.timestamp).toLocaleDateString()} • {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                <Text style={[styles.logMood, { color: theme.text }]}>{log.mood.toUpperCase()}</Text>
                {log.note && <Text style={[styles.logNote, { color: theme.textSecondary }]}>"{log.note}"</Text>}
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const SettingsScreen = () => {
  const { theme, setTheme, clearData } = useApp();

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <Text style={[styles.headerTitle, { color: theme.text, marginBottom: 24 }]}>Menu</Text>
      
      <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>APP APPEARANCE</Text>
      <View style={styles.themeRow}>
        {Object.values(THEMES).map(t => (
          <TouchableOpacity 
            key={t.id} 
            style={[styles.themeCard, { backgroundColor: t.bg, borderColor: theme.id === t.id ? theme.accent : 'transparent' }]}
            onPress={() => setTheme(t.id)}
          >
            <View style={[styles.themeDot, { backgroundColor: t.accent }]} />
            <Text style={[styles.themeName, { color: t.text }]}>{t.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.sectionLabel, { color: theme.textSecondary, marginTop: 40 }]}>DATA CONTROL</Text>
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>100% Private</Text>
        <Text style={[styles.cardSub, { color: theme.textSecondary }]}>Daily Reset uses zero servers. Your data is your own.</Text>
        
        <TouchableOpacity 
          style={[styles.actionListItem, { borderBottomWidth: 1, borderBottomColor: theme.bg }]}
          onPress={() => Alert.alert('Export', 'Logs are copied to your share sheet as JSON.')}
        >
          <Share2 size={20} color={theme.accent} />
          <Text style={[styles.actionListText, { color: theme.text }]}>Export My Data</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.dangerBtn}
          onPress={() => Alert.alert('Wipe All Data', 'This will delete everything. This cannot be undone.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Wipe Everything', style: 'destructive', onPress: async () => { await clearData(); window.location.reload(); } }
          ])}
        >
          <Trash2 size={20} color="#ff4444" />
          <Text style={styles.dangerText}>Delete All Information</Text>
        </TouchableOpacity>
      </View>

      <View style={{ marginTop: 40, alignItems: 'center' }}>
        <Text style={{ color: theme.textSecondary, fontSize: 12 }}>Daily Reset v1.2.0</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 10, marginTop: 4 }}>Built for your well-being.</Text>
      </View>
    </ScrollView>
  );
};

// --- App Root ---

const Main = () => {
  const { theme, loading, settings, setSettings } = useApp();
  const [currentTab, setCurrentTab] = useState('home');
  const [activeFlowMood, setActiveFlowMood] = useState(null);
  const [showSafetyPlan, setShowSafetyPlan] = useState(false);

  if (loading) return null;

  if (!settings.setupComplete) {
    return <WelcomeScreen onContinue={() => setSettings(prev => ({ ...prev, setupComplete: true }))} />;
  }

  if (activeFlowMood) {
    return (
      <ScreenWrapper>
        <FlowPlayer 
          mood={activeFlowMood} 
          onComplete={() => { setActiveFlowMood(null); setCurrentTab('journal'); }}
          onCancel={() => setActiveFlowMood(null)} 
        />
      </ScreenWrapper>
    );
  }

  if (showSafetyPlan) {
    return (
      <ScreenWrapper>
        <SafetyPlanScreen onBack={() => setShowSafetyPlan(false)} />
      </ScreenWrapper>
    );
  }

  const renderTabContent = () => {
    switch (currentTab) {
      case 'home': return <HomeDashboard onSelectMood={setActiveFlowMood} onOpenSafetyPlan={() => setShowSafetyPlan(true)} />;
      case 'journal': return <JournalScreen />;
      case 'resources':
        return (
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            <Text style={[styles.headerTitle, { color: theme.text, marginBottom: 24 }]}>Get Help</Text>
            {Object.entries(helplinesData).map(([region, helplines]) => (
              <View key={region} style={{ marginBottom: 24 }}>
                <Text style={[styles.sectionLabel, { color: theme.textSecondary, marginBottom: 12 }]}>{region}</Text>
                {helplines.map((h, i) => (
                  <TouchableOpacity key={i} style={[styles.helplineCard, { backgroundColor: theme.card }]}>
                    <View>
                      <Text style={[styles.hName, { color: theme.text }]}>{h.name}</Text>
                      <Text style={[styles.hNum, { color: theme.accentSecondary }]}>{h.number}</Text>
                    </View>
                    <Phone size={20} color={theme.accentSecondary} />
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </ScrollView>
        );
      case 'settings': return <SettingsScreen />;
      default: return <HomeDashboard />;
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.flex1}>
        {renderTabContent()}
      </View>
      
      <View style={[styles.bottomNav, { backgroundColor: theme.bg, borderTopColor: theme.card }]}>
        <TouchableOpacity onPress={() => setCurrentTab('home')} style={styles.navTab}>
          <Home size={24} color={currentTab === 'home' ? theme.accent : theme.textSecondary} />
          <Text style={[styles.navTabText, { color: currentTab === 'home' ? theme.accent : theme.textSecondary }]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setCurrentTab('journal')} style={styles.navTab}>
          <BookOpen size={24} color={currentTab === 'journal' ? theme.accent : theme.textSecondary} />
          <Text style={[styles.navTabText, { color: currentTab === 'journal' ? theme.accent : theme.textSecondary }]}>Logs</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setCurrentTab('resources')} style={styles.navTab}>
          <HelpCircle size={24} color={currentTab === 'resources' ? theme.accent : theme.textSecondary} />
          <Text style={[styles.navTabText, { color: currentTab === 'resources' ? theme.accent : theme.textSecondary }]}>Help</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setCurrentTab('settings')} style={styles.navTab}>
          <SettingsIcon size={24} color={currentTab === 'settings' ? theme.accent : theme.textSecondary} />
          <Text style={[styles.navTabText, { color: currentTab === 'settings' ? theme.accent : theme.textSecondary }]}>Menu</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
};

export default function App() {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex1: { flex: 1 },
  centerScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  scrollContainer: { padding: 24, paddingBottom: 120 },
  welcomeLogo: { width: 140, height: 140, borderRadius: 36, marginBottom: 32 },
  title: { fontSize: 36, fontWeight: 'bold', marginBottom: 12, letterSpacing: -1 },
  subtitle: { fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 32 },
  disclaimerCard: { flexDirection: 'row', padding: 16, borderRadius: 20, gap: 12, marginBottom: 40, borderWidth: 1 },
  disclaimerText: { fontSize: 12, flex: 1 },
  btnPrimary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, paddingHorizontal: 32, borderRadius: 22, gap: 12, width: '100%' },
  btnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16, justifyContent: 'space-between' },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  iconBtn: { padding: 10, borderRadius: 16 },
  welcomeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  greeting: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  mainHeading: { fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  shieldBtn: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  quoteCard: { padding: 24, borderRadius: 28, marginBottom: 32 },
  quoteText: { fontSize: 19, fontWeight: '500', fontStyle: 'italic', lineHeight: 28 },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 16, textTransform: 'uppercase' },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  moodCard: { width: (width - 60) / 2, padding: 24, borderRadius: 26, alignItems: 'center', gap: 10 },
  moodEmoji: { fontSize: 42 },
  moodText: { fontWeight: '700', fontSize: 16 },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionCard: { flex: 1, padding: 24, borderRadius: 26, gap: 14 },
  actionText: { fontWeight: '700', fontSize: 15, lineHeight: 20 },
  progressBg: { height: 6, width: '100%' },
  progressBar: { height: '100%' },
  flowMain: { flex: 1, padding: 32, justifyContent: 'center' },
  stepContainer: { alignItems: 'center' },
  stepTitle: { fontSize: 34, fontWeight: 'bold', textAlign: 'center', marginBottom: 28, letterSpacing: -1 },
  stepBody: { fontSize: 19, lineHeight: 30 },
  breathingWrapper: { alignItems: 'center', width: '100%' },
  breathCircle: { width: 160, height: 160, borderRadius: 80, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  reflectionBox: { width: '100%', height: 160, borderRadius: 24, padding: 24, marginTop: 32, textAlignVertical: 'top', fontSize: 17 },
  bottomBtnArea: { padding: 24 },
  bottomNav: { flexDirection: 'row', paddingBottom: Platform.OS === 'ios' ? 34 : 16, paddingTop: 14, borderTopWidth: 1.5 },
  navTab: { flex: 1, alignItems: 'center', gap: 6 },
  navTabText: { fontSize: 10, fontWeight: '700' },
  themeRow: { flexDirection: 'row', gap: 12 },
  themeCard: { flex: 1, padding: 20, borderRadius: 20, borderWidth: 2.5, alignItems: 'center', gap: 12 },
  themeDot: { width: 28, height: 28, borderRadius: 14 },
  themeName: { fontSize: 13, fontWeight: 'bold' },
  card: { padding: 24, borderRadius: 28 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  cardSub: { fontSize: 15, lineHeight: 22 },
  inputGroup: { marginBottom: 32 },
  logList: { gap: 16 },
  logCard: { flexDirection: 'row', padding: 20, borderRadius: 24, alignItems: 'center', gap: 16 },
  logEmojiContainer: { width: 56, height: 56, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.03)', alignItems: 'center', justifyContent: 'center' },
  logEmoji: { fontSize: 28 },
  logContent: { flex: 1 },
  logDate: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
  logMood: { fontSize: 16, fontWeight: '800', letterSpacing: 1 },
  logNote: { fontSize: 14, marginTop: 6, fontStyle: 'italic' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 100, gap: 20 },
  emptyText: { textAlign: 'center', fontSize: 16, maxWidth: 200, lineHeight: 24 },
  actionListItem: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 18 },
  actionListText: { fontSize: 16, fontWeight: '600' },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 18, marginTop: 10 },
  dangerText: { color: '#ff4444', fontWeight: 'bold', fontSize: 16 },
  helplineCard: { flexDirection: 'row', padding: 22, borderRadius: 26, alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  hName: { fontWeight: 'bold', fontSize: 17, marginBottom: 2 },
  hNum: { fontSize: 15, fontWeight: '700' }
});

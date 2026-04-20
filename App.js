import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform, 
  useColorScheme,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function App() {
  const [task, setTask] = useState('');
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [ampm, setAmpm] = useState('AM');
  const [tasks, setTasks] = useState([]);
  const [category, setCategory] = useState('Normal');

  const [quote, setQuote] = useState('');
  const [author, setAuthor] = useState('');
  const [loadingQuote, setLoadingQuote] = useState(true);

  const isDark = useColorScheme() === 'dark';

  const colors = {
    bg: isDark ? '#121212' : '#F5F5F5',
    card: isDark ? '#1E1E1E' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#000000',
    accent: category === 'Important' ? '#FF3B30' : category === 'Medium' ? '#FF9500' : '#007AFF',
    placeholder: '#8E8E93',
    success: '#2ECC71',
    quoteBg: isDark ? '#2C2C2E' : '#E5E5EA'
  };

  const fetchQuote = async () => {
    setLoadingQuote(true);
    try {
      const res = await fetch('https://zenquotes.io/api/random');
      const data = await res.json();
      setQuote(data[0].q);
      setAuthor(data[0].a);
    } catch (e) {
      setQuote('The secret of getting ahead is getting started.');
      setAuthor('Mark Twain');
    } finally {
      setLoadingQuote(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  const addTask = () => {
    if (task.trim().length > 0) {
      let formattedTime = '';
      if (hours || minutes) {
        const h = hours ? hours : '00';
        const m = minutes ? minutes : '00';
        formattedTime = `${h}:${m} ${ampm}`;
      }

      setTasks([...tasks, { 
        id: Date.now().toString(), 
        text: task, 
        time: formattedTime, 
        type: category,
        completed: false 
      }]);
      
      setTask('');
      setHours('');
      setMinutes('');
      setAmpm('AM');
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((item) => item.id !== id));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>My Tasks</Text>
      </View>

      {/* Motivational Quote Section with Refresh Icon */}
      <View style={[styles.quoteContainer, { backgroundColor: colors.quoteBg }]}>
        {loadingQuote ? (
          <ActivityIndicator size="small" color={colors.accent} style={{ flex: 1 }} />
        ) : (
          <View style={styles.quoteContent}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.quoteText, { color: colors.text }]}>"{quote}"</Text>
              <Text style={[styles.authorText, { color: colors.accent }]}>- {author}</Text>
            </View>
            {/* أيقونة التحديث */}
            <TouchableOpacity onPress={fetchQuote} style={styles.refreshBtn}>
              <Ionicons name="refresh-circle" size={36} color={colors.accent} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Category Selector */}
      <View style={styles.tabContainer}>
        {['Normal', 'Medium', 'Important'].map((item) => (
          <TouchableOpacity 
            key={item} 
            onPress={() => setCategory(item)}
            style={[styles.tab, category === item && { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.tabText, { color: category === item ? '#FFF' : colors.placeholder }]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tasks List */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {tasks.filter(t => t.type === category).map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: colors.card }]}>
            <TouchableOpacity onPress={() => toggleTask(item.id)} style={styles.checkIcon}>
              <Ionicons 
                name={item.completed ? "checkmark-circle" : "ellipse-outline"} 
                size={26} 
                color={item.completed ? colors.success : colors.accent} 
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => toggleTask(item.id)} style={styles.taskInfo}>
              <Text style={[
                styles.taskText, 
                { color: colors.text },
                item.completed && styles.taskTextCompleted
              ]}>
                {item.text}
              </Text>
              {item.time ? (
                <Text style={[
                  styles.timeText, 
                  { color: colors.accent },
                  item.completed && { opacity: 0.5 }
                ]}>
                  <Ionicons name="time-outline" size={14} /> {item.time}
                </Text>
              ) : null}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => deleteTask(item.id)}>
              <Ionicons name="trash-outline" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Input Area */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.inputWrapper}
      >
        <View style={styles.inputRow}>
          <View style={[styles.timeSplitContainer, { backgroundColor: colors.card }]}>
            <TextInput
              style={[styles.timeBox, { color: colors.text }]}
              placeholder="00"
              placeholderTextColor={colors.placeholder}
              keyboardType="numeric"
              maxLength={2}
              value={hours}
              onChangeText={setHours}
            />
            <Text style={{ color: colors.text, fontWeight: 'bold' }}>:</Text>
            <TextInput
              style={[styles.timeBox, { color: colors.text }]}
              placeholder="00"
              placeholderTextColor={colors.placeholder}
              keyboardType="numeric"
              maxLength={2}
              value={minutes}
              onChangeText={setMinutes}
            />
            <TouchableOpacity onPress={() => setAmpm(ampm === 'AM' ? 'PM' : 'AM')} style={styles.ampmBtn}>
              <Text style={{ color: colors.accent, fontWeight: '900', fontSize: 13 }}>{ampm}</Text>
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={[styles.taskInput, { backgroundColor: colors.card, color: colors.text }]}
            placeholder="Write a task..."
            placeholderTextColor={colors.placeholder}
            value={task}
            onChangeText={setTask}
          />
          
          <TouchableOpacity onPress={addTask} style={[styles.addBtn, { backgroundColor: colors.accent }]}>
            <Ionicons name="add" size={30} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  header: { marginTop: 60, marginBottom: 10 },
  title: { fontSize: 32, fontWeight: 'bold' },
  
  // استايلات المقولة الجديدة
  quoteContainer: { 
    padding: 15, 
    borderRadius: 15, 
    marginBottom: 20, 
    minHeight: 80, 
    justifyContent: 'center' 
  },
  quoteContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quoteText: { fontSize: 14, fontStyle: 'italic', textAlign: 'left', marginBottom: 5 },
  authorText: { fontSize: 12, fontWeight: 'bold', textAlign: 'right' },
  refreshBtn: { padding: 5 },

  tabContainer: { flexDirection: 'row', marginBottom: 15 },
  tab: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, marginRight: 10 },
  tabText: { fontWeight: '600' },
  list: { flex: 1 },
  card: { padding: 15, borderRadius: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
  checkIcon: { marginRight: 12 },
  taskInfo: { flex: 1 },
  taskText: { fontSize: 16, fontWeight: '600' },
  taskTextCompleted: { textDecorationLine: 'line-through', opacity: 0.5 },
  timeText: { fontSize: 13, fontWeight: 'bold', marginTop: 3 },
  inputWrapper: { position: 'absolute', bottom: 30, left: 20, right: 20 },
  inputRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  timeSplitContainer: { flexDirection: 'row', alignItems: 'center', height: 50, borderRadius: 25, paddingLeft: 10, paddingRight: 5, marginRight: 10, elevation: 2 },
  timeBox: { width: 25, textAlign: 'center', fontSize: 15, fontWeight: 'bold' },
  ampmBtn: { marginLeft: 5, paddingHorizontal: 5, paddingVertical: 5, justifyContent: 'center', alignItems: 'center' },
  taskInput: { flex: 1, height: 50, borderRadius: 25, paddingHorizontal: 20, marginRight: 10, elevation: 2 },
  addBtn: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', elevation: 2 }
})
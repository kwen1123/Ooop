import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Memo = {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: string;
  date: string;
  completed: boolean;
};

const COLORS = {
  background: '#10090F',
  card: '#21121D',
  wine: '#781F43',
  pink: '#D78BAA',
  text: '#F8EAF0',
  muted: '#A98D9B',
};

export default function App() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('生活');
  const [priority, setPriority] = useState('中');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const categories = ['全部', '課業', '工作', '生活', '購物', '其他'];

  useEffect(() => {
    loadMemos();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('crimson_memos', JSON.stringify(memos));
  }, [memos]);

  const loadMemos = async () => {
    try {
      const saved = await AsyncStorage.getItem('crimson_memos');
      if (saved) setMemos(JSON.parse(saved));
    } catch (error) {
      console.log(error);
    }
  };

  const saveMemo = () => {
    if (!title.trim()) {
      Alert.alert('提醒', '請輸入備忘錄標題');
      return;
    }

    if (editingId) {
      setMemos(old =>
        old.map(m =>
          m.id === editingId
            ? { ...m, title, content, category, priority }
            : m
        )
      );
      setEditingId(null);
    } else {
      const newMemo: Memo = {
        id: Date.now().toString(),
        title,
        content,
        category,
        priority,
        date: new Date().toLocaleDateString(),
        completed: false,
      };
      setMemos(old => [newMemo, ...old]);
    }

    setTitle('');
    setContent('');
    setCategory('生活');
    setPriority('中');
  };

  const editMemo = (memo: Memo) => {
    setTitle(memo.title);
    setContent(memo.content);
    setCategory(memo.category);
    setPriority(memo.priority);
    setEditingId(memo.id);
  };

  const deleteMemo = (id: string) => {
    Alert.alert('刪除備忘錄', '確定要刪除這筆紀錄嗎？', [
      { text: '取消', style: 'cancel' },
      {
        text: '刪除',
        style: 'destructive',
        onPress: () => setMemos(old => old.filter(m => m.id !== id)),
      },
    ]);
  };

  const toggleComplete = (id: string) => {
    setMemos(old =>
      old.map(m =>
        m.id === id ? { ...m, completed: !m.completed } : m
      )
    );
  };

  const filtered = memos.filter(m =>
    (m.title + m.content).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.brand}>✦ CRIMSON MEMO</Text>
        <Text style={styles.heading}>緋紅手札</Text>
        <Text style={styles.subtitle}>讓每個想法，都有自己的位置。</Text>

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>
            {editingId ? '編輯紀錄' : '✧ 新增備忘錄'}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="輸入標題..."
            placeholderTextColor={COLORS.muted}
            value={title}
            onChangeText={setTitle}
          />

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="寫下你的想法..."
            placeholderTextColor={COLORS.muted}
            value={content}
            onChangeText={setContent}
            multiline
          />

          <Text style={styles.label}>分類</Text>
          <View style={styles.row}>
            {categories.slice(1).map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, category === c && styles.selectedChip]}
                onPress={() => setCategory(c)}
              >
                <Text style={styles.chipText}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>優先級</Text>
          <View style={styles.row}>
            {['高', '中', '低'].map(p => (
              <TouchableOpacity
                key={p}
                style={[styles.chip, priority === p && styles.selectedChip]}
                onPress={() => setPriority(p)}
              >
                <Text style={styles.chipText}>{p}優先</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={saveMemo}>
            <Text style={styles.saveText}>
              {editingId ? '儲存修改' : '+ 建立備忘錄'}
            </Text>
          </TouchableOpacity>

          {editingId && (
            <TouchableOpacity
              onPress={() => {
                setEditingId(null);
                setTitle('');
                setContent('');
              }}
            >
              <Text style={styles.cancelText}>取消編輯</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionTitle}>✧ 我的紀錄</Text>

        <TextInput
          style={styles.input}
          placeholder="搜尋備忘錄..."
          placeholderTextColor={COLORS.muted}
          value={search}
          onChangeText={setSearch}
        />

        {filtered.length === 0 ? (
          <Text style={styles.empty}>目前還沒有備忘錄，開始記錄吧。</Text>
        ) : (
          filtered.map(memo => (
            <View key={memo.id} style={styles.memoCard}>
              <View style={styles.memoHeader}>
                <Text style={styles.memoTitle}>
                  {memo.completed ? '✓ ' : '✦ '}
                  {memo.title}
                </Text>
                <Text style={styles.priority}>{memo.priority}優先</Text>
              </View>

              <Text style={styles.memoContent}>{memo.content}</Text>
              <Text style={styles.memoMeta}>
                {memo.category}　·　{memo.date}
              </Text>

              <View style={styles.row}>
                <TouchableOpacity onPress={() => editMemo(memo)}>
                  <Text style={styles.action}>編輯</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => toggleComplete(memo.id)}>
                  <Text style={styles.action}>
                    {memo.completed ? '取消完成' : '標記完成'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteMemo(memo.id)}>
                  <Text style={styles.deleteAction}>刪除</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <Text style={styles.footer}>CRIMSON MEMO · YOUR PERSONAL SPACE</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 22,
    paddingBottom: 50,
  },
  brand: {
    color: COLORS.pink,
    fontSize: 12,
    letterSpacing: 4,
    marginTop: 20,
  },
  heading: {
    color: COLORS.text,
    fontSize: 34,
    fontWeight: 'bold',
    marginTop: 10,
  },
  subtitle: {
    color: COLORS.muted,
    marginTop: 8,
    marginBottom: 25,
  },
  panel: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 18,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#54263D',
  },
  sectionTitle: {
    color: COLORS.pink,
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  input: {
    backgroundColor: '#160D14',
    borderWidth: 1,
    borderColor: '#54263D',
    borderRadius: 12,
    padding: 14,
    color: COLORS.text,
    marginBottom: 14,
  },
  textArea: {
    height: 110,
    textAlignVertical: 'top',
  },
  label: {
    color: COLORS.text,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 15,
  },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#38202F',
  },
  selectedChip: {
    backgroundColor: COLORS.wine,
    borderWidth: 1,
    borderColor: COLORS.pink,
  },
  chipText: {
    color: COLORS.text,
    fontSize: 13,
  },
  saveButton: {
    backgroundColor: COLORS.wine,
    padding: 15,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 8,
  },
  saveText: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 15,
  },
  cancelText: {
    color: COLORS.pink,
    textAlign: 'center',
    marginTop: 14,
  },
  empty: {
    color: COLORS.muted,
    textAlign: 'center',
    padding: 30,
  },
  memoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 17,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#54263D',
  },
  memoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  memoTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: 'bold',
    flex: 1,
  },
  priority: {
    color: COLORS.pink,
    fontSize: 12,
  },
  memoContent: {
    color: '#D6C0CC',
    marginTop: 12,
    lineHeight: 22,
  },
  memoMeta: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 12,
    marginBottom: 12,
  },
  action: {
    color: COLORS.pink,
    fontSize: 13,
    marginRight: 14,
  },
  deleteAction: {
    color: '#FF718D',
    fontSize: 13,
  },
  footer: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 40,
  },
});

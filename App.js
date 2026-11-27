import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Platform, useColorScheme, SafeAreaView, KeyboardAvoidingView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

const TRIP = '存入旅游基金';
const CE = [TRIP, '餐饮', '交通', '购物', '娱乐', '日用', '其他'];
const CI = ['工资', '兼职', '红包', '其他'];
const KEY = 'xk-budget-v1';
const fmt = n => (Math.round(n * 100) / 100).toLocaleString('zh-CN');

export default function App() {
  const dark = useColorScheme() === 'dark';
  const C = dark
    ? { bg: '#1c1917', card: '#292524', tx: '#f3ece4', mut: '#a39a90', bd: '#3a3531' }
    : { bg: '#faf7f2', card: '#ffffff', tx: '#2b2622', mut: '#8a8178', bd: '#eadfd3' };
  const AC = '#d97757', OK = '#3f9b6a', BAD = '#c9503f';
  const s = useMemo(() => makeStyles(C), [dark]);

  const [tx, setTx] = useState([]);
  const [goal, setGoal] = useState(20000);
  const [loaded, setLoaded] = useState(false);
  const [type, setType] = useState('E');
  const [cat, setCat] = useState(TRIP);
  const [amt, setAmt] = useState('');
  const [note, setNote] = useState('');
  const [editGoal, setEditGoal] = useState(false);
  const [goalIn, setGoalIn] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(r => {
      if (r) { try { const d = JSON.parse(r); setTx(d.tx || []); setGoal(d.goal || 20000); } catch (e) {} }
      setLoaded(true);
    });
  }, []);
  useEffect(() => { if (loaded) AsyncStorage.setItem(KEY, JSON.stringify({ tx, goal })); }, [tx, goal, loaded]);

  const now = new Date();
  const inMonth = tx.filter(t => { const d = new Date(t.d); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth(); });
  const mi = inMonth.filter(t => t.t === 'I').reduce((a, t) => a + t.a, 0);
  const spend = inMonth.filter(t => t.t === 'E' && t.c !== TRIP);
  const me = spend.reduce((a, t) => a + t.a, 0);
  const saved = tx.filter(t => t.c === TRIP).reduce((a, t) => a + t.a, 0);
  const pct = goal > 0 ? Math.min(100, (saved / goal) * 100) : 0;
  const by = {};
  spend.forEach(t => (by[t.c] = (by[t.c] || 0) + t.a));
  const cats = Object.keys(by).sort((x, y) => by[y] - by[x]);
  const list = [...tx].sort((x, y) => y.d - x.d).slice(0, 30);

  const switchType = t => { setType(t); setCat(t === 'E' ? TRIP : CI[0]); };
  const add = () => {
    const a = parseFloat(amt);
    if (!(a > 0)) return Alert.alert('请输入大于 0 的金额');
    setTx([...tx, { t: type, a, c: cat, n: note.trim(), d: Date.now() }]);
    setAmt(''); setNote('');
  };
  const del = d => Alert.alert('删除这笔记录？', '', [
    { text: '取消', style: 'cancel' },
    { text: '删除', style: 'destructive', onPress: () => setTx(tx.filter(t => t.d !== d)) },
  ]);
  const saveGoal = () => { const v = parseFloat(goalIn); if (v > 0) setGoal(v); setEditGoal(false); };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          <Text style={s.h1}>🦀 小克记账本</Text>

          <View style={s.card}>
            <View style={s.sum}>
              <View style={s.sumc}><Text style={s.mut}>本月收入</Text><Text style={[s.big, { color: OK }]}>{fmt(mi)}</Text></View>
              <View style={s.sumc}><Text style={s.mut}>本月支出</Text><Text style={[s.big, { color: BAD }]}>{fmt(me)}</Text></View>
              <View style={s.sumc}><Text style={s.mut}>本月结余</Text><Text style={[s.big, { color: mi - me >= 0 ? OK : BAD }]}>{fmt(mi - me)}</Text></View>
            </View>
          </View>

          <View style={s.card}>
            <View style={s.rowb}>
              <Text style={s.bold}>🇬🇧 英国旅游基金</Text>
              <TouchableOpacity onPress={() => { setGoalIn(String(goal)); setEditGoal(!editGoal); }}><Text style={s.mut}>设目标</Text></TouchableOpacity>
            </View>
            {editGoal && (
              <View style={[s.row, { marginTop: 8 }]}>
                <TextInput style={[s.input, { flex: 1 }]} value={goalIn} onChangeText={setGoalIn} keyboardType="numeric" placeholder="目标金额" placeholderTextColor={C.mut} />
                <TouchableOpacity style={s.btn} onPress={saveGoal}><Text style={s.btnt}>确定</Text></TouchableOpacity>
              </View>
            )}
            <View style={s.bar}><View style={[s.barin, { width: pct + '%', backgroundColor: AC }]} /></View>
            <Text style={s.mut}>已存 {fmt(saved)} / 目标 {fmt(goal)}（{pct.toFixed(1)}%）· 还差 {fmt(Math.max(0, goal - saved))}</Text>
          </View>

          <View style={s.card}>
            <View style={[s.row, { marginBottom: 8 }]}>
              {[['E', '支出'], ['I', '收入']].map(([k, l]) => (
                <TouchableOpacity key={k} style={[s.seg, type === k && { backgroundColor: AC, borderColor: AC }]} onPress={() => switchType(k)}>
                  <Text style={{ color: type === k ? '#fff' : C.mut }}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
              {(type === 'E' ? CE : CI).map(c => (
                <TouchableOpacity key={c} style={[s.chip, cat === c && { backgroundColor: AC, borderColor: AC }]} onPress={() => setCat(c)}>
                  <Text style={{ color: cat === c ? '#fff' : C.tx }}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput style={[s.input, { marginBottom: 8 }]} value={amt} onChangeText={setAmt} keyboardType="decimal-pad" placeholder="金额" placeholderTextColor={C.mut} />
            <View style={s.row}>
              <TextInput style={[s.input, { flex: 1 }]} value={note} onChangeText={setNote} placeholder="备注（可选）" placeholderTextColor={C.mut} />
              <TouchableOpacity style={s.btn} onPress={add}><Text style={s.btnt}>记一笔</Text></TouchableOpacity>
            </View>
          </View>

          <View style={s.card}>
            <Text style={s.bold}>本月支出分类</Text>
            {cats.length === 0 ? <Text style={[s.mut, { marginTop: 6 }]}>还没有支出</Text> :
              cats.map(k => (
                <View key={k} style={[s.rowb, { paddingVertical: 3 }]}>
                  <Text style={{ color: C.tx }}>{k}</Text>
                  <Text style={{ color: C.tx }}>{fmt(by[k])}（{((by[k] / me) * 100).toFixed(0)}%）</Text>
                </View>
              ))}
          </View>

          <View style={s.card}>
            <Text style={s.bold}>最近记录</Text>
            {list.length === 0 ? <Text style={[s.mut, { marginTop: 6 }]}>记下第一笔吧～</Text> :
              list.map(t => {
                const d = new Date(t.d);
                return (
                  <TouchableOpacity key={t.d} style={s.item} onLongPress={() => del(t.d)}>
                    <View>
                      <Text style={{ color: C.tx }}>{t.c}{t.n ? ' · ' + t.n : ''}</Text>
                      <Text style={s.mut}>{d.getMonth() + 1}月{d.getDate()}日</Text>
                    </View>
                    <Text style={{ color: t.t === 'I' ? OK : BAD, fontWeight: '600' }}>{t.t === 'I' ? '+' : '-'}{fmt(t.a)}</Text>
                  </TouchableOpacity>
                );
              })}
            {list.length > 0 && <Text style={[s.mut, { marginTop: 8, fontSize: 12 }]}>长按记录可删除</Text>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = C => StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  h1: { fontSize: 22, fontWeight: '700', color: C.tx, marginBottom: 14, marginTop: 4 },
  card: { backgroundColor: C.card, borderColor: C.bd, borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12 },
  sum: { flexDirection: 'row' },
  sumc: { flex: 1, alignItems: 'center' },
  big: { fontSize: 18, fontWeight: '700', marginTop: 2 },
  mut: { color: C.mut, fontSize: 13 },
  bold: { color: C.tx, fontWeight: '700', fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowb: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bar: { height: 12, backgroundColor: C.bd, borderRadius: 6, overflow: 'hidden', marginVertical: 8 },
  barin: { height: '100%' },
  input: { backgroundColor: C.bg, borderColor: C.bd, borderWidth: 1, borderRadius: 10, padding: 10, color: C.tx, fontSize: 15 },
  btn: { backgroundColor: '#d97757', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 11 },
  btnt: { color: '#fff', fontWeight: '600' },
  seg: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: C.bd, backgroundColor: C.bg },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1, borderColor: C.bd, marginRight: 6, backgroundColor: C.bg },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.bd },
});

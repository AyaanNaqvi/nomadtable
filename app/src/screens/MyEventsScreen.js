import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Avatar from '../components/Avatar';
import { useApp } from '../context/AppContext';
import { TRAVELERS } from '../data/mockData';
import { colors, radius, spacing } from '../theme/colors';

const nameFor = (initials) => TRAVELERS.find((t) => t.initials === initials);

export default function MyEventsScreen() {
  const navigation = useNavigation();
  const { myEvents, user, actions } = useApp();
  const [tab, setTab] = useState('upcoming');
  const [expandedId, setExpandedId] = useState(null);

  const upcoming = useMemo(() => myEvents.filter((e) => e.status !== 'past'), [myEvents]);
  const past = useMemo(() => myEvents.filter((e) => e.status === 'past'), [myEvents]);
  const list = tab === 'upcoming' ? upcoming : past;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>My events</Text>
      </View>

      <View style={styles.tabs}>
        {[
          { id: 'upcoming', label: 'Upcoming', count: upcoming.length },
          { id: 'past', label: 'Past', count: past.length },
        ].map((t) => (
          <TouchableOpacity
            key={t.id}
            style={[styles.tab, tab === t.id && styles.tabActive]}
            onPress={() => setTab(t.id)}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>
              {t.label} ({t.count})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {list.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={36} color={colors.textFaint} />
            <Text style={styles.emptyText}>
              {tab === 'upcoming'
                ? 'You have no upcoming events. Tap + on the map to create one.'
                : 'Events you have ended will show up here.'}
            </Text>
          </View>
        ) : (
          list.map((ev) => {
            const joiners = ev.attendees.filter((i) => i !== user.initials);
            const open = expandedId === ev.id;
            return (
              <View key={ev.id} style={styles.card}>
                <TouchableOpacity
                  style={styles.cardTop}
                  onPress={() => setExpandedId(open ? null : ev.id)}
                >
                  <View style={[styles.icon, { backgroundColor: ev.color }]}>
                    <Ionicons name={ev.icon} size={18} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {ev.title}
                    </Text>
                    <Text style={styles.cardSub}>
                      {ev.schedule} · {ev.price}
                    </Text>
                  </View>
                  <View style={styles.joinedPill}>
                    <Ionicons name="people-outline" size={13} color={colors.primary} />
                    <Text style={styles.joinedPillText}>{joiners.length} joined</Text>
                  </View>
                  <Ionicons
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={colors.textFaint}
                  />
                </TouchableOpacity>

                {open && (
                  <View style={styles.details}>
                    <Text style={styles.detailsLabel}>Who joined</Text>
                    {joiners.length === 0 ? (
                      <Text style={styles.noOne}>No one has joined yet.</Text>
                    ) : (
                      joiners.map((initials) => {
                        const person = nameFor(initials);
                        return (
                          <View key={initials} style={styles.person}>
                            <Avatar
                              initials={initials}
                              color={person?.color ?? colors.textFaint}
                              size={30}
                            />
                            <Text style={styles.personName}>{person?.name ?? initials}</Text>
                            {person && <Text style={styles.flag}>{person.country}</Text>}
                          </View>
                        );
                      })
                    )}

                    {ev.status !== 'past' && (
                      <TouchableOpacity style={styles.endBtn} onPress={() => actions.endEvent(ev.id)}>
                        <Ionicons name="checkmark-done-outline" size={15} color={colors.textDim} />
                        <Text style={styles.endBtnText}>End event</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  tabs: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  tab: {
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.textDim },
  tabTextActive: { color: '#fff' },
  content: { padding: spacing.md, gap: spacing.sm, paddingBottom: 90 },
  card: {
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    backgroundColor: '#fff',
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  cardSub: { fontSize: 12, color: colors.textDim, marginTop: 2 },
  joinedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FDEDEF',
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  joinedPillText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  details: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    padding: spacing.md,
  },
  detailsLabel: { fontSize: 12, fontWeight: '700', color: colors.textDim, marginBottom: spacing.sm },
  noOne: { fontSize: 13, color: colors.textFaint },
  person: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 5 },
  personName: { fontSize: 14, fontWeight: '600', color: colors.text },
  flag: { fontSize: 13 },
  endBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingVertical: 10,
    marginTop: spacing.md,
  },
  endBtnText: { fontSize: 13, fontWeight: '700', color: colors.textDim },
  empty: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xl, paddingHorizontal: spacing.xl },
  emptyText: { textAlign: 'center', color: colors.textFaint, fontSize: 13, lineHeight: 20 },
});

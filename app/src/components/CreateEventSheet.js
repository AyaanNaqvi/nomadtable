import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';

const CATEGORY_OPTIONS = [
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'food', label: 'Food & Drinks' },
  { id: 'outdoors', label: 'Outdoors' },
  { id: 'culture', label: 'Culture' },
];

export default function CreateEventSheet({ visible, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('nightlife');
  const [description, setDescription] = useState('');
  const [schedule, setSchedule] = useState('');
  const [price, setPrice] = useState('');

  const reset = () => {
    setTitle('');
    setCategory('nightlife');
    setDescription('');
    setSchedule('');
    setPrice('');
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = () => {
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      category,
      description: description.trim(),
      schedule: schedule.trim(),
      price: price.trim(),
    });
    reset();
  };

  const canSubmit = title.trim().length > 0;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={close}>
      <View style={styles.backdrop}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={close} />
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <Text style={styles.heading}>Create an event</Text>
            <TouchableOpacity onPress={close} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close" size={22} color={colors.textDim} />
            </TouchableOpacity>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>What's happening?</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Sunset rooftop drinks"
              placeholderTextColor={colors.textFaint}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.chipRow}>
              {CATEGORY_OPTIONS.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.chip, category === c.id && styles.chipActive]}
                  onPress={() => setCategory(c.id)}
                >
                  <Text style={[styles.chipText, category === c.id && styles.chipTextActive]}>
                    {c.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Details</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="Tell travelers what to expect"
              placeholderTextColor={colors.textFaint}
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>When</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Fri · 8:00 PM"
                  placeholderTextColor={colors.textFaint}
                  value={schedule}
                  onChangeText={setSchedule}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Price</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Free"
                  placeholderTextColor={colors.textFaint}
                  value={price}
                  onChangeText={setPrice}
                />
              </View>
            </View>
          </ScrollView>

          <TouchableOpacity
            style={[styles.submit, !canSubmit && styles.submitDisabled]}
            onPress={submit}
            disabled={!canSubmit}
          >
            <Ionicons name="location-outline" size={16} color="#fff" />
            <Text style={styles.submitText}>Post to map</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    maxHeight: '90%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  heading: { fontSize: 18, fontWeight: '800', color: colors.text },
  label: { fontSize: 12, fontWeight: '700', color: colors.textDim, marginTop: spacing.md, marginBottom: 6 },
  input: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text,
  },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.textDim },
  chipTextActive: { color: '#fff' },
  twoCol: { flexDirection: 'row', gap: spacing.sm },
  submit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 14,
    marginTop: spacing.lg,
  },
  submitDisabled: { opacity: 0.4 },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});

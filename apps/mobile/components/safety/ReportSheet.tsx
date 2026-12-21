import { useEffect, useState } from 'react';
import { BottomSheet, GhostButton, PrimaryButton, Text, TextField } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';
import { useToast } from '../shell/Toast';

type Props = {
  visible: boolean;
  onClose: () => void;
  subjectId: string;
  subjectName?: string;
  sessionId?: string | null;
  variant?: 'glass' | 'immersive';
};

export function ReportSheet({
  visible,
  onClose,
  subjectId,
  subjectName,
  sessionId,
  variant = 'glass',
}: Props) {
  const { fileReport } = useApp();
  const toast = useToast();
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible) setNote('');
  }, [visible]);

  const submit = () => {
    fileReport({
      subjectId,
      sessionId: sessionId ?? undefined,
      source: 'call',
      note: note.trim() || undefined,
    });
    toast.show({ title: 'Thank you for telling us — your report is private', tone: 'neutral' });
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Tell us what happened"
      subtitle={subjectName ? `About ${subjectName} — private` : 'A private note for our safety team'}
      variant={variant}
    >
      <Text variant="body" tone="secondary" style={{ marginBottom: 12 }}>
        We're sorry something felt unsafe. Your note stays private, you don't have to prove anything, and reporting never counts against you.
      </Text>
      <TextField
        label="What happened?"
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="Only as much as you wish to share — a few words is enough"
        style={{ minHeight: 96 }}
      />
      <PrimaryButton title="Send privately" fullWidth onPress={submit} style={{ marginTop: 16 }} />
      <GhostButton title="Not now" onPress={onClose} style={{ marginTop: 8, alignSelf: 'center' }} />
    </BottomSheet>
  );
}

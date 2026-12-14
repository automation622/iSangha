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
    toast.show({ title: 'Report filed — private', tone: 'neutral' });
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Report"
      subtitle={subjectName ? `About ${subjectName}` : 'Private note for safety review'}
      variant={variant}
    >
      <Text variant="body" tone="secondary" style={{ marginBottom: 12 }}>
        Your note stays private. It helps keep the circle safe.
      </Text>
      <TextField
        label="What happened?"
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="Optional details for review"
        style={{ minHeight: 96 }}
      />
      <PrimaryButton title="Submit report" fullWidth onPress={submit} style={{ marginTop: 16 }} />
      <GhostButton title="Cancel" onPress={onClose} style={{ marginTop: 8, alignSelf: 'center' }} />
    </BottomSheet>
  );
}

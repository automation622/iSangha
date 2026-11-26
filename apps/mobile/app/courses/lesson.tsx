import { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Chip, PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { aiService } from '../../lib/aiClient';
import { guardUserText } from '../../lib/guardedText';

type Tab = 'lesson' | 'summary' | 'qa' | 'quiz';

export default function LessonPlayer() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string; slug: string }>();
  const router = useRouter();
  const { courses, completeLesson, openSos } = useApp();
  const { colors, spacing } = useTheme();
  const lesson = courses.flatMap((c) => c.lessons).find((l) => l.id === lessonId);
  const [tab, setTab] = useState<Tab>('lesson');
  const [summary, setSummary] = useState<string | null>(null);
  const [qa, setQa] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<string | null>(null);

  const loadSummary = async () => {
    if (!lesson?.body) return;
    setSummary(await aiService.courseSummary(lesson.body));
  };

  const ask = async () => {
    guardUserText(qa, openSos);
    if (!lesson?.body) return;
    const res = await aiService.guideChat({
      messages: [{ role: 'user', content: `Lesson excerpt: ${lesson.body.slice(0, 1200)}\nQuestion: ${qa}` }],
    });
    setAnswer(res);
  };

  const loadQuiz = async () => {
    if (!lesson?.body) return;
    const raw = await aiService.guideChat({
      messages: [{ role: 'user', content: `3 quiz questions for: ${lesson.body.slice(0, 800)}` }],
    });
    setQuiz(raw);
  };

  return (
    <Screen title={lesson?.title ?? 'Lesson'}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {(['lesson', 'summary', 'qa', 'quiz'] as Tab[]).map((t) => (
          <Chip key={t} label={t} selected={tab === t} onPress={() => setTab(t)} />
        ))}
      </View>
      {tab === 'lesson' ? (
        <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textPrimary, lineHeight: 24 }}>
          {lesson?.body}
        </Text>
      ) : null}
      {tab === 'summary' ? (
        <View style={{ gap: spacing.sm }}>
          <PrimaryButton title="Generate summary" onPress={() => void loadSummary()} />
          {summary ? (
            <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textPrimary, lineHeight: 22 }}>
              {summary}
            </Text>
          ) : null}
        </View>
      ) : null}
      {tab === 'qa' ? (
        <View style={{ gap: spacing.sm }}>
          <TextField label="Your question" value={qa} onChangeText={setQa} multiline />
          <PrimaryButton title="Ask AI" onPress={() => void ask()} />
          {answer ? (
            <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, lineHeight: 22 }}>
              {answer}
            </Text>
          ) : null}
        </View>
      ) : null}
      {tab === 'quiz' ? (
        <View style={{ gap: spacing.sm }}>
          <PrimaryButton title="Quick quiz" onPress={() => void loadQuiz()} />
          {quiz ? (
            <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textPrimary, lineHeight: 22 }}>
              {quiz}
            </Text>
          ) : null}
        </View>
      ) : null}
      <PrimaryButton
        title="Complete lesson"
        onPress={() => {
          if (lessonId) completeLesson(String(lessonId));
          router.back();
        }}
      />
    </Screen>
  );
}
import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { soulSyncQuestionConfig } from '../lib/soulSyncOptions';
import { parseSoulSyncAnswer, serializeSoulSyncAnswer } from '../lib/soulSyncOptions';
import { useApp } from '../lib/AppContext';
import { useToast } from '../components/shell/Toast';
import { SoulSyncDone } from '../components/onboarding/SoulSyncDone';
import { SoulSyncIntro } from '../components/onboarding/SoulSyncIntro';
import { SoulSyncQuestion } from '../components/onboarding/SoulSyncQuestion';

type Step = 'intro' | 'question' | 'done';

function countAnswered(answers: Record<string, string>): number {
  return soulSyncQuestionConfig.filter((q) => {
    const parsed = parseSoulSyncAnswer(q.id, answers[q.id]);
    return parsed.length > 0;
  }).length;
}

export default function SoulSyncScreen() {
  const router = useRouter();
  const toast = useToast();
  const { soulSyncAnswers, answerSoulSync, soulSyncBlocked, displayName, onboardingDone } = useApp();

  const answeredCount = useMemo(() => countAnswered(soulSyncAnswers), [soulSyncAnswers]);
  // Freeze at mount: live `!soulSyncBlocked` would flip to edit mode on the last answer
  // and call leaveEdit() instead of showing the done screen.
  const [editMode] = useState(() => onboardingDone && !soulSyncBlocked);
  const [step, setStep] = useState<Step>(() => (editMode ? 'question' : 'intro'));
  const [questionIndex, setQuestionIndex] = useState(0);

  const leaveEdit = () => {
    toast.show({ title: 'Preferences saved' });
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/account');
  };

  if (step === 'intro') {
    return <SoulSyncIntro onBegin={() => setStep('question')} />;
  }

  if (step === 'done') {
    return <SoulSyncDone displayName={displayName} />;
  }

  const config = soulSyncQuestionConfig[questionIndex];
  const selected = parseSoulSyncAnswer(config.id, soulSyncAnswers[config.id]);
  const hasAnswer = selected.length > 0;
  const primaryDisabled = config.required ? !hasAnswer : false;

  const primaryLabel =
    editMode && questionIndex === soulSyncQuestionConfig.length - 1
      ? 'Save changes'
      : questionIndex === soulSyncQuestionConfig.length - 1
        ? 'Save & continue'
        : 'Next';

  const onBack = () => {
    if (questionIndex === 0) {
      if (editMode) router.back();
      else setStep('intro');
    } else {
      setQuestionIndex(questionIndex - 1);
    }
  };

  const onNext = () => {
    if (questionIndex < soulSyncQuestionConfig.length - 1) {
      setQuestionIndex(questionIndex + 1);
      return;
    }
    if (editMode) {
      leaveEdit();
      return;
    }
    setStep('done');
  };

  const onSkip = !config.required
    ? () => {
        if (questionIndex < soulSyncQuestionConfig.length - 1) setQuestionIndex(questionIndex + 1);
        else if (editMode) leaveEdit();
        else setStep('done');
      }
    : undefined;

  return (
    <SoulSyncQuestion
      config={config}
      stepIndex={questionIndex}
      answeredCount={answeredCount}
      rawAnswer={soulSyncAnswers[config.id]}
      editMode={editMode}
      onBack={onBack}
      onNext={onNext}
      onSkip={onSkip}
      onChange={(value) => answerSoulSync(config.id, value)}
      primaryLabel={primaryLabel}
      primaryDisabled={primaryDisabled}
    />
  );
}
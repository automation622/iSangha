import React, { useMemo, useRef, useState } from 'react';
import Animated, { FadeIn, SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { soulSyncQuestionConfig } from '../lib/soulSyncOptions';
import { parseSoulSyncAnswer } from '../lib/soulSyncOptions';
import { useApp } from '../lib/AppContext';
import { useToast } from '../components/shell/Toast';
import { useTheme } from '../lib/theme';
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

function SoulSyncStepShell({
  stepKey,
  children,
}: {
  stepKey: string;
  children: React.ReactNode;
}) {
  const { reduceMotion } = useTheme();
  const entering = reduceMotion ? FadeIn.duration(90) : SlideInRight.duration(260);
  const exiting = reduceMotion ? undefined : SlideOutLeft.duration(260);
  return (
    <Animated.View key={stepKey} entering={entering} exiting={exiting} style={{ flex: 1 }}>
      {children}
    </Animated.View>
  );
}

export default function SoulSyncScreen() {
  const router = useRouter();
  const toast = useToast();
  const { soulSyncAnswers, answerSoulSync, soulSyncBlocked, displayName, onboardingDone } = useApp();
  const stepDir = useRef<'fwd' | 'back'>('fwd');

  const answeredCount = useMemo(() => countAnswered(soulSyncAnswers), [soulSyncAnswers]);
  const [editMode] = useState(() => onboardingDone && !soulSyncBlocked);
  const [step, setStep] = useState<Step>(() => (editMode ? 'question' : 'intro'));
  const [questionIndex, setQuestionIndex] = useState(0);

  const leaveEdit = () => {
    toast.show({ title: 'Preferences saved' });
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/account');
  };

  if (step === 'intro') {
    return (
      <SoulSyncStepShell stepKey="intro">
        <SoulSyncIntro
          onBegin={() => {
            stepDir.current = 'fwd';
            setStep('question');
          }}
        />
      </SoulSyncStepShell>
    );
  }

  if (step === 'done') {
    return (
      <SoulSyncStepShell stepKey="done">
        <SoulSyncDone displayName={displayName} />
      </SoulSyncStepShell>
    );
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
    stepDir.current = 'back';
    if (questionIndex === 0) {
      if (editMode) router.back();
      else setStep('intro');
    } else {
      setQuestionIndex(questionIndex - 1);
    }
  };

  const onNext = () => {
    stepDir.current = 'fwd';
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
        stepDir.current = 'fwd';
        if (questionIndex < soulSyncQuestionConfig.length - 1) setQuestionIndex(questionIndex + 1);
        else if (editMode) leaveEdit();
        else setStep('done');
      }
    : undefined;

  return (
    <SoulSyncStepShell stepKey={`q-${questionIndex}`}>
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
    </SoulSyncStepShell>
  );
}
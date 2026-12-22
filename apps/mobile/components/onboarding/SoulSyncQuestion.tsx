import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import {
  Chip,
  GhostButton,
  IconButton,
  PrimaryButton,
  SegmentedControl,
  SegmentedProgress,
  Text,
} from '@isangha/ui';
import {
  soulSyncQuestionConfig,
  type SoulSyncQuestionConfig,
  parseSoulSyncAnswer,
  serializeSoulSyncAnswer,
} from '../../lib/soulSyncOptions';
import { useTheme } from '../../lib/theme';
import { feedback } from '../../lib/feedback';
import { Screen } from '../Screen';
import { SosButton } from '../SosButton';
import { SoulSyncOptionCard } from './SoulSyncOptionCard';
import { SharedAxis, type SharedAxisDirection } from '../motion/SharedAxis';

export interface SoulSyncQuestionProps {
  config: SoulSyncQuestionConfig;
  stepIndex: number;
  /** Navigation direction for the header transition: 1 forward, -1 back. */
  direction?: SharedAxisDirection;
  answeredCount: number;
  rawAnswer: string | undefined;
  editMode: boolean;
  onBack: () => void;
  onNext: () => void;
  onSkip?: () => void;
  onChange: (value: string) => void;
  primaryLabel: string;
  primaryDisabled: boolean;
}

export function SoulSyncQuestion({
  config,
  stepIndex,
  direction = 1,
  answeredCount,
  rawAnswer,
  editMode,
  onBack,
  onNext,
  onSkip,
  onChange,
  primaryLabel,
  primaryDisabled,
}: SoulSyncQuestionProps) {
  const selected = parseSoulSyncAnswer(config.id, rawAnswer);
  const requiredCount = soulSyncQuestionConfig.filter((q) => q.required).length;
  const needMore = Math.max(0, requiredCount - answeredCount);
  const { colors, reduceMotion } = useTheme();
  const prevAnswered = useRef(answeredCount);

  useEffect(() => {
    if (answeredCount >= 3 && prevAnswered.current < 3) {
      feedback('success');
    }
    prevAnswered.current = answeredCount;
  }, [answeredCount]);

  const toggleChip = (label: string) => {
    const next = config.multi
      ? selected.includes(label)
        ? selected.filter((x) => x !== label)
        : [...selected, label]
      : [label];
    onChange(serializeSoulSyncAnswer(next));
  };

  const scaleValue = selected[0] ?? config.options[0]?.label ?? '';
  const scaleDesc = config.options.find((o) => o.label === scaleValue)?.description;

  const footer = (
    <View style={{ gap: 12 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        {needMore > 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 }}>
            <Ionicons name="heart-outline" size={14} color={colors.textSecondary as string} />
            <Text variant="footnote" tone="secondary">
              {`${needMore} more ${needMore === 1 ? 'answer' : 'answers'} helps us suggest a circle`}
            </Text>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 }}>
            <Ionicons name="checkmark-circle-outline" size={14} color={colors.success as string} />
            <Text variant="footnote" tone="success">
              Thank you — that's enough to suggest circles
            </Text>
          </View>
        )}
        {onSkip ? (
          <GhostButton testID="soul-sync-skip" title="Skip for now" size="sm" onPress={onSkip} accessibilityLabel="Skip this question" />
        ) : (
          <View />
        )}
      </View>
      <PrimaryButton
        testID="soul-sync-next"
        title={primaryLabel}
        size="lg"
        fullWidth
        disabled={primaryDisabled}
        onPress={onNext}
      />
    </View>
  );

  return (
    <Screen
      header={editMode ? 'compact' : 'none'}
      title={editMode ? 'Soul Sync' : undefined}
      back={editMode ? onBack : undefined}
      showSos={editMode}
      background="onboarding"
      scroll
      footer={footer}
    >
      {!editMode ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 24,
            marginTop: -8,
          }}
        >
          <IconButton icon="chevron-back" accessibilityLabel="Back" variant="ghost" onPress={onBack} />
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <SegmentedProgress
              total={soulSyncQuestionConfig.length}
              completed={answeredCount}
              current={stepIndex}
              label={`Soul Sync progress, question ${stepIndex + 1} of ${soulSyncQuestionConfig.length}`}
            />
          </View>
          <SosButton />
        </View>
      ) : (
        <View style={{ marginBottom: 16 }}>
          <SegmentedProgress
            total={soulSyncQuestionConfig.length}
            completed={answeredCount}
            current={stepIndex}
            label={`Soul Sync progress, question ${stepIndex + 1} of ${soulSyncQuestionConfig.length}`}
          />
        </View>
      )}

      {/* distance 8, not 16: the step shell already travels 16px, so the
          header leads by 8 more instead of compounding to a 32px slide. */}
      <SharedAxis key={`head-${stepIndex}`} direction={direction} distance={8}>
        <Text variant="overline" tone="accent">{`Question ${stepIndex + 1} of ${soulSyncQuestionConfig.length}`}</Text>
        <Text variant="title1">{config.title}</Text>
        <Text variant="callout" tone="secondary">
          {config.helper}
        </Text>
      </SharedAxis>

      <View style={{ marginTop: 24, gap: 10 }}>
        {config.display === 'chips' ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {config.options.slice(0, 6).map((opt, optIndex) => (
              <Animated.View
                key={opt.label}
                entering={
                  reduceMotion || optIndex >= 6
                    ? FadeIn.duration(90)
                    : FadeInDown.delay(optIndex * 40).duration(240)
                }
              >
                <Chip
                  testID={optIndex === 0 ? 'soul-sync-option-first' : undefined}
                  label={opt.label}
                  variant="choice"
                  selected={selected.includes(opt.label)}
                  icon={opt.icon}
                  role={config.multi ? 'checkbox' : 'radio'}
                  onPress={() => toggleChip(opt.label)}
                />
              </Animated.View>
            ))}
          </View>
        ) : null}

        {config.display === 'cards' ? (
          <View style={{ gap: 10 }}>
            {config.options.slice(0, 6).map((opt, optIndex) => (
              <Animated.View
                key={opt.label}
                entering={
                  reduceMotion || optIndex >= 6
                    ? FadeIn.duration(90)
                    : FadeInDown.delay(optIndex * 40).duration(240)
                }
              >
                <SoulSyncOptionCard
                  testID={optIndex === 0 ? 'soul-sync-option-first' : undefined}
                  label={opt.label}
                  description={opt.description}
                  selected={selected.includes(opt.label)}
                  onPress={() => onChange(serializeSoulSyncAnswer([opt.label]))}
                />
              </Animated.View>
            ))}
          </View>
        ) : null}

        {config.display === 'scale' ? (
          <View style={{ gap: 16 }}>
            <SegmentedControl
              options={config.options.map((o) => ({ value: o.label, label: o.label }))}
              value={scaleValue}
              onChange={(v) => onChange(serializeSoulSyncAnswer([v]))}
              accessibilityLabel="Importance of same-gender matching"
              size="md"
              fullWidth
            />
            {scaleDesc ? (
              <Text variant="footnote" tone="secondary">
                {scaleDesc}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
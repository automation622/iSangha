import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface, PressableScale, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import type { FeedPost } from '../../lib/seed';
import { formatPollEndsIn } from './feedMeta';
import { pluralize as pluralizeLib } from '../../lib/format';
import { CURRENT_USER_ID } from '../../lib/seed';

type PollBlockProps = {
  post: FeedPost;
  votedIndex: number | null | undefined;
  onVote?: (index: number) => void;
};

function totalVotes(post: FeedPost, userVote: number | null | undefined): number {
  const base = post.pollVotes ?? post.pollOptions?.map(() => 0) ?? [];
  let total = base.reduce((a, b) => a + b, 0);
  if (userVote != null && userVote >= 0) total += 1;
  return Math.max(total, 1);
}

export function PollBlock({ post, votedIndex, onVote }: PollBlockProps) {
  const { colors, radius } = useTheme();
  const options = post.pollOptions ?? [];
  const baseVotes = post.pollVotes ?? options.map(() => 0);
  const isOwner = post.authorId === CURRENT_USER_ID;
  const showResults = votedIndex != null || isOwner;
  const total = totalVotes(post, votedIndex ?? null);
  const endsIn = formatPollEndsIn(post.pollEndsAt);

  return (
    <View style={{ gap: 8, marginTop: 12 }}>
      {options.map((label, index) => {
        const count = (baseVotes[index] ?? 0) + (votedIndex === index ? 1 : 0);
        const pct = showResults ? Math.round((count / total) * 100) : 0;
        const chosen = votedIndex === index;
        const canVote = !showResults && onVote;
        const body = (
          <View
            style={{
              minHeight: 48,
              paddingHorizontal: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              overflow: 'hidden',
            }}
          >
            {showResults ? (
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${pct}%`,
                  backgroundColor: colors.accentSoft as string,
                }}
              />
            ) : null}
            {!showResults ? (
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: radius.pill,
                  borderWidth: 2,
                  borderColor: colors.controlBorder as string,
                }}
              />
            ) : null}
            <Text variant="body" style={{ flex: 1 }}>
              {label}
            </Text>
            {showResults ? (
              <>
                <Text variant="label">{pct}%</Text>
                {chosen ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.accent as string} />
                ) : null}
              </>
            ) : null}
          </View>
        );
        if (canVote) {
          return (
            <PressableScale
              key={label}
              onPress={() => onVote(index)}
              accessibilityRole="radio"
              accessibilityState={{ selected: chosen }}
              accessibilityLabel={label}
            >
              <GlassSurface level="strong" radius="md" padding={0}>
                {body}
              </GlassSurface>
            </PressableScale>
          );
        }
        return (
          <GlassSurface key={label} level="strong" radius="md" padding={0}>
            {body}
          </GlassSurface>
        );
      })}
      <Text variant="footnote" tone="tertiary">
        {votedIndex != null
          ? `You voted · ${pluralizeLib(total, 'vote', 'votes')} · ${endsIn}`
          : `${pluralizeLib(total, 'vote', 'votes')} · ${endsIn}`}
      </Text>
    </View>
  );
}
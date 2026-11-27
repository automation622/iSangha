import { View } from 'react-native';
import { Avatar, Divider, Text } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';
import type { FeedComment } from '../../lib/seed';
import { formatRelative } from '../../lib/format';

export function CommentRow({ comment, showDivider }: { comment: FeedComment; showDivider?: boolean }) {
  const { getUser } = useApp();
  const author = getUser(comment.authorId).name;
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 12 }}>
        <Avatar name={author} size="sm" />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text variant="label">{author}</Text>
            <Text variant="caption" tone="tertiary">
              {formatRelative(comment.createdAt)}
            </Text>
          </View>
          <Text variant="callout">{comment.body}</Text>
        </View>
      </View>
      {showDivider ? <Divider /> : null}
    </View>
  );
}
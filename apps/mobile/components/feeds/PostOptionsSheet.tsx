import { BottomSheet, ListGroup, ListRow } from '@isangha/ui';
import { useToast } from '../shell/Toast';

type Props = {
  visible: boolean; saved: boolean; isOwn?: boolean; authorName?: string;
  onClose: () => void; onToggleSave: () => void;
  onReport?: () => void; onBlock?: () => void; onDelete?: () => void;
};

export function PostOptionsSheet({ visible, saved, isOwn, authorName, onClose, onToggleSave, onReport, onBlock, onDelete }: Props) {
  const { show: showToast } = useToast();
  return (
    <BottomSheet visible={visible} onClose={onClose} title="More options">
      <ListGroup>
        <ListRow title={saved ? 'Remove from saved' : 'Save post'} leading="bookmark-outline"
          onPress={() => { onToggleSave(); onClose(); }} />
        {isOwn ? (
          <ListRow title="Delete my post" leading="trash-outline"
            onPress={() => { onDelete?.(); showToast({ title: 'Post deleted' }); onClose(); }} />
        ) : (
          <>
            <ListRow title="Report post" leading="flag-outline"
              onPress={() => { onReport?.(); showToast({ title: "Thanks for letting us know. We'll take a look." }); onClose(); }} />
            <ListRow title={authorName ? `Block ${authorName}` : 'Block author'} leading="ban-outline"
              onPress={() => { onBlock?.(); showToast({ title: 'Blocked. You will not see their posts.' }); onClose(); }} />
          </>
        )}
      </ListGroup>
    </BottomSheet>
  );
}

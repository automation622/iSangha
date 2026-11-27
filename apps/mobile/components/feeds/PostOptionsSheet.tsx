import { BottomSheet, ListGroup, ListRow } from '@isangha/ui';
import { useToast } from '../shell/Toast';

type PostOptionsSheetProps = {
  visible: boolean;
  saved: boolean;
  onClose: () => void;
  onToggleSave: () => void;
};

export function PostOptionsSheet({ visible, saved, onClose, onToggleSave }: PostOptionsSheetProps) {
  const { show: showToast } = useToast();
  return (
    <BottomSheet visible={visible} onClose={onClose} title="More options">
      <ListGroup>
        <ListRow
          title={saved ? 'Remove from saved' : 'Save post'}
          leading="bookmark-outline"
          onPress={() => {
            onToggleSave();
            onClose();
          }}
        />
        <ListRow
          title="Report post"
          leading="flag-outline"
          onPress={() => {
            showToast({ title: "Thanks for letting us know. We'll take a look." });
            onClose();
          }}
        />
      </ListGroup>
    </BottomSheet>
  );
}
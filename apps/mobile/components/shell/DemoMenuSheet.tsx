import { useRouter } from 'expo-router';
import { Badge, BottomSheet, ListGroup, ListRow } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';
import { useToast } from './Toast';

type Props = {
  visible: boolean;
  onClose: () => void;
};

/**
 * Phase 1.10 hidden demo controls (long-press LogoMark on Rooms / Coach).
 * Settings still keeps its own sample-data / safety rows.
 */
export function DemoMenuSheet({ visible, onClose }: Props) {
  const router = useRouter();
  const { show: showToast } = useToast();
  const {
    resetJourney,
    loadRiyaDemo,
    jumpToPostCallDemo,
    fireDemoWarning,
    setDemoSosForceAnswer,
  } = useApp();

  const run = (label: string, action: () => void | Promise<void>) => {
    void (async () => {
      await action();
      showToast({ title: label, tone: 'neutral' });
      onClose();
    })();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Demo menu">
      <ListGroup title="Scenario" titleAccessory={<Badge label="Demo" size="sm" />}>
        <ListRow
          title="Load Riya demo"
          subtitle="quiet-river · Core Sync done · light coach seed"
          leading="person-outline"
          onPress={() =>
            run('Riya demo loaded', () => {
              loadRiyaDemo();
              router.replace('/(tabs)/rooms');
            })
          }
        />
        <ListRow
          title="Reset scenario"
          subtitle="Clear journey, then reload Riya"
          leading="refresh-outline"
          onPress={() =>
            run('Scenario reset', async () => {
              await resetJourney();
              loadRiyaDemo();
              router.replace('/(tabs)/rooms');
            })
          }
        />
        <ListRow
          title="Full reset to splash"
          subtitle="Clears everything and opens onboarding"
          leading="exit-outline"
          destructive
          onPress={() =>
            run('Reset to splash', async () => {
              await resetJourney();
              router.replace('/onboarding/splash');
            })
          }
        />
        <ListRow
          title="Jump to post-call reflection"
          subtitle="Pending feedback with Sam in the circle"
          leading="chatbubbles-outline"
          onPress={() =>
            run('Post-call ready', () => {
              jumpToPostCallDemo();
              router.push('/karma/feedback');
            })
          }
        />
      </ListGroup>

      <ListGroup title="Safety" titleAccessory={<Badge label="Demo" size="sm" />}>
        <ListRow
          title="Fire warning 1"
          subtitle="Gentle reminder on you"
          leading="warning-outline"
          onPress={() => run('Warning 1 on you', () => fireDemoWarning(1, 'u1'))}
        />
        <ListRow
          title="Fire warning 2"
          subtitle="Mute warning on you"
          leading="warning-outline"
          onPress={() => run('Warning 2 on you', () => fireDemoWarning(2, 'u1'))}
        />
        <ListRow
          title="Fire warning 3"
          subtitle="Removal on you"
          leading="ban-outline"
          onPress={() => run('Warning 3 on you', () => fireDemoWarning(3, 'u1'))}
        />
        <ListRow
          title="Fire warning 1 on Sam"
          subtitle="Strike on peer u4"
          leading="flag-outline"
          onPress={() => run('Warning 1 on Sam', () => fireDemoWarning(1, 'u4'))}
        />
        <ListRow
          title="Fire SOS listener answer"
          subtitle="Open SOS → Talk to a listener, then this advances"
          leading="heart-circle-outline"
          onPress={() =>
            run('SOS force-answer armed', () => {
              setDemoSosForceAnswer(true);
            })
          }
        />
      </ListGroup>
    </BottomSheet>
  );
}

import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { Avatar, ListGroup, ListRow } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';
import { CURRENT_USER_ID } from '../../lib/seed';
import { ConsentGateCard } from '../../components/vision/VisionCards';

export default function ConnectionsScreen() {
  const router = useRouter();
  const { connections, getUser, blockedUserIds } = useApp();

  const rows = useMemo(() => {
    return connections
      .filter((c) => {
        const peerId = c.userIds.find((id) => id !== CURRENT_USER_ID) ?? c.userIds[1];
        return !blockedUserIds.includes(peerId);
      })
      .map((c) => {
        const peerId = c.userIds.find((id) => id !== CURRENT_USER_ID) ?? c.userIds[1];
        const peer = getUser(peerId);
        return { connection: c, peer };
      });
  }, [blockedUserIds, connections, getUser]);

  return (
    <Screen entrance title="Connections" header="large" back>
      <ConsentGateCard state={rows.length ? 'open' : 'locked-no-room'} index={0} />
      {rows.length === 0 ? (
        <EmptyState
          illustration="connections"
          title="No connections yet — that's okay"
          body="Nobody can message you directly, and that is by design. Meet in a small circle first; 1-on-1 begins only when both of you choose it."
          actionLabel="Find my circle"
          onAction={() => router.push('/(tabs)/rooms')}
        />
      ) : (
        <ListGroup footer="1-on-1 chat begins only when both of you choose it, after a shared circle. Either of you can close it anytime.">
          {rows.map(({ connection, peer }) => (
            <ListRow
              key={connection.id}
              title={peer.name}
              subtitle="Met in a circle, stayed in touch by choice"
              leading={
                <Avatar name={peer.name} size="md" decorative={false} accessibilityLabel={peer.name} />
              }
              onPress={() => router.push(`/chat/${connection.id}`)}
            />
          ))}
        </ListGroup>
      )}
    </Screen>
  );
}

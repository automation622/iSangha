import { useRouter } from 'expo-router';
import { Badge, ListGroup, ListRow, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CinematicHero } from '../../components/product/Cinematic';
import { cinematic } from '../../lib/cinematic';

export default function AdminHome() {
  const router = useRouter();
  return (
    <Screen entrance title="Admin" back>
      <CinematicHero image={cinematic.community} eyebrow="Safety first · zero bullying" title="Community admin" subtitle="Moderation, practitioner review and SOS oversight" height={224} />
      <ListGroup title="Queues">
        <ListRow title="Moderation queue" subtitle="Reports, warnings and removals" leading="shield-outline" badge={3} onPress={() => router.push('/admin/moderation')} />
        <ListRow title="Practitioner approvals" subtitle="Review applications before listing" leading="flower-outline" badge={2} onPress={() => router.push('/admin/practitioners')} />
        <ListRow title="Local SOS oversight" subtitle="Nearby helper alerts and responses" leading="heart-outline" onPress={() => router.push('/sos')} />
      </ListGroup>
      <ListGroup title="Principles">
        <ListRow title="Warnings before removal" value="3" trailing="none" />
        <ListRow title="1-on-1" subtitle="Only after a room, only when both open it" trailing="none" />
        <ListRow title="Access" subtitle="Free by default, nobody locked out" trailing={<Badge label="Not-for-profit" size="sm" />} />
      </ListGroup>
      <Text variant="footnote" tone="secondary">Demo admin surface. Phase B connects these queues to the server with role checks and an audit log.</Text>
    </Screen>
  );
}

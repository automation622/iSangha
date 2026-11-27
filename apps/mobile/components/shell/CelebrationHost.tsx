import { CelebrationOverlay } from '../motion/CelebrationOverlay';
import { useApp } from '../../lib/AppContext';

export function CelebrationHost() {
  const { celebration, dismissCelebration } = useApp();
  return (
    <CelebrationOverlay
      visible={celebration.visible}
      title={celebration.title}
      subtitle={celebration.subtitle}
      onDismiss={dismissCelebration}
    />
  );
}
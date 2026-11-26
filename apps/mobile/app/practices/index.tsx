import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { Screen } from '../../components/Screen';
import { ContentCard } from '../../components/ContentCard';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { ProgressRing } from '../../components/motion/ProgressRing';
import { AnimatedPressable } from '../../components/motion/AnimatedPressable';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function PracticesList() {
  const { practices, practiceProgress } = useApp();
  const router = useRouter();
  const { fontSize, colors } = useTheme();

  return (
    <Screen title="Practices" subtitle="Multi-day guided programs">
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, fontSize: fontSize.body }}>
        Build calm through daily structure.
      </Text>
      {practices.map((p, i) => (
        <StaggeredFadeIn key={p.id} index={i}>
          <AnimatedPressable onPress={() => router.push(`/practices/${p.slug}`)}>
            <ContentCard
              sharedTag={`practice-${p.slug}`}
              title={p.title}
              subtitle={p.subtitle}
              meta={`${p.days.length} days`}
              right={<ProgressRing progress={practiceProgress(p.id)} size={44} />}
            />
          </AnimatedPressable>
        </StaggeredFadeIn>
      ))}
    </Screen>
  );
}
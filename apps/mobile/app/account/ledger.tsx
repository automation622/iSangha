import { Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function KarmaLedgerScreen() {
  const { karmaLedger, karmaBalance } = useApp();
  const { colors, fontSize, spacing } = useTheme();

  return (
    <Screen title="Karma ledger" subtitle={`Balance: ${karmaBalance} (earn-only v1)`}>
      {karmaLedger.length === 0 ? (
        <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary }}>
          Complete feedback, practices, lessons, or rooms to earn karma.
        </Text>
      ) : (
        karmaLedger
          .slice()
          .reverse()
          .map((e) => (
            <View
              key={e.id}
              style={{
                padding: spacing.md,
                backgroundColor: colors.surface,
                borderRadius: 12,
                borderColor: colors.border,
                borderWidth: 1,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ fontFamily: 'Barlow_500Medium', color: colors.textPrimary }}>
                {e.reason.replace(/_/g, ' ')}
              </Text>
              <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.actionPrimary }}>+{e.delta}</Text>
            </View>
          ))
      )}
    </Screen>
  );
}
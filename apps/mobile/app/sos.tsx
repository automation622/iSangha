import { useState } from 'react';
import { Screen } from '../components/Screen';
import { SosSheet } from '../components/SosSheet';
import { LocalSosCard, WarningStepsCard } from '../components/vision/VisionCards';
import { LocalCirclesMap } from '../components/wow/WowCards';
import { useToast } from '../components/shell/Toast';
import { marketplaceApi } from '../lib/marketplaceApi';

export default function SosScreen() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Screen title="Local SOS" header="large" back>
        <LocalCirclesMap
          index={0}
          onSos={() => {
            void marketplaceApi.sosAlert({ scope: 'local_community' });
            toast.show({ title: 'Nearby community alerted', tone: 'success' });
            setSheetOpen(true);
          }}
        />
        <LocalSosCard
          index={0}
          onSos={() => {
            void marketplaceApi.sosAlert({ scope: 'local_community' });
            toast.show({ title: 'Nearby community alerted', tone: 'success' });
            setSheetOpen(true);
          }}
        />
        <WarningStepsCard index={2} />
      </Screen>
      <SosSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}

import { useState } from 'react';
import { Screen } from '../components/Screen';
import { SosSheet } from '../components/SosSheet';
import { WarningStepsCard } from '../components/vision/VisionCards';
import { LocalCirclesMap } from '../components/wow/WowCards';
import { useToast } from '../components/shell/Toast';
import { marketplaceApi } from '../lib/marketplaceApi';
import { feedback } from '../lib/feedback';

export default function SosScreen() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Screen entrance title="Local SOS" header="large" back showSos={false}>
        <LocalCirclesMap
          index={0}
          onSos={() => {
            feedback('sos');
            void marketplaceApi.sosAlert({ scope: 'local_community' });
            toast.show({ title: 'SOS preview opened — live nearby alerting is not connected yet' });
            setSheetOpen(true);
          }}
        />
        <WarningStepsCard index={2} />
      </Screen>
      <SosSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}

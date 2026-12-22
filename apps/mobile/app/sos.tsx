import { useState } from 'react';
import { Screen } from '../components/Screen';
import { SosMatchingCard } from '../components/SosMatchingCard';
import { SosSheet } from '../components/SosSheet';
import { WarningStepsCard } from '../components/vision/VisionCards';
import { LocalCirclesMap } from '../components/wow/WowCards';

export default function SosScreen() {
  const [sheetOpen, setSheetOpen] = useState(false);
  return (
    <>
      <Screen entrance title="Local SOS" header="large" back showSos={false}>
        <SosMatchingCard onOpenCrisisLines={() => setSheetOpen(true)} />
        <LocalCirclesMap index={1} onSos={() => setSheetOpen(true)} />
        <WarningStepsCard index={2} />
      </Screen>
      <SosSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}

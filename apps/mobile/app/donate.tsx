import { Screen } from '../components/Screen';
import { DonationPicker, FreeForeverCard } from '../components/vision/VisionCards';
import { useToast } from '../components/shell/Toast';
import { marketplaceApi } from '../lib/marketplaceApi';

export default function DonateScreen() {
  const toast = useToast();
  return (
    <Screen entrance title="Support iSangha" header="large" back>
      <FreeForeverCard index={0} />
      <DonationPicker
        index={1}
        title="Events, sessions and services"
        onChoose={(id) => {
          void marketplaceApi.donate({ amountCents: id === 'free' ? 0 : id === 'upkeep' ? 100 : undefined });
          toast.show({
            title: id === 'free' ? 'Welcome — joining free' : 'Pledge recorded — no payment taken yet',
            tone: 'success',
          });
        }}
      />
      <DonationPicker
        index={2}
        title="Host an event or offer a service"
        onChoose={(id) => {
          void marketplaceApi.donate({ amountCents: id === 'free' ? 0 : id === 'upkeep' ? 100 : undefined });
          toast.show({ title: id === 'free' ? 'Hosting interest recorded — free' : 'Pledge recorded — no payment taken yet', tone: 'success' });
        }}
      />
    </Screen>
  );
}

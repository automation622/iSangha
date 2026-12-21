import { useState } from 'react';
import { Linking } from 'react-native';
import { ListGroup, ListRow } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { FaqItem } from '../components/account/FaqItem';
import { SosSheet } from '../components/SosSheet';

const FAQ = [
  {
    q: 'What is Soul Sync?',
    a: "Five short questions about what you'd like support with and how you like to take part. We use your answers to suggest rooms that fit. You can change them anytime in Account.",
  },
  {
    q: 'Why do I reflect after a room?',
    a: "Feedback keeps rooms caring and safe. After each room you reflect on everyone, including yourself, across five gentle areas. You'll need to finish before joining your next room.",
  },
  {
    q: 'How do I host a room?',
    a: 'Verify your identity, then tap + on the Rooms tab. Choose a topic, a time and how many people can join.',
  },
  {
    q: 'Who can see my posts?',
    a: 'Posts and comments are visible to members of the iSangha community. Please be gentle with each other.',
  },
  {
    q: 'What happens when I tap SOS?',
    a: "You'll see a short breathing exercise and helplines for your country. In a live room, you can also quietly alert the host.",
  },
  {
    q: 'Is iSangha a replacement for therapy?',
    a: "No. iSangha offers peer support and meditation practice. If you're in crisis, tap SOS for helplines or call your local emergency number.",
  },
  {
    q: 'Where is my data stored?',
    a: 'In this version, your progress is saved on this device.',
  },
] as const;

export default function HelpScreen() {
  const [sosOpen, setSosOpen] = useState(false);

  return (
    <>
      <Screen entrance title="Help & support" header="large" back>
        <ListGroup title="Questions">
          {FAQ.map((item) => (
            <FaqItem key={item.q} question={item.q} answer={item.a} />
          ))}
        </ListGroup>
        <ListGroup title="Still need help?">
          <ListRow
            title="Email us"
            leading="mail-outline"
            value="support@isangha.app"
            onPress={() => Linking.openURL('mailto:support@isangha.app')}
          />
          <ListRow
            title="Crisis resources"
            leading="heart-circle-outline"
            leadingTone="sos"
            onPress={() => setSosOpen(true)}
          />
        </ListGroup>
      </Screen>
      <SosSheet visible={sosOpen} onClose={() => setSosOpen(false)} />
    </>
  );
}
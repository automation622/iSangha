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
    q: 'Why reflect after a circle?',
    a: "A short reflection helps circles stay caring and safe. After a room, you'll be invited to reflect — including on yourself — across five gentle areas, before your next circle. It takes a moment, it stays private, and it is never a score.",
  },
  {
    q: 'How do I host a room?',
    a: 'When you are ready, verify your identity (a preview in this build), then tap + on the Rooms tab. Choose a topic, a time, and how many people can sit with you.',
  },
  {
    q: 'Who can see my posts?',
    a: 'Posts and comments are visible to members of the iSangha community, under your alias. Share only what feels right, and be gentle with each other.',
  },
  {
    q: 'What happens when I tap SOS?',
    a: "You'll see crisis lines for your country and an optional breathing exercise. Nearby-community and listener matching are previews and are not live yet, so for real help please use those crisis lines or your local emergency number. In a live room, you can also quietly alert the host.",
  },
  {
    q: 'Is iSangha a replacement for therapy?',
    a: "No — and we will always say so plainly. iSangha offers peer support and meditation practice, held with care. If you're in crisis, tap SOS for helplines or call your local emergency number.",
  },
  {
    q: 'Where is my data stored?',
    a: 'In this version, your progress is saved on this device. Your data is never sold, and giving never changes what you can access — free is complete.',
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
        <ListGroup title="Still need a hand? We're here">
          <ListRow
            title="Write to us — a person will read it"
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
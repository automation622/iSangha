import { Banner } from './Banner';

export function BlockerCard({
  title,
  body,
  actionLabel,
  onAction,
}: {
  title: string;
  body: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <Banner tone="warning" title={title} message={body} actionLabel={actionLabel} onAction={onAction} />
  );
}
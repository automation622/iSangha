import { RatingScale } from './RatingScale';

export function RatingSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return <RatingScale label={label} value={value === 0 ? null : value} onChange={onChange} />;
}
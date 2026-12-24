import type { Metadata } from 'next'
import { ChristmasExperience } from '@/components/christmas/ChristmasExperience'

export const metadata: Metadata = {
  title: 'A Little Christmas Magic',
  description: 'Try a festive face filter and open a little Christmas surprise.',
}

export default function ChristmasPage() {
  return <ChristmasExperience />
}

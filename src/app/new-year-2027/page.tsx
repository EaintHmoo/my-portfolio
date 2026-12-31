import type { Metadata } from 'next'
import { NewYearExperience } from '@/components/new-year/NewYearExperience'

export const metadata: Metadata = {
  title: 'Welcome 2027',
  description: 'Celebrate, capture a moment, and send a wish for 2027.',
}

export default function NewYearPage() {
  return <NewYearExperience />
}

import { addDays, today } from '../lib/dates'
import { newId } from '../lib/trips'
import type { Trip } from '../types'

/** A trip starting 30 days from now, so the sample never looks out of date. */
export function createSampleTrip(): Trip {
  const startDate = addDays(today(), 30)
  const on = (day: number, time: string, title: string, place = '', note = '') => ({
    id: newId(), date: addDays(startDate, day), time, title, place, note,
  })
  return {
    id: newId(),
    destination: 'Lisbon',
    startDate,
    endDate: addDays(startDate, 3),
    activities: [
      on(0, '14:00', 'Check in and drop bags', 'Baixa'),
      on(0, '16:30', 'Walk up to the viewpoint', 'Miradouro da Graça', 'Aim to be there for sunset.'),
      on(0, '20:00', 'Dinner', 'Alfama', 'Pick somewhere with live fado.'),
      on(1, '09:30', 'Tour the monastery', 'Jerónimos Monastery, Belém', 'Check opening days before booking.'),
      on(1, '12:00', 'Custard tarts', 'Pastéis de Belém'),
      on(1, '15:00', 'Riverside walk', 'Belém Tower to MAAT'),
      on(2, '08:30', 'Train to Sintra', 'Rossio station'),
      on(2, '10:30', 'Visit the palace', 'Pena Palace, Sintra', 'Wear shoes that can handle hills.'),
    ],
  }
}

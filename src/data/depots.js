/* The four depots that supply the dealer network, client-supplied
   (Dugar Brothers & Sons Pvt Ltd, 2026-11-30): "We have dealer network
   coverage across Nepal through our four depots."

   Coordinates: Balaju is the head-office position already used on the
   Contact page (same Balaju Industrial Area site). The other three are
   town-level (Ghorahi, Jitpur Simara, Kanchanbari in Biratnagar) because the
   client gave addresses, not pins — replace lat/lng here with exact points
   when they arrive. Jitpur Simara is nudged off the Simara dealer pin so
   both stay clickable. */

export const DEPOT_COMPANY = 'Dugar Brothers & Sons Pvt Ltd'

export const DEPOTS = [
  {
    id: 'depot-balaju',
    town: 'Balaju',
    district: 'Kathmandu',
    province: 'Bagmati',
    lines: ['Balaju Industrial Area', 'Kathmandu'],
    phone: '9801989378',
    lat: 27.7300363,
    lng: 85.3020595,
  },
  {
    id: 'depot-biratnagar',
    town: 'Biratnagar',
    district: 'Morang',
    province: 'Koshi',
    lines: ['Kanchanbari, Pipalchok', 'Morang-03, Biratnagar'],
    phone: '9802594771',
    lat: 26.4795,
    lng: 87.283,
  },
  {
    id: 'depot-simara',
    town: 'Jitpur Simara',
    district: 'Bara',
    province: 'Madhesh',
    lines: ['Near the Gadhimai Temple', 'Opposite the Army Camp, Jitpur Simara, Bara'],
    phone: '9802780690',
    lat: 27.158,
    lng: 84.99,
  },
  {
    id: 'depot-ghorahi',
    town: 'Ghorahi',
    district: 'Dang',
    province: 'Lumbini',
    lines: ['Ghorahi-14, Jhigura', 'Dang'],
    phone: '9801304374',
    lat: 28.04,
    lng: 82.49,
  },
]

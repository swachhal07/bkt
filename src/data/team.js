import motiLalDugarImg from '../assets/af0b8ecf-4ddc-41f9-9dd1-ba5c0df1b212.webp'
import vivekDugarImg from '../assets/ae68fbad-4028-45aa-81d5-44d526f4f5af.webp'
import shubhamDugarImg from '../assets/af5ea000-e8c5-4f03-ac64-9fd3a8bb8009.webp'
import namanDugarImg from '../assets/eb7eb529-8d15-4359-8ac0-df51b7393d00.webp'
/* Management portraits: cropped to the card's 4:5 from the supplied photos
   (frames, scan borders and a scanner watermark trimmed off). */
import nabinImg from '../assets/team/nabin-parajuli.webp'
import bibekImg from '../assets/team/bibek-gupta.webp'
import keshabrajImg from '../assets/team/keshabraj-pudasaini.webp'
import sunnyImg from '../assets/team/sunny-passawn.webp'
import munnaImg from '../assets/team/munna-miya-dhuniya.webp'

/* Leadership people bundled with the site. The live list comes from the
   API (managed in /admin); this is what the seed script loads into the
   database and what the page shows if the API can't be reached. */

export const board = [
  {
    name: 'Moti Lal Dugar',
    role: 'Chairman',
    photo: motiLalDugarImg,
    bio: 'Leads the board and sets the long-term vision of the MV Dugar Group, stewarding a multi-generational legacy across Nepal.',
  },
  {
    name: 'Vivek Dugar',
    role: 'Vice Chairman',
    photo: vivekDugarImg,
    bio: 'Drives the group’s strategic direction, automotive partnerships, and national distribution across Nepal.',
  },
  {
    name: 'Shubham Dugar',
    role: 'Director',
    photo: shubhamDugarImg,
    bio: 'Oversees portfolio expansion, strategic operations, and brand partnerships connecting global leaders with local markets.',
  },
  {
    name: 'Naman Dugar',
    role: 'Director',
    photo: namanDugarImg,
    bio: 'Guides commercial growth, operational excellence, and distribution networks across the group’s ventures.',
  },
]

/* The first entry is shown as the head of the team. */
export const management = [
  { name: 'Nabin Parajuli', role: 'Business Head', photo: nabinImg },
  { name: 'Bibek Gupta', role: 'Sales Head — OTR Division', photo: bibekImg },
  { name: 'Keshabraj Pudasaini', role: 'Sales Head — Agri Division', photo: keshabrajImg },
  { name: 'Sunny Passawn', role: 'Finance Head', photo: sunnyImg },
  { name: 'Munna Miya Dhuniya', role: 'Service Manager', photo: munnaImg },
]

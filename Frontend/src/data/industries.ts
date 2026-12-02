import bpoImg from '../assets/industries/bpo.jpg'
import chemicalImg from '../assets/industries/chemical.jpg'
import corporateImg from '../assets/industries/corporate.jpg'
import manufacturingImg from '../assets/industries/manufacturing.jpg'
import pharmaImg from '../assets/industries/pharma.jpg'
import type { Industry } from '../types/industry'

export const INDUSTRIES_DATA: Industry[] = [
  {
    id: 'pharmaceutical',
    name: 'Pharmaceutical Industry',
    queryValue: 'Pharmaceutical',
    description:
      'Recruitment support for pharmaceutical manufacturing and related operations.',
    exampleRoles: [
      'Production Operator',
      'Packing Operator',
      'Apprentice Trainee',
      'Quality-related positions',
    ],
    image: pharmaImg,
    imageAlt: 'Pharmaceutical production facility',
  },
  {
    id: 'chemical',
    name: 'Chemical Industry',
    queryValue: 'Chemical',
    description:
      'Supporting workforce requirements across chemical manufacturing and industrial operations.',
    exampleRoles: [
      'Chemical Plant Operator',
      'Production Assistant',
      'Plant Technician',
      'Apprentice',
    ],
    image: chemicalImg,
    imageAlt: 'Chemical industrial facility',
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing Industry',
    queryValue: 'Manufacturing',
    description:
      'Connecting candidates with production, factory and manufacturing opportunities.',
    exampleRoles: [
      'Machine Operator',
      'Production Associate',
      'Assembly Worker',
      'Maintenance Assistant',
    ],
    image: manufacturingImg,
    imageAlt: 'Modern manufacturing facility',
  },
  {
    id: 'bpo',
    name: 'BPO Industry',
    queryValue: 'BPO',
    description:
      'Recruitment support for business process outsourcing and customer service roles.',
    exampleRoles: [
      'Customer Support Executive',
      'Process Associate',
      'Voice Process Executive',
      'Non-Voice Process Executive',
    ],
    image: bpoImg,
    imageAlt: 'Modern BPO office',
  },
  {
    id: 'hr-and-corporate',
    name: 'HR & Corporate',
    queryValue: 'HR and Non-IT',
    description:
      'Supporting corporate hiring and non-IT recruitment requirements.',
    exampleRoles: [
      'HR Recruiter',
      'HR Assistant',
      'Office Administrator',
      'Payroll Executive',
    ],
    image: corporateImg,
    imageAlt: 'Professional corporate office',
  },
]

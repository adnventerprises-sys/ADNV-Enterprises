import {
  Building2,
  Factory,
  GraduationCap,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react'
import apprenticeImg from '../assets/services/apprentice-recruitment.jpg'
import payrollImg from '../assets/services/payroll-staffing.jpg'
import permanentImg from '../assets/services/permanent-recruitment.jpg'
import contractImg from '../assets/services-team.jpg'
import manpowerImg from '../assets/services/manpower-outsourcing.jpg'
import industrySpecificImg from '../assets/services/industry-specific-recruitment.jpg'
import type { Service } from '../types/service'

export const SERVICES_DATA: Service[] = [
  {
    id: 'permanent-recruitment',
    title: 'Permanent Recruitment',
    description:
      'Helping organizations identify and connect with candidates for long-term employment opportunities.',
    icon: Users,
    to: '/services-industries#permanent-recruitment',
    useAccent: false,
    image: permanentImg,
    imageAlt: 'Hiring managers interviewing a candidate in a modern corporate office',
  },
  {
    id: 'contract-staffing',
    title: 'Contract Staffing',
    description:
      'Supporting businesses with temporary and contract workforce requirements.',
    icon: UserCheck,
    to: '/services-industries#contract-staffing',
    useAccent: true,
    image: contractImg,
    imageAlt: 'Collaborative contract staffing team in a modern workspace',
  },
  {
    id: 'payroll-staffing',
    title: 'Payroll Staffing',
    description:
      'Providing payroll-related staffing coordination and workforce administration support.',
    icon: Wallet,
    to: '/services-industries#payroll-staffing',
    useAccent: false,
    image: payrollImg,
    imageAlt: 'HR and payroll specialist reviewing workforce analytics',
  },
  {
    id: 'manpower-outsourcing',
    title: 'Manpower Outsourcing',
    description:
      'Supporting organizations with workforce sourcing and manpower requirements.',
    icon: Building2,
    to: '/services-industries#manpower-outsourcing',
    useAccent: false,
    image: manpowerImg,
    imageAlt: 'Skilled industrial workforce in a modern manufacturing facility',
  },
  {
    id: 'apprentice-recruitment',
    title: 'Apprentice Recruitment',
    description:
      'Connecting eligible candidates with apprenticeship opportunities, including applicable NAPS-linked openings.',
    icon: GraduationCap,
    to: '/services-industries#apprentice-recruitment',
    useAccent: true,
    image: apprenticeImg,
    imageAlt: 'Senior technician mentoring an apprentice at a precision engineering station',
  },
  {
    id: 'industry-specific-recruitment',
    title: 'Industry-Specific Recruitment',
    description:
      'Supporting recruitment requirements across pharmaceutical, chemical, manufacturing and corporate sectors.',
    icon: Factory,
    to: '/services-industries#industry-specific-recruitment',
    useAccent: false,
    image: industrySpecificImg,
    imageAlt: 'Corporate recruitment consultants reviewing sector-specific talent',
  },
]

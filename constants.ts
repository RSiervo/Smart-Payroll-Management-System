
import { Employee, Role, AttendanceLog, PayrollRecord, AnomalyReport, ApplicationRequest, RequestType, RequestStatus, LeaveType, Announcement } from './types';

// Helper to ensure we always have a celebrant for the demo
const today = new Date();
const currentMonth = String(today.getMonth() + 1).padStart(2, '0');
const currentDay = String(today.getDate()).padStart(2, '0');
const todayDateStr = `-${currentMonth}-${currentDay}`;

export const DEPARTMENTS = ['Human Resources', 'Engineering', 'Marketing', 'Sales', 'Finance', 'Operations'];

export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'EMP001',
    username: 'admin',
    firstName: 'Sarah',
    lastName: 'Connor',
    email: 'sarah@afpmbai.com',
    password: 'admin123',
    role: Role.ADMIN,
    department: 'Human Resources',
    position: 'HR Manager',
    baseSalary: 85000,
    status: 'Active',
    joinDate: '2022-01-15',
    birthDate: '1985-05-20',
    bankAccount: '**** 1234',
    avatarUrl: 'https://picsum.photos/200/200?random=1',
    location: {
      lat: 14.5352,
      lng: 121.0450, // Taguig area
      lastUpdated: '10 mins ago',
      address: 'Bonifacio Global City, Taguig'
    }
  },
  {
    id: 'EMP004',
    username: 'michael',
    firstName: 'Michael',
    lastName: 'Scott',
    email: 'michael@afpmbai.com',
    password: 'manager',
    role: Role.MANAGER,
    department: 'Sales',
    position: 'Regional Manager',
    baseSalary: 72000,
    status: 'Active',
    joinDate: '2021-11-20',
    birthDate: '1975-03-15',
    bankAccount: '**** 3456',
    avatarUrl: 'https://picsum.photos/200/200?random=4',
    approverId: 'EMP001', // Reports to Sarah (Admin)
    location: {
      lat: 14.6760,
      lng: 121.0437, // Quezon City area
      lastUpdated: 'Just now',
      address: 'Diliman, Quezon City'
    }
  },
  {
    id: 'EMP002',
    username: 'john',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@afpmbai.com',
    password: 'user',
    role: Role.EMPLOYEE,
    department: 'Engineering',
    position: 'Software Engineer',
    baseSalary: 95000,
    status: 'Active',
    joinDate: '2023-03-10',
    birthDate: `1990${todayDateStr}`, // Birthday Today for Demo
    bankAccount: '**** 5678',
    avatarUrl: 'https://picsum.photos/200/200?random=2',
    approverId: 'EMP004', // Reports to Michael
    location: {
      lat: 14.5547,
      lng: 121.0244, // Makati area
      lastUpdated: '2 mins ago',
      address: 'Ayala Avenue, Makati City'
    }
  },
  {
    id: 'EMP003',
    username: 'emily',
    firstName: 'Emily',
    lastName: 'Blunt',
    email: 'emily@afpmbai.com',
    password: 'user',
    role: Role.EMPLOYEE,
    department: 'Marketing',
    position: 'Marketing Specialist',
    baseSalary: 65000,
    status: 'On Leave',
    joinDate: `2021${todayDateStr}`, // Anniversary Today for Demo
    birthDate: '1995-08-15',
    bankAccount: '**** 9012',
    avatarUrl: 'https://picsum.photos/200/200?random=3',
    approverId: 'EMP004', // Reports to Michael
    location: {
      lat: 14.6091,
      lng: 121.0223, // San Juan area
      lastUpdated: '1 hour ago',
      address: 'Greenhills, San Juan'
    }
  }
];

export const MOCK_ATTENDANCE: AttendanceLog[] = [
  { id: 'LOG001', employeeId: 'EMP002', date: '2023-10-25', timeIn: '08:55', timeOut: '18:05', status: 'Present', verified: true, approvedBy: 'Michael Scott' },
  { id: 'LOG002', employeeId: 'EMP002', date: '2023-10-26', timeIn: '09:15', timeOut: '18:00', status: 'Late', verified: true, approvedBy: 'Michael Scott' },
  { id: 'LOG003', employeeId: 'EMP003', date: '2023-10-25', timeIn: '09:00', timeOut: '17:00', status: 'Present', verified: true, approvedBy: 'Michael Scott' },
  { id: 'LOG004', employeeId: 'EMP004', date: '2023-10-25', timeIn: '08:30', timeOut: null, status: 'Absent', verified: false }, 
];

export const MOCK_PAYROLL_HISTORY: PayrollRecord[] = [
  {
    id: 'PAY001',
    employeeId: 'EMP002',
    payPeriodStart: '2023-10-01',
    payPeriodEnd: '2023-10-15',
    basePay: 47500,
    overtimePay: 2000,
    bonuses: 0,
    deductions: 5000,
    netPay: 44500,
    status: 'Paid',
    generatedDate: '2023-10-16'
  }
];

export const MOCK_ANOMALIES: AnomalyReport[] = [
  {
    id: 'ANOM001',
    employeeId: 'EMP004',
    date: '2023-10-25',
    issue: 'Missing Clock Out',
    severity: 'High',
    suggestedAction: 'Request manual log correction from employee.'
  },
  {
    id: 'ANOM002',
    employeeId: 'EMP002',
    date: '2023-10-26',
    issue: 'Frequent Lateness (3rd time this week)',
    severity: 'Medium',
    suggestedAction: 'Schedule a check-in meeting.'
  }
];

export const MOCK_REQUESTS: ApplicationRequest[] = [
  {
    id: 'REQ001',
    employeeId: 'EMP002',
    employeeName: 'John Doe',
    type: RequestType.LEAVE,
    dateFiled: '2023-10-26',
    details: {
      leaveType: LeaveType.VACATION,
      startDate: '2023-11-01',
      endDate: '2023-11-03',
      reason: 'Family Vacation'
    },
    status: RequestStatus.PENDING
  },
  {
    id: 'REQ002',
    employeeId: 'EMP003',
    employeeName: 'Emily Blunt',
    type: RequestType.CERTIFICATE_OF_EMPLOYMENT,
    dateFiled: '2023-10-27',
    details: {
      reason: 'Visa Application',
      purpose: 'Travel to Japan'
    },
    status: RequestStatus.APPROVED
  }
];

export const MOCK_LEAVE_CREDITS = [
  { type: LeaveType.VACATION, total: 15, used: 5, pending: 3 },
  { type: LeaveType.SICK, total: 15, used: 2, pending: 0 },
  { type: LeaveType.EMERGENCY, total: 5, used: 0, pending: 0 },
  { type: LeaveType.MATERNITY, total: 105, used: 0, pending: 0 },
  { type: LeaveType.PATERNITY, total: 7, used: 0, pending: 0 },
  { type: LeaveType.BEREAVEMENT, total: 3, used: 0, pending: 0 },
  { type: LeaveType.SOLO_PARENT, total: 7, used: 0, pending: 0 },
  { type: LeaveType.MAGNA_CARTA, total: 60, used: 0, pending: 0 },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ANN001',
    title: 'HMO Enrollment Deadline',
    content: 'Please submit your HMO dependent enrollment forms by Friday, October 27. Late submissions will not be processed until the next cycle.',
    date: '2023-10-24',
    type: 'HR',
    postedBy: 'Sarah Connor'
  },
  {
    id: 'ANN002',
    title: 'System Maintenance',
    content: 'The Payroll Portal will undergo scheduled maintenance this Saturday from 10:00 PM to 12:00 AM.',
    date: '2023-10-25',
    type: 'General',
    postedBy: 'IT Department'
  }
];

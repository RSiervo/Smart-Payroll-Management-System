
export enum Role {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER'
}

export interface Employee {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password?: string; 
  role: Role;
  department: string;
  position: string;
  baseSalary: number;
  status: 'Active' | 'On Leave' | 'Terminated';
  joinDate: string;
  birthDate: string;
  bankAccount: string;
  avatarUrl: string;
  approverId?: string; // ID of the supervisor/approver
  location?: {
    lat: number;
    lng: number;
    lastUpdated: string;
    address: string;
  };
}

export interface AttendanceLog {
  id: string;
  employeeId: string;
  date: string;
  timeIn: string;
  timeOut: string | null;
  status: 'Present' | 'Late' | 'Absent' | 'Overtime' | 'Early Out';
  verified: boolean;
  approvedBy?: string; // Name of the approver
}

export interface AttendanceConfig {
  workDayStart: string; // e.g., "08:00"
  workDayEnd: string;   // e.g., "17:00"
  lateThreshold: string; // e.g., "08:05"
  earlyOutThreshold: string; // e.g., "16:50"
}

export interface PayrollConfig {
  frequency: 'Weekly' | 'Semi-Monthly' | 'Monthly';
  cutoffDay1: number; // e.g., 15
  cutoffDay2?: number; // e.g., 30
  nextPayoutDate: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  payPeriodStart: string;
  payPeriodEnd: string;
  basePay: number;
  overtimePay: number;
  bonuses: number;
  deductions: number; 
  netPay: number;
  status: 'Draft' | 'Review' | 'Paid';
  generatedDate: string;
}

export interface ChartData {
  name: string;
  value: number;
  amt?: number;
}

export interface AnomalyReport {
  id: string;
  employeeId: string;
  date: string;
  issue: string;
  severity: 'Low' | 'Medium' | 'High';
  suggestedAction: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  timestamp: Date;
}

// --- New Application Types ---

export enum RequestType {
  LEAVE = 'Leave',
  OVERTIME = 'Overtime',
  OFFICIAL_BUSINESS = 'Official Business',
  COMPENSATORY_TIME_OFF = 'Compensatory Time Off',
  PERFORMANCE_APPRAISAL = 'Performance Appraisal',
  CERTIFICATE_OF_EMPLOYMENT = 'Certificate of Employment',
  WORK_FROM_HOME = 'Work From Home',
  CALAMITY_LEAVE = 'Calamity Safety Leave'
}

export enum OvertimeType {
  REGULAR_AM = 'Regular OT AM (Before Shift)',
  REGULAR_PM = 'Regular OT PM (After Shift)',
  REST_DAY = 'Rest Day',
  SUNDAY = 'Sunday',
  HOLIDAY = 'Holiday',
  SEVENTH_DAY = '7th Day',
  NIGHT_DIFF = 'Night Differential'
}

export enum LeaveType {
  VACATION = 'Vacation Leave',
  SICK = 'Sick Leave',
  EMERGENCY = 'Emergency Leave',
  MATERNITY = 'Maternity Leave',
  PATERNITY = 'Paternity Leave',
  BEREAVEMENT = 'Bereavement Leave',
  SOLO_PARENT = 'Solo Parent Leave',
  MAGNA_CARTA = 'Magna Carta for Women'
}

export enum RequestStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected'
}

export interface ApplicationRequest {
  id: string;
  employeeId: string;
  employeeName: string; // Denormalized for easier display
  type: RequestType;
  dateFiled: string;
  details: {
    startDate?: string;
    endDate?: string;
    reason: string;
    leaveType?: LeaveType; // Specific Leave Type
    destination?: string; // For OB
    hours?: number; // Calculated Total Hours
    startTime?: string; // OT From
    endTime?: string; // OT To
    overtimeType?: OvertimeType; // Specific OT Type
    purpose?: string; // For COE
  };
  status: RequestStatus;
  adminComment?: string;
  approvedBy?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  type: 'General' | 'Urgent' | 'Event' | 'HR';
  postedBy: string;
}

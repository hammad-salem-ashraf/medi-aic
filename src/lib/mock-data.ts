export type Patient = {
  id: string;
  mrn: string;
  name: string;
  gender: "M" | "F";
  age: number;
  phone: string;
  bloodType: string;
  allergies: string[];
  insurer?: string;
  lastVisit: string;
  status: "active" | "admitted" | "discharged";
  conditions: string[];
};

export type Appointment = {
  id: string;
  patientId: string;
  patientName: string;
  doctor: string;
  department: string;
  time: string; // ISO
  duration: number;
  status: "scheduled" | "checked-in" | "in-consult" | "completed" | "cancelled";
  reason: string;
};

export type Prescription = {
  id: string;
  patientId: string;
  patientName: string;
  drug: string;
  dose: string;
  frequency: string;
  status: "pending" | "dispensed" | "ready";
  prescribedBy: string;
  date: string;
};

export type LabOrder = {
  id: string;
  patientId: string;
  patientName: string;
  test: string;
  priority: "routine" | "urgent" | "stat";
  status: "ordered" | "collected" | "processing" | "resulted";
  orderedBy: string;
  date: string;
};

export type StaffMember = {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  status: "on-duty" | "off-duty" | "leave";
  shift: string;
};

const today = new Date();
const iso = (h: number, m = 0, dayOffset = 0) => {
  const d = new Date(today);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

export const patients: Patient[] = [
  { id: "p1", mrn: "MRN-10428", name: "Amara Okafor", gender: "F", age: 34, phone: "+1 555 0142", bloodType: "O+", allergies: ["Penicillin"], insurer: "BlueCross", lastVisit: iso(9, 30, -2), status: "active", conditions: ["Hypertension"] },
  { id: "p2", mrn: "MRN-10429", name: "Jonas Meier", gender: "M", age: 58, phone: "+1 555 0187", bloodType: "A-", allergies: [], insurer: "Aetna", lastVisit: iso(10, 0, -1), status: "admitted", conditions: ["Type 2 Diabetes", "CKD Stage 3"] },
  { id: "p3", mrn: "MRN-10430", name: "Priya Raman", gender: "F", age: 27, phone: "+1 555 0110", bloodType: "B+", allergies: ["Latex"], insurer: "Cigna", lastVisit: iso(14, 15, -5), status: "active", conditions: ["Asthma"] },
  { id: "p4", mrn: "MRN-10431", name: "Michael Chen", gender: "M", age: 42, phone: "+1 555 0198", bloodType: "AB+", allergies: [], lastVisit: iso(11, 0, -8), status: "discharged", conditions: [] },
  { id: "p5", mrn: "MRN-10432", name: "Sofia Alvarez", gender: "F", age: 66, phone: "+1 555 0165", bloodType: "O-", allergies: ["Sulfa"], insurer: "Medicare", lastVisit: iso(8, 45, -1), status: "active", conditions: ["Atrial Fibrillation", "Osteoarthritis"] },
  { id: "p6", mrn: "MRN-10433", name: "David Kim", gender: "M", age: 19, phone: "+1 555 0173", bloodType: "A+", allergies: [], insurer: "Student Health", lastVisit: iso(16, 30, 0), status: "active", conditions: [] },
  { id: "p7", mrn: "MRN-10434", name: "Fatima Al-Hassan", gender: "F", age: 45, phone: "+1 555 0121", bloodType: "B-", allergies: ["Aspirin"], insurer: "United", lastVisit: iso(12, 0, -3), status: "active", conditions: ["Migraine"] },
];

export const appointments: Appointment[] = [
  { id: "a1", patientId: "p1", patientName: "Amara Okafor", doctor: "Dr. Idris", department: "Cardiology", time: iso(9, 0), duration: 30, status: "checked-in", reason: "BP follow-up" },
  { id: "a2", patientId: "p3", patientName: "Priya Raman", doctor: "Dr. Idris", department: "Pulmonology", time: iso(9, 30), duration: 20, status: "in-consult", reason: "Asthma review" },
  { id: "a3", patientId: "p6", patientName: "David Kim", doctor: "Dr. Idris", department: "General", time: iso(10, 0), duration: 15, status: "scheduled", reason: "Sports physical" },
  { id: "a4", patientId: "p5", patientName: "Sofia Alvarez", doctor: "Dr. Idris", department: "Cardiology", time: iso(10, 30), duration: 30, status: "scheduled", reason: "AF check" },
  { id: "a5", patientId: "p7", patientName: "Fatima Al-Hassan", doctor: "Dr. Idris", department: "Neurology", time: iso(11, 15), duration: 25, status: "scheduled", reason: "Migraine consult" },
  { id: "a6", patientId: "p2", patientName: "Jonas Meier", doctor: "Dr. Idris", department: "Endocrinology", time: iso(13, 0), duration: 30, status: "scheduled", reason: "Diabetes management" },
  { id: "a7", patientId: "p4", patientName: "Michael Chen", doctor: "Dr. Idris", department: "General", time: iso(14, 0), duration: 20, status: "scheduled", reason: "Post-op check" },
];

export const prescriptions: Prescription[] = [
  { id: "rx1", patientId: "p1", patientName: "Amara Okafor", drug: "Lisinopril", dose: "10 mg", frequency: "OD", status: "ready", prescribedBy: "Dr. Idris", date: iso(9, 15) },
  { id: "rx2", patientId: "p2", patientName: "Jonas Meier", drug: "Metformin", dose: "500 mg", frequency: "BID", status: "pending", prescribedBy: "Dr. Idris", date: iso(9, 20) },
  { id: "rx3", patientId: "p3", patientName: "Priya Raman", drug: "Salbutamol inhaler", dose: "100 mcg", frequency: "PRN", status: "dispensed", prescribedBy: "Dr. Idris", date: iso(9, 45) },
  { id: "rx4", patientId: "p5", patientName: "Sofia Alvarez", drug: "Apixaban", dose: "5 mg", frequency: "BID", status: "pending", prescribedBy: "Dr. Idris", date: iso(10, 0) },
  { id: "rx5", patientId: "p7", patientName: "Fatima Al-Hassan", drug: "Sumatriptan", dose: "50 mg", frequency: "PRN", status: "ready", prescribedBy: "Dr. Idris", date: iso(11, 30) },
];

export const labOrders: LabOrder[] = [
  { id: "l1", patientId: "p2", patientName: "Jonas Meier", test: "HbA1c", priority: "routine", status: "processing", orderedBy: "Dr. Idris", date: iso(8, 0) },
  { id: "l2", patientId: "p1", patientName: "Amara Okafor", test: "Lipid Panel", priority: "routine", status: "collected", orderedBy: "Dr. Idris", date: iso(9, 10) },
  { id: "l3", patientId: "p5", patientName: "Sofia Alvarez", test: "INR", priority: "urgent", status: "resulted", orderedBy: "Dr. Idris", date: iso(8, 30) },
  { id: "l4", patientId: "p7", patientName: "Fatima Al-Hassan", test: "MRI Brain (report)", priority: "urgent", status: "ordered", orderedBy: "Dr. Idris", date: iso(11, 45) },
  { id: "l5", patientId: "p3", patientName: "Priya Raman", test: "Spirometry", priority: "routine", status: "resulted", orderedBy: "Dr. Idris", date: iso(9, 55) },
  { id: "l6", patientId: "p6", patientName: "David Kim", test: "CBC", priority: "stat", status: "processing", orderedBy: "Dr. Idris", date: iso(16, 15) },
];

export const staff: StaffMember[] = [
  { id: "s1", name: "Dr. Aisha Idris", role: "Attending Physician", department: "Internal Medicine", email: "a.idris@meditrust.io", status: "on-duty", shift: "Day" },
  { id: "s2", name: "Dr. Ravi Menon", role: "Cardiologist", department: "Cardiology", email: "r.menon@meditrust.io", status: "on-duty", shift: "Day" },
  { id: "s3", name: "Nurse Lin Zhou", role: "Charge Nurse", department: "ICU", email: "l.zhou@meditrust.io", status: "on-duty", shift: "Day" },
  { id: "s4", name: "Nurse Kwame Adjei", role: "RN", department: "Emergency", email: "k.adjei@meditrust.io", status: "off-duty", shift: "Night" },
  { id: "s5", name: "Ana Silva", role: "Pharmacist", department: "Pharmacy", email: "a.silva@meditrust.io", status: "on-duty", shift: "Day" },
  { id: "s6", name: "Tom Becker", role: "Lab Tech", department: "Laboratory", email: "t.becker@meditrust.io", status: "on-duty", shift: "Day" },
  { id: "s7", name: "Rosa Perez", role: "Receptionist", department: "Front Desk", email: "r.perez@meditrust.io", status: "on-duty", shift: "Day" },
  { id: "s8", name: "Dr. Yuki Tanaka", role: "Radiologist", department: "Radiology", email: "y.tanaka@meditrust.io", status: "leave", shift: "Day" },
];

export const departments = [
  { name: "Emergency", occupancy: 78, beds: 24 },
  { name: "ICU", occupancy: 92, beds: 16 },
  { name: "Cardiology", occupancy: 65, beds: 20 },
  { name: "Pediatrics", occupancy: 54, beds: 18 },
  { name: "Maternity", occupancy: 71, beds: 22 },
  { name: "Surgery", occupancy: 60, beds: 12 },
];

export const pharmacyStock = [
  { drug: "Lisinopril 10mg", stock: 240, reorder: 100, expires: "2027-03", status: "ok" as const },
  { drug: "Metformin 500mg", stock: 84, reorder: 150, expires: "2026-11", status: "low" as const },
  { drug: "Amoxicillin 500mg", stock: 512, reorder: 200, expires: "2026-08", status: "ok" as const },
  { drug: "Apixaban 5mg", stock: 62, reorder: 80, expires: "2027-01", status: "low" as const },
  { drug: "Salbutamol inhaler", stock: 38, reorder: 40, expires: "2026-05", status: "expiring" as const },
  { drug: "Insulin Glargine", stock: 22, reorder: 30, expires: "2026-04", status: "expiring" as const },
];

export function kpisFor(role: string) {
  const base = {
    admin: [
      { label: "Active Patients", value: "1,284", delta: "+3.2%", tone: "primary" as const },
      { label: "Bed Occupancy", value: "72%", delta: "+1.4%", tone: "warning" as const },
      { label: "Revenue (MTD)", value: "$1.94M", delta: "+8.1%", tone: "success" as const },
      { label: "Avg LOS", value: "3.8 d", delta: "-0.2 d", tone: "primary" as const },
    ],
    doctor: [
      { label: "Today's Patients", value: "12", delta: "3 waiting", tone: "primary" as const },
      { label: "Pending Notes", value: "4", delta: "SOAP", tone: "warning" as const },
      { label: "Lab Results", value: "6", delta: "2 critical", tone: "destructive" as const },
      { label: "Avg Consult", value: "18m", delta: "-2m", tone: "success" as const },
    ],
    receptionist: [
      { label: "Check-ins Today", value: "38", delta: "of 54", tone: "primary" as const },
      { label: "Queue Wait", value: "9m", delta: "-3m", tone: "success" as const },
      { label: "No-shows", value: "3", delta: "5.5%", tone: "warning" as const },
      { label: "Walk-ins", value: "7", delta: "today", tone: "primary" as const },
    ],
    pharmacist: [
      { label: "Rx Queue", value: "14", delta: "5 urgent", tone: "warning" as const },
      { label: "Dispensed Today", value: "82", delta: "+11", tone: "success" as const },
      { label: "Low Stock", value: "6", delta: "items", tone: "destructive" as const },
      { label: "Expiring <30d", value: "3", delta: "batches", tone: "warning" as const },
    ],
    laboratory: [
      { label: "Pending Samples", value: "23", delta: "3 STAT", tone: "warning" as const },
      { label: "Resulted Today", value: "97", delta: "TAT 42m", tone: "success" as const },
      { label: "Rejected", value: "2", delta: "hemolyzed", tone: "destructive" as const },
      { label: "Instruments Up", value: "8/9", delta: "Cobas #4 down", tone: "warning" as const },
    ],
    patient: [
      { label: "Next Appointment", value: "Tue 10:30", delta: "Dr. Idris", tone: "primary" as const },
      { label: "Active Rx", value: "2", delta: "1 refill due", tone: "warning" as const },
      { label: "Recent Results", value: "3", delta: "all normal", tone: "success" as const },
      { label: "Outstanding", value: "$85", delta: "co-pay", tone: "primary" as const },
    ],
  };
  return base[role as keyof typeof base] ?? base.admin;
}

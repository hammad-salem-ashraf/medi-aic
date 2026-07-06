export type Role =
  | "admin"
  | "doctor"
  | "receptionist"
  | "patient"
  | "pharmacist"
  | "laboratory"
  | "radiologist"
  | "bloodbank"
  | "inventory";

export const ROLES: { id: Role; label: string; description: string }[] = [
  { id: "admin", label: "Hospital Admin", description: "Operations, staff, departments" },
  { id: "doctor", label: "Doctor", description: "Patients, EMR, prescriptions" },
  { id: "receptionist", label: "Receptionist", description: "Registration & appointments" },
  { id: "pharmacist", label: "Pharmacist", description: "Inventory & dispensing" },
  { id: "laboratory", label: "Laboratory", description: "Orders & results" },
  { id: "radiologist", label: "Radiologist", description: "Imaging orders & reports" },
  { id: "bloodbank", label: "Blood Bank", description: "Blood units & requests" },
  { id: "inventory", label: "Inventory Manager", description: "Hospital supplies & assets" },
  { id: "patient", label: "Patient", description: "My records & bookings" },
];

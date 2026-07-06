import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

// -------- PATIENTS --------
export const listPatients = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("patients").select("*").order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getPatient = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: p, error } = await context.supabase.from("patients").select("*").eq("id", data.id).maybeSingle();
    if (error) throw new Error(error.message);
    return p;
  });

export const createPatient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    name: z.string().min(1),
    dob: z.string().optional(),
    gender: z.enum(["M","F","O"]).optional(),
    blood_type: z.string().optional(),
    phone: z.string().optional(),
    insurer: z.string().optional(),
    allergies: z.array(z.string()).optional(),
    conditions: z.array(z.string()).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const mrn = "MRN-" + Math.floor(10000 + Math.random() * 89999);
    const { data: row, error } = await context.supabase.from("patients")
      .insert({ ...data, mrn, created_by: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

// -------- APPOINTMENTS --------
export const listAppointments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("appointments").select("*, patient:patients(id, name, mrn)")
      .order("scheduled_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createAppointment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    patient_id: z.string().uuid(),
    scheduled_at: z.string(),
    doctor: z.string().optional(),
    department: z.string().optional(),
    reason: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("appointments")
      .insert({ ...data, created_by: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateAppointmentStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("appointments").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// -------- MEDICATIONS --------
export const listMedications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("medications").select("*").order("name");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createMedication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    name: z.string().min(1),
    sku: z.string().min(1),
    stock: z.number().int().min(0),
    reorder_level: z.number().int().min(0),
    unit_price: z.number().min(0),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("medications").insert(data).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

// -------- PRESCRIPTIONS --------
export const listPrescriptions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("prescriptions").select("*, patient:patients(id, name, mrn)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createPrescription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    patient_id: z.string().uuid(),
    drug: z.string().min(1),
    dose: z.string().min(1),
    frequency: z.string().min(1),
    prescribed_by: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("prescriptions")
      .insert({ ...data, created_by: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updatePrescriptionStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("prescriptions").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// -------- LAB ORDERS --------
export const listLabOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("lab_orders").select("*, patient:patients(id, name, mrn)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createLabOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    patient_id: z.string().uuid(),
    test: z.string().min(1),
    priority: z.enum(["routine","urgent","stat"]).default("routine"),
    ordered_by: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("lab_orders")
      .insert({ ...data, created_by: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateLabOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.string(), result: z.string().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const patch: { status: string; result?: string } = { status: data.status };
    if (data.result !== undefined) patch.result = data.result;
    const { error } = await context.supabase.from("lab_orders").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// -------- USER ROLES / PROFILE --------
export const getMyContext = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [{ data: profile }, { data: roles }] = await Promise.all([
      context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
    ]);
    return { profile, roles: (roles ?? []).map(r => r.role as string), userId: context.userId };
  });

// -------- SEED DEMO --------
export const seedDemoData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // Grant demo staff roles to current user for full-feature demo
    const roles = ["admin","doctor","receptionist","pharmacist","laboratory","radiologist","bloodbank","inventory"] as const;
    for (const r of roles) {
      await context.supabase.from("user_roles").upsert({ user_id: context.userId, role: r }, { onConflict: "user_id,role" });
    }

    // Skip if patients already exist
    const { count } = await context.supabase.from("patients").select("*", { count: "exact", head: true });
    if ((count ?? 0) > 0) return { ok: true, seeded: false };

    const patientsSeed = [
      { mrn: "MRN-10428", name: "Amara Okafor", gender: "F", blood_type: "O+", phone: "+1 555 0142", insurer: "BlueCross", allergies: ["Penicillin"], conditions: ["Hypertension"], created_by: context.userId },
      { mrn: "MRN-10429", name: "Jonas Meier", gender: "M", blood_type: "A-", phone: "+1 555 0187", insurer: "Aetna", conditions: ["Type 2 Diabetes","CKD Stage 3"], created_by: context.userId },
      { mrn: "MRN-10430", name: "Priya Raman", gender: "F", blood_type: "B+", phone: "+1 555 0110", insurer: "Cigna", allergies: ["Latex"], conditions: ["Asthma"], created_by: context.userId },
      { mrn: "MRN-10431", name: "Michael Chen", gender: "M", blood_type: "AB+", phone: "+1 555 0198", status: "discharged", created_by: context.userId },
      { mrn: "MRN-10432", name: "Sofia Alvarez", gender: "F", blood_type: "O-", phone: "+1 555 0165", insurer: "Medicare", allergies: ["Sulfa"], conditions: ["Atrial Fibrillation"], created_by: context.userId },
    ];
    const { data: ps, error: pe } = await context.supabase.from("patients").insert(patientsSeed).select();
    if (pe) throw new Error(pe.message);
    const byName = Object.fromEntries((ps ?? []).map(p => [p.name, p.id]));

    const now = new Date();
    const at = (h: number, m = 0) => { const d = new Date(now); d.setHours(h, m, 0, 0); return d.toISOString(); };

    await context.supabase.from("appointments").insert([
      { patient_id: byName["Amara Okafor"], doctor: "Dr. Idris", department: "Cardiology", scheduled_at: at(9, 0), reason: "BP follow-up", status: "checked-in", created_by: context.userId },
      { patient_id: byName["Priya Raman"], doctor: "Dr. Idris", department: "Pulmonology", scheduled_at: at(9, 30), reason: "Asthma review", status: "in-consult", created_by: context.userId },
      { patient_id: byName["Sofia Alvarez"], doctor: "Dr. Idris", department: "Cardiology", scheduled_at: at(10, 30), reason: "AF check", status: "scheduled", created_by: context.userId },
      { patient_id: byName["Jonas Meier"], doctor: "Dr. Idris", department: "Endocrinology", scheduled_at: at(13, 0), reason: "Diabetes management", status: "scheduled", created_by: context.userId },
    ]);

    await context.supabase.from("medications").insert([
      { name: "Lisinopril 10mg", sku: "LIS-010", stock: 240, reorder_level: 100, unit_price: 0.12 },
      { name: "Metformin 500mg", sku: "MET-500", stock: 84, reorder_level: 150, unit_price: 0.08 },
      { name: "Amoxicillin 500mg", sku: "AMX-500", stock: 512, reorder_level: 200, unit_price: 0.15 },
      { name: "Apixaban 5mg", sku: "APX-005", stock: 62, reorder_level: 80, unit_price: 2.40 },
      { name: "Salbutamol Inhaler", sku: "SLB-INH", stock: 38, reorder_level: 40, unit_price: 8.50 },
      { name: "Insulin Glargine", sku: "INS-GLR", stock: 22, reorder_level: 30, unit_price: 24.00 },
    ]);

    await context.supabase.from("prescriptions").insert([
      { patient_id: byName["Amara Okafor"], drug: "Lisinopril", dose: "10 mg", frequency: "OD", status: "ready", prescribed_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Jonas Meier"], drug: "Metformin", dose: "500 mg", frequency: "BID", status: "pending", prescribed_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Priya Raman"], drug: "Salbutamol inhaler", dose: "100 mcg", frequency: "PRN", status: "dispensed", prescribed_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Sofia Alvarez"], drug: "Apixaban", dose: "5 mg", frequency: "BID", status: "pending", prescribed_by: "Dr. Idris", created_by: context.userId },
    ]);

    await context.supabase.from("lab_orders").insert([
      { patient_id: byName["Jonas Meier"], test: "HbA1c", priority: "routine", status: "processing", ordered_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Amara Okafor"], test: "Lipid Panel", priority: "routine", status: "collected", ordered_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Sofia Alvarez"], test: "INR", priority: "urgent", status: "resulted", ordered_by: "Dr. Idris", result: "2.4 (in range)", created_by: context.userId },
      { patient_id: byName["Priya Raman"], test: "Spirometry", priority: "routine", status: "resulted", ordered_by: "Dr. Idris", result: "FEV1 82% predicted", created_by: context.userId },
    ]);

    return { ok: true, seeded: true };
  });

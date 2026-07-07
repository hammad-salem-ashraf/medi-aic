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

    await context.supabase.from("radiology_orders").insert([
      { patient_id: byName["Amara Okafor"], modality: "X-Ray", body_part: "Chest PA", priority: "routine", status: "scheduled", ordered_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Jonas Meier"], modality: "CT", body_part: "Abdomen", priority: "urgent", status: "in_progress", ordered_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Sofia Alvarez"], modality: "MRI", body_part: "Brain", priority: "routine", status: "ordered", ordered_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Priya Raman"], modality: "Ultrasound", body_part: "Thyroid", priority: "routine", status: "completed", findings: "No focal lesion", ordered_by: "Dr. Idris", created_by: context.userId },
    ]);

    const soon = (d: number) => new Date(Date.now() + d * 86400000).toISOString();
    await context.supabase.from("blood_units").insert([
      { blood_group: "O+", component: "whole", volume_ml: 450, donor_ref: "D-2201", collected_at: soon(-10), expires_at: soon(25), status: "available", location: "Fridge A" },
      { blood_group: "O-", component: "rbc", volume_ml: 300, donor_ref: "D-2202", collected_at: soon(-5), expires_at: soon(35), status: "available", location: "Fridge A" },
      { blood_group: "A+", component: "plasma", volume_ml: 250, donor_ref: "D-2203", collected_at: soon(-30), expires_at: soon(330), status: "available", location: "Freezer B" },
      { blood_group: "B+", component: "platelets", volume_ml: 200, donor_ref: "D-2204", collected_at: soon(-2), expires_at: soon(3), status: "reserved", location: "Agitator" },
      { blood_group: "AB+", component: "whole", volume_ml: 450, donor_ref: "D-2205", collected_at: soon(-40), expires_at: soon(-5), status: "expired", location: "Fridge A" },
    ]);

    await context.supabase.from("blood_requests").insert([
      { patient_id: byName["Sofia Alvarez"], blood_group: "O-", component: "rbc", units_needed: 2, priority: "urgent", status: "pending", requested_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Jonas Meier"], blood_group: "A-", component: "whole", units_needed: 1, priority: "routine", status: "crossmatch", requested_by: "Dr. Idris", created_by: context.userId },
      { patient_id: byName["Amara Okafor"], blood_group: "O+", component: "platelets", units_needed: 1, priority: "stat", status: "issued", requested_by: "Dr. Idris", created_by: context.userId },
    ]);

    await context.supabase.from("inventory_items").insert([
      { name: "Surgical gloves (M)", sku: "GLV-M", category: "consumable", unit: "box", quantity: 42, reorder_level: 20, unit_cost: 8.50, location: "Store A" },
      { name: "IV Cannula 20G", sku: "IVC-20", category: "consumable", unit: "ea", quantity: 320, reorder_level: 200, unit_cost: 0.65, location: "Store A" },
      { name: "N95 Respirator", sku: "N95", category: "consumable", unit: "ea", quantity: 85, reorder_level: 100, unit_cost: 1.80, location: "Store B" },
      { name: "ECG electrodes", sku: "ECG-EL", category: "consumable", unit: "pack", quantity: 18, reorder_level: 25, unit_cost: 6.00, location: "Cardio" },
      { name: "Defibrillator pads", sku: "DEF-PD", category: "equipment", unit: "pair", quantity: 12, reorder_level: 8, unit_cost: 45.00, location: "ER" },
      { name: "Reagent — CBC", sku: "RGT-CBC", category: "reagent", unit: "kit", quantity: 6, reorder_level: 5, unit_cost: 120.00, location: "Lab" },
      { name: "Suture 3-0 Vicryl", sku: "SUT-30V", category: "consumable", unit: "ea", quantity: 140, reorder_level: 80, unit_cost: 3.20, location: "OR" },
    ]);

    return { ok: true, seeded: true };
  });

// -------- RADIOLOGY --------
export const listRadiologyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("radiology_orders").select("*, patient:patients(id, name, mrn)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createRadiologyOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    patient_id: z.string().uuid(),
    modality: z.string().min(1).max(60),
    body_part: z.string().trim().max(120).optional(),
    priority: z.enum(["routine","urgent","stat"]).default("routine"),
    clinical_indications: z.string().trim().min(3, "Clinical indications required").max(1000).optional(),
    ordered_by: z.string().max(120).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("radiology_orders")
      .insert({ ...data, created_by: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateRadiologyOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    status: z.string(),
    findings: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const patch: { status: string; findings?: string } = { status: data.status };
    if (data.findings !== undefined) patch.findings = data.findings;
    const { error } = await context.supabase.from("radiology_orders").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const scheduleRadiologyStudy = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    scheduled_at: z.string(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("radiology_orders")
      .update({ scheduled_at: data.scheduled_at, status: "scheduled" })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const uploadRadiologyReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    filename: z.string().min(1),
    content_type: z.string().min(1),
    data_base64: z.string().min(1),
    findings: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const raw = data.data_base64.startsWith("data:")
      ? data.data_base64.slice(data.data_base64.indexOf(",") + 1)
      : data.data_base64;
    const bin = atob(raw);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const safeName = data.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${data.id}/${Date.now()}-${safeName}`;
    const { error: upErr } = await context.supabase.storage
      .from("radiology-reports")
      .upload(path, bytes, { contentType: data.content_type, upsert: false });
    if (upErr) throw new Error(upErr.message);
    const patch = {
      report_path: path,
      report_filename: data.filename,
      report_content_type: data.content_type,
      report_uploaded_at: new Date().toISOString(),
      report_uploaded_by: context.userId,
      status: "completed",
      ...(data.findings !== undefined ? { findings: data.findings } : {}),
    };
    const { error } = await context.supabase.from("radiology_orders").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true, path };
  });

export const getRadiologyReportUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("radiology_orders").select("report_path").eq("id", data.id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!row?.report_path) throw new Error("No report uploaded");
    const { data: signed, error: sErr } = await context.supabase.storage
      .from("radiology-reports").createSignedUrl(row.report_path, 60 * 60);
    if (sErr) throw new Error(sErr.message);
    return { url: signed.signedUrl };
  });

// -------- BLOOD BANK --------
export const listBloodUnits = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("blood_units").select("*").order("expires_at", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createBloodUnit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    blood_group: z.string().min(1),
    component: z.string().min(1),
    volume_ml: z.number().int().min(1),
    donor_ref: z.string().optional(),
    collected_at: z.string().optional(),
    expires_at: z.string().optional(),
    location: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("blood_units").insert(data).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateBloodUnitStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("blood_units").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listBloodRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("blood_requests").select("*, patient:patients(id, name, mrn)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createBloodRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    patient_id: z.string().uuid(),
    blood_group: z.string().min(1),
    component: z.string().min(1),
    units_needed: z.number().int().min(1),
    priority: z.enum(["routine","urgent","stat"]).default("routine"),
    requested_by: z.string().optional(),
    notes: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("blood_requests")
      .insert({ ...data, created_by: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateBloodRequestStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("blood_requests").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// -------- INVENTORY --------
export const listInventoryItems = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("inventory_items").select("*").order("name");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const createInventoryItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    name: z.string().min(1),
    sku: z.string().min(1),
    category: z.enum(["consumable","equipment","reagent","drug","other"]).default("consumable"),
    unit: z.string().min(1),
    quantity: z.number().int().min(0),
    reorder_level: z.number().int().min(0),
    unit_cost: z.number().min(0),
    location: z.string().optional(),
    expires_at: z.string().optional().nullable(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("inventory_items").insert(data).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const adjustInventoryQuantity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), delta: z.number().int() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: cur, error: e1 } = await context.supabase.from("inventory_items").select("quantity").eq("id", data.id).maybeSingle();
    if (e1) throw new Error(e1.message);
    const next = Math.max(0, (cur?.quantity ?? 0) + data.delta);
    const { error } = await context.supabase.from("inventory_items").update({ quantity: next }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true, quantity: next };
  });

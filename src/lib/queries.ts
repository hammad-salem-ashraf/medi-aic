import { queryOptions } from "@tanstack/react-query";
import {
  listPatients, listAppointments, listMedications,
  listPrescriptions, listLabOrders, getPatient, getMyContext,
  listRadiologyOrders, listBloodUnits, listBloodRequests, listInventoryItems,
} from "./api.functions";

export const patientsQuery = queryOptions({
  queryKey: ["patients"],
  queryFn: () => listPatients(),
});

export const patientQuery = (id: string) => queryOptions({
  queryKey: ["patient", id],
  queryFn: () => getPatient({ data: { id } }),
});

export const appointmentsQuery = queryOptions({
  queryKey: ["appointments"],
  queryFn: () => listAppointments(),
});

export const medicationsQuery = queryOptions({
  queryKey: ["medications"],
  queryFn: () => listMedications(),
});

export const prescriptionsQuery = queryOptions({
  queryKey: ["prescriptions"],
  queryFn: () => listPrescriptions(),
});

export const labOrdersQuery = queryOptions({
  queryKey: ["lab_orders"],
  queryFn: () => listLabOrders(),
});

export const meQuery = queryOptions({
  queryKey: ["me"],
  queryFn: () => getMyContext(),
});

export const radiologyOrdersQuery = queryOptions({
  queryKey: ["radiology_orders"],
  queryFn: () => listRadiologyOrders(),
});

export const bloodUnitsQuery = queryOptions({
  queryKey: ["blood_units"],
  queryFn: () => listBloodUnits(),
});

export const bloodRequestsQuery = queryOptions({
  queryKey: ["blood_requests"],
  queryFn: () => listBloodRequests(),
});

export const inventoryItemsQuery = queryOptions({
  queryKey: ["inventory_items"],
  queryFn: () => listInventoryItems(),
});

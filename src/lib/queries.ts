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

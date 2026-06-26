// import React, { useCallback, useMemo, useState } from 'react';
// import { Box, Text, HStack, VStack, ScrollView, Icon, Spinner, Pressable } from 'native-base';
// import { MaterialIcons } from '@expo/vector-icons';
// import {
//   getBillsByPatientId,
//   getHospitals,
//   getPendingBillsByPatientId,
//   getPrescriptionsByPatientId,
//   getUserAppointments,
// } from '../../../lib/api';
// import { useAuth } from './context/AuthContext';
// import { useFocusEffect } from '@react-navigation/native';
//
// type Bill = {
//   id: number;
//   billNumber: string;
//   status: string;
//   totalAmount?: number;
//   dueAmount?: number;
//   paidAmount?: number;
//   billDate?: string;
// };
//
// export default function MedicalRecordsScreen() {
//   const { user } = useAuth();
//   const [prescriptions, setPrescriptions] = useState<any[]>([]);
//   const [appointments, setAppointments] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [bills, setBills] = useState<Bill[]>([]);
//   const [pendingBills, setPendingBills] = useState<Bill[]>([]);
//   const [doctorHospitalMap, setDoctorHospitalMap] = useState<Record<string, string>>({});
//   const [error, setError] = useState<string | null>(null);
//
//   const fetchData = useCallback(async () => {
//     if (!user?.id) {
//       setLoading(false);
//       return;
//     }
//
//     try {
//       setLoading(true);
//       setError(null);
//
//       const [prescriptionsData, billsData, pendingBillsData, appointmentsData, hospitalsData] = await Promise.all([
//         getPrescriptionsByPatientId(user.id),
//         getBillsByPatientId(user.id),
//         getPendingBillsByPatientId(user.id),
//         getUserAppointments(user.id),
//         getHospitals(),
//       ]);
//
//       const mapping: Record<string, string> = {};
//       (hospitalsData || []).forEach((hospital: any) => {
//         (hospital.assignedDoctors || []).forEach((doctor: any) => {
//           mapping[String(doctor.id)] = hospital.hospitalName;
//         });
//       });
//
//       setDoctorHospitalMap(mapping);
//       setPrescriptions(prescriptionsData || []);
//       setBills(billsData || []);
//       setPendingBills(pendingBillsData || []);
//       setAppointments(appointmentsData || []);
//     } catch (err) {
//       console.error('Error fetching medical records:', err);
//       setError('Could not load latest records.');
//     } finally {
//       setLoading(false);
//     }
//   }, [user?.id]);
//
//   useFocusEffect(
//     useCallback(() => {
//       fetchData();
//     }, [fetchData])
//   );
//
//   const totalPendingAmount = useMemo(
//     () => pendingBills.reduce((sum, bill) => sum + Number(bill.dueAmount || 0), 0),
//     [pendingBills]
//   );
//
//   const sortedAppointments = useMemo(
//     () =>
//       [...appointments]
//         .filter((appointment) => Boolean(appointment?.appointmentTime))
//         .sort((a, b) => new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime()),
//     [appointments]
//   );
//
//   return (
//     <ScrollView flex={1} bg="gray.50">
//       <Box bg="blue.600" pb={6} pt={4} px={4} borderBottomLeftRadius={24} borderBottomRightRadius={24}>
//         <Text mt={5} fontSize="2xl" fontWeight="bold" color="white">Medical Records</Text>
//       </Box>
//
//       <Box p={4} pb={24}>
//         {error ? (
//           <Box bg="red.50" borderRadius="xl" p={4} mb={4}>
//             <HStack justifyContent="space-between" alignItems="center">
//               <Text color="red.700">{error}</Text>
//               <Pressable onPress={fetchData}>
//                 <Text color="red.700" fontWeight="bold">Retry</Text>
//               </Pressable>
//             </HStack>
//           </Box>
//         ) : null}
//
//         <Box bg="white" borderRadius="xl" shadow={1} p={6} mb={4}>
//           <Text fontSize="lg" fontWeight="bold" mb={4}>Billing Summary</Text>
//           {loading ? (
//             <HStack alignItems="center" space={2}>
//               <Spinner size="sm" color="blue.600" />
//               <Text color="gray.500">Loading billing data...</Text>
//             </HStack>
//           ) : (
//             <VStack space={2}>
//               <HStack justifyContent="space-between">
//                 <Text color="gray.600">Total Bills</Text>
//                 <Text fontWeight="bold">{bills.length}</Text>
//               </HStack>
//               <HStack justifyContent="space-between">
//                 <Text color="gray.600">Pending Bills</Text>
//                 <Text fontWeight="bold" color="orange.600">{pendingBills.length}</Text>
//               </HStack>
//               <HStack justifyContent="space-between">
//                 <Text color="gray.600">Pending Amount</Text>
//                 <Text fontWeight="bold" color="red.600">${totalPendingAmount.toFixed(2)}</Text>
//               </HStack>
//             </VStack>
//           )}
//         </Box>
//
//         <Box bg="white" borderRadius="xl" shadow={1} p={6} mb={4}>
//           <Text fontSize="lg" fontWeight="bold" mb={4}>Recent Appointments</Text>
//           {loading ? (
//             <Text color="gray.500">Loading appointments...</Text>
//           ) : sortedAppointments.length === 0 ? (
//             <Text color="gray.500">No appointment records found.</Text>
//           ) : (
//             sortedAppointments.slice(0, 5).map((appointment: any, idx: number) => (
//               <Box
//                 key={appointment.id || idx}
//                 borderBottomWidth={idx < Math.min(sortedAppointments.length, 5) - 1 ? 1 : 0}
//                 borderBottomColor="gray.200"
//                 py={3}
//               >
//                 <HStack justifyContent="space-between" alignItems="center">
//                   <VStack flex={1} pr={2}>
//                     <Text fontWeight="semibold">
//                       Dr. {appointment.doctor?.fullName || 'Unknown'}
//                     </Text>
//                     <Text fontSize="sm" color="gray.500">
//                       {appointment.appointmentTime ? new Date(appointment.appointmentTime).toLocaleString() : 'No time'}
//                     </Text>
//                     <Text fontSize="xs" color="gray.500">
//                       {doctorHospitalMap[String(appointment.doctor?.id)] || 'Hospital not assigned'}
//                     </Text>
//                   </VStack>
//                   <Text
//                     fontSize="xs"
//                     fontWeight="bold"
//                     color={String(appointment.status).toUpperCase() === 'COMPLETED' ? 'green.600' : 'orange.600'}
//                   >
//                     {String(appointment.status || 'PENDING').replace('_', ' ')}
//                   </Text>
//                 </HStack>
//               </Box>
//             ))
//           )}
//         </Box>
//
//         <Box bg="white" borderRadius="xl" shadow={1} p={6} mb={4}>
//           <Text fontSize="lg" fontWeight="bold" mb={4}>Recent Bills</Text>
//           {loading ? (
//             <Text color="gray.500">Loading bills...</Text>
//           ) : bills.length === 0 ? (
//             <Text color="gray.500">No bills found.</Text>
//           ) : (
//             bills.slice(0, 5).map((bill, idx) => (
//               <Box key={bill.id} borderBottomWidth={idx < Math.min(bills.length, 5) - 1 ? 1 : 0} borderBottomColor="gray.200" py={3}>
//                 <HStack justifyContent="space-between" alignItems="center">
//                   <VStack>
//                     <Text fontWeight="semibold">{bill.billNumber}</Text>
//                     <Text fontSize="sm" color="gray.500">
//                       {bill.billDate ? new Date(bill.billDate).toLocaleDateString() : 'No date'}
//                     </Text>
//                     <Text fontSize="xs" color="gray.500">
//                       Paid: ${Number(bill.paidAmount || 0).toFixed(2)} | Due: ${Number(bill.dueAmount || 0).toFixed(2)}
//                     </Text>
//                   </VStack>
//                   <VStack alignItems="flex-end">
//                     <Text fontWeight="bold">${Number(bill.totalAmount || 0).toFixed(2)}</Text>
//                     <Text fontSize="xs" color={bill.status === 'PAID' ? 'green.600' : 'orange.600'}>{bill.status}</Text>
//                   </VStack>
//                 </HStack>
//               </Box>
//             ))
//           )}
//         </Box>
//
//         <Box bg="white" borderRadius="xl" shadow={1} p={6} mb={4}>
//           <Text fontSize="lg" fontWeight="bold" mb={4}>Prescriptions</Text>
//           {loading ? (
//             <Text color="gray.500">Loading prescriptions...</Text>
//           ) : prescriptions.length === 0 ? (
//             <Text color="gray.500">No prescriptions found.</Text>
//           ) : (
//             prescriptions.map((med, idx) => (
//               <Box key={idx} borderBottomWidth={idx < prescriptions.length - 1 ? 1 : 0} borderBottomColor="gray.200" py={3}>
//                 <HStack justifyContent="space-between" alignItems="center">
//                   <VStack flex={1} pr={2}>
//                     <Text fontWeight="semibold">{med.medication || med.name || 'Medication'}</Text>
//                     <Text fontSize="sm" color="gray.500">Prescribed by Dr. {med.doctorName || med.doctor?.fullName || 'N/A'}</Text>
//                     <Text fontSize="xs" color="gray.500">
//                       {med.createdOn ? new Date(med.createdOn).toLocaleDateString() : 'No date'}
//                     </Text>
//                   </VStack>
//                   <Text color="green.600" fontWeight="semibold" fontSize="sm">{med.status || 'Active'}</Text>
//                 </HStack>
//               </Box>
//             ))
//           )}
//         </Box>
//
//         <Box bg="white" borderRadius="xl" shadow={1} p={6}>
//           <Text fontSize="lg" fontWeight="bold" mb={4}>Documents</Text>
//           {['Vaccination Record', 'Allergy Information', 'Surgical History'].map((doc, idx) => (
//             <Box key={idx} borderBottomWidth={idx < 2 ? 1 : 0} borderBottomColor="gray.200" py={3}>
//               <HStack justifyContent="space-between" alignItems="center">
//                 <HStack space={3} alignItems="center">
//                   <Box bg="blue.100" p={2} borderRadius="lg">
//                     <Icon as={MaterialIcons} name="description" size={5} color="blue.600" />
//                   </Box>
//                   <Text fontWeight="semibold">{doc}</Text>
//                 </HStack>
//                 <Text color="blue.600" fontWeight="semibold" fontSize="sm">Open</Text>
//               </HStack>
//             </Box>
//           ))}
//         </Box>
//       </Box>
//     </ScrollView>
//   );
// }


import React, { useCallback, useMemo, useState } from 'react';
import {
  Box,
  Text,
  HStack,
  VStack,
  ScrollView,
  Icon,
  Spinner,
  Pressable,
  Modal,
  Badge,
  Divider,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import {
  getBillsByPatientId,
  getHospitals,
  getPendingBillsByPatientId,
  getPrescriptionsByPatientId,
  getUserAppointments,
} from '../../../lib/api';
import api from '../../../lib/api';
import { useAuth } from './context/AuthContext';
import { useFocusEffect } from '@react-navigation/native';

// ─── Types ────────────────────────────────────────────────────────────────────

type Bill = {
  id: number;
  billNumber: string;
  status: string;
  totalAmount?: number;
  dueAmount?: number;
  paidAmount?: number;
  billDate?: string;
};

type Medicine = {
  id: number;
  medicineName: string;
  dosage: string;
  frequency: string;
  timing: string;
  duration: string;
  instructions: string;
};

type PrescriptionDetail = {
  id: number;
  patient: { id: number; fullName: string; email: string; mobile: string };
  doctor: { id: number; fullName: string; email: string; specialist: string; mobile: string };
  diagnosis: string;
  symptoms: string;
  notes: string;
  prescriptionDate: string;
  medicines: Medicine[];
  createdOn: string;
  updatedOn: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const timingLabel: Record<string, string> = {
  BEFORE_MEAL: 'Before Meal',
  AFTER_MEAL: 'After Meal',
  WITH_MEAL: 'With Meal',
  EMPTY_STOMACH: 'Empty Stomach',
};

const fmtDate = (dateStr?: string) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '—';

// ─── Prescription Row + Modal ─────────────────────────────────────────────────

function PrescriptionCard({
  med,
  idx,
  total,
}: {
  med: any;
  idx: number;
  total: number;
}) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<PrescriptionDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpen = async () => {
    setOpen(true);
    if (detail) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/prescriptions/${med.id}`);
      setDetail(res.data);
    } catch (e) {
      setError('Could not load prescription details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Row ── */}
      <Pressable onPress={handleOpen}>
        {({ isPressed }) => (
          <Box
            borderBottomWidth={idx < total - 1 ? 1 : 0}
            borderBottomColor="gray.200"
            py={3}
            bg={isPressed ? 'blue.50' : 'transparent'}
            borderRadius={isPressed ? 'md' : 'none'}
            px={isPressed ? 1 : 0}
          >
            <HStack justifyContent="space-between" alignItems="center">
              <VStack flex={1} pr={2}>
                <Text fontWeight="semibold">
                  {med.medication || med.medicines?.[0]?.medicineName || 'Prescription'}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  Prescribed by Dr. {med.doctorName || med.doctor?.fullName || 'N/A'}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {med.createdOn ? fmtDate(med.createdOn) : 'No date'}
                </Text>
              </VStack>
              <HStack alignItems="center" space={1}>
                <Text color="green.600" fontWeight="semibold" fontSize="sm">
                  {med.status || 'Active'}
                </Text>
                <Icon as={MaterialIcons} name="chevron-right" size={4} color="gray.400" />
              </HStack>
            </HStack>
          </Box>
        )}
      </Pressable>

      {/* ── Detail Modal ── */}
      <Modal isOpen={open} onClose={() => setOpen(false)} size="xl" avoidKeyboard>
        <Modal.Content borderRadius="2xl" maxH="90%">
          {/* Header */}
          <Box
            bg="blue.600"
            px={5}
            py={4}
            borderTopLeftRadius="2xl"
            borderTopRightRadius="2xl"
          >
            <HStack justifyContent="space-between" alignItems="center">
              <VStack>
                <Text color="white" fontSize="lg" fontWeight="bold">
                  Prescription Details
                </Text>
                {detail && (
                  <Text color="blue.100" fontSize="xs">
                    {fmtDate(detail.prescriptionDate)}
                  </Text>
                )}
              </VStack>
              <Pressable onPress={() => setOpen(false)} hitSlop={8}>
                <Icon as={MaterialIcons} name="close" size={6} color="white" />
              </Pressable>
            </HStack>
          </Box>

          <ScrollView>
            <Box px={5} py={4}>
              {/* Loading */}
              {loading && (
                <VStack alignItems="center" space={2} py={8}>
                  <Spinner size="lg" color="blue.600" />
                  <Text color="gray.500">Loading details…</Text>
                </VStack>
              )}

              {/* Error */}
              {error && !loading && (
                <Box bg="red.50" borderRadius="lg" p={4}>
                  <Text color="red.700">{error}</Text>
                </Box>
              )}

              {/* Content */}
              {detail && !loading && (
                <VStack space={4}>
                  {/* Doctor info */}
                  <Box bg="blue.50" borderRadius="xl" p={4}>
                    <HStack space={3} alignItems="center">
                      <Box bg="blue.600" p={2} borderRadius="full">
                        <Icon as={MaterialIcons} name="person" size={5} color="white" />
                      </Box>
                      <VStack>
                        <Text fontWeight="bold" color="blue.800">
                          Dr. {detail.doctor?.fullName}
                        </Text>
                        <Text fontSize="xs" color="blue.600">
                          {detail.doctor?.specialist || 'General Practitioner'}
                        </Text>
                      </VStack>
                    </HStack>
                  </Box>

                  {/* Diagnosis & Symptoms */}
                  {(detail.diagnosis || detail.symptoms) ? (
                    <Box
                      bg="white"
                      borderWidth={1}
                      borderColor="gray.200"
                      borderRadius="xl"
                      p={4}
                    >
                      <Text fontSize="sm" fontWeight="bold" color="gray.700" mb={2}>
                        Clinical Info
                      </Text>
                      {detail.diagnosis ? (
                        <VStack space={1} mb={detail.symptoms ? 2 : 0}>
                          <Text
                            fontSize="xs"
                            color="gray.500"
                            fontWeight="semibold"
                            textTransform="uppercase"
                          >
                            Diagnosis
                          </Text>
                          <Text fontSize="sm" color="gray.800">
                            {detail.diagnosis}
                          </Text>
                        </VStack>
                      ) : null}
                      {detail.symptoms ? (
                        <VStack space={1}>
                          <Text
                            fontSize="xs"
                            color="gray.500"
                            fontWeight="semibold"
                            textTransform="uppercase"
                          >
                            Symptoms
                          </Text>
                          <Text fontSize="sm" color="gray.800">
                            {detail.symptoms}
                          </Text>
                        </VStack>
                      ) : null}
                    </Box>
                  ) : null}

                  {/* Medicines */}
                  <Box>
                    <Text fontSize="sm" fontWeight="bold" color="gray.700" mb={2}>
                      Medicines ({detail.medicines?.length || 0})
                    </Text>
                    <VStack space={3}>
                      {(detail.medicines || []).map((m, i) => (
                        <Box
                          key={m.id ?? i}
                          bg="white"
                          borderWidth={1}
                          borderColor="gray.200"
                          borderRadius="xl"
                          p={4}
                        >
                          <HStack
                            justifyContent="space-between"
                            alignItems="flex-start"
                            mb={2}
                          >
                            <Text fontWeight="bold" color="gray.800" flex={1} mr={2}>
                              {m.medicineName}
                            </Text>
                            <Badge
                              colorScheme="green"
                              borderRadius="md"
                              variant="subtle"
                              _text={{ fontSize: 'xs' }}
                            >
                              {timingLabel[m.timing] || m.timing}
                            </Badge>
                          </HStack>
                          <Divider mb={2} />
                          <HStack space={4} flexWrap="wrap">
                            {m.dosage ? (
                              <VStack mb={1}>
                                <Text fontSize="xs" color="gray.400">
                                  Dosage
                                </Text>
                                <Text fontSize="sm" fontWeight="semibold">
                                  {m.dosage}
                                </Text>
                              </VStack>
                            ) : null}
                            {m.frequency ? (
                              <VStack mb={1}>
                                <Text fontSize="xs" color="gray.400">
                                  Frequency
                                </Text>
                                <Text fontSize="sm" fontWeight="semibold">
                                  {m.frequency}
                                </Text>
                              </VStack>
                            ) : null}
                            {m.duration ? (
                              <VStack mb={1}>
                                <Text fontSize="xs" color="gray.400">
                                  Duration
                                </Text>
                                <Text fontSize="sm" fontWeight="semibold">
                                  {m.duration}
                                </Text>
                              </VStack>
                            ) : null}
                          </HStack>
                          {m.instructions ? (
                            <Box mt={2} bg="yellow.50" borderRadius="md" px={3} py={2}>
                              <Text fontSize="xs" color="yellow.800">
                                ⚠ {m.instructions}
                              </Text>
                            </Box>
                          ) : null}
                        </Box>
                      ))}
                    </VStack>
                  </Box>

                  {/* Notes */}
                  {detail.notes ? (
                    <Box bg="gray.50" borderRadius="xl" p={4}>
                      <Text
                        fontSize="xs"
                        color="gray.500"
                        fontWeight="semibold"
                        textTransform="uppercase"
                        mb={1}
                      >
                        Doctor's Notes
                      </Text>
                      <Text fontSize="sm" color="gray.700">
                        {detail.notes}
                      </Text>
                    </Box>
                  ) : null}
                </VStack>
              )}
            </Box>
          </ScrollView>

          {/* Footer */}
          <Box px={5} py={3} borderTopWidth={1} borderTopColor="gray.100">
            <Pressable
              onPress={() => setOpen(false)}
              bg="blue.600"
              borderRadius="xl"
              py={3}
              alignItems="center"
            >
              <Text color="white" fontWeight="bold">
                Close
              </Text>
            </Pressable>
          </Box>
        </Modal.Content>
      </Modal>
    </>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function MedicalRecordsScreen() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<Bill[]>([]);
  const [pendingBills, setPendingBills] = useState<Bill[]>([]);
  const [doctorHospitalMap, setDoctorHospitalMap] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [
        prescriptionsData,
        billsData,
        pendingBillsData,
        appointmentsData,
        hospitalsData,
      ] = await Promise.all([
        getPrescriptionsByPatientId(user.id),
        getBillsByPatientId(user.id),
        getPendingBillsByPatientId(user.id),
        getUserAppointments(user.id),
        getHospitals(),
      ]);

      const mapping: Record<string, string> = {};
      (hospitalsData || []).forEach((hospital: any) => {
        (hospital.assignedDoctors || []).forEach((doctor: any) => {
          mapping[String(doctor.id)] = hospital.hospitalName;
        });
      });

      setDoctorHospitalMap(mapping);
      setPrescriptions(prescriptionsData || []);
      setBills(billsData || []);
      setPendingBills(pendingBillsData || []);
      setAppointments(appointmentsData || []);
    } catch (err) {
      console.error('Error fetching medical records:', err);
      setError('Could not load latest records.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const totalPendingAmount = useMemo(
    () => pendingBills.reduce((sum, bill) => sum + Number(bill.dueAmount || 0), 0),
    [pendingBills]
  );

  const sortedAppointments = useMemo(
    () =>
      [...appointments]
        .filter((appointment) => Boolean(appointment?.appointmentTime))
        .sort(
          (a, b) =>
            new Date(b.appointmentTime).getTime() -
            new Date(a.appointmentTime).getTime()
        ),
    [appointments]
  );

  return (
    <ScrollView flex={1} bg="gray.50">
      <Box
        bg="blue.600"
        pb={6}
        pt={4}
        px={4}
        borderBottomLeftRadius={24}
        borderBottomRightRadius={24}
      >
        <Text mt={5} fontSize="2xl" fontWeight="bold" color="white">
          Medical Records
        </Text>
      </Box>

      <Box p={4} pb={24}>
        {/* Error Banner */}
        {error ? (
          <Box bg="red.50" borderRadius="xl" p={4} mb={4}>
            <HStack justifyContent="space-between" alignItems="center">
              <Text color="red.700">{error}</Text>
              <Pressable onPress={fetchData}>
                <Text color="red.700" fontWeight="bold">
                  Retry
                </Text>
              </Pressable>
            </HStack>
          </Box>
        ) : null}

        {/* Billing Summary */}
        <Box bg="white" borderRadius="xl" shadow={1} p={6} mb={4}>
          <Text fontSize="lg" fontWeight="bold" mb={4}>
            Billing Summary
          </Text>
          {loading ? (
            <HStack alignItems="center" space={2}>
              <Spinner size="sm" color="blue.600" />
              <Text color="gray.500">Loading billing data...</Text>
            </HStack>
          ) : (
            <VStack space={2}>
              <HStack justifyContent="space-between">
                <Text color="gray.600">Total Bills</Text>
                <Text fontWeight="bold">{bills.length}</Text>
              </HStack>
              <HStack justifyContent="space-between">
                <Text color="gray.600">Pending Bills</Text>
                <Text fontWeight="bold" color="orange.600">
                  {pendingBills.length}
                </Text>
              </HStack>
              <HStack justifyContent="space-between">
                <Text color="gray.600">Pending Amount</Text>
                <Text fontWeight="bold" color="red.600">
                  ${totalPendingAmount.toFixed(2)}
                </Text>
              </HStack>
            </VStack>
          )}
        </Box>

        {/* Recent Appointments */}
        <Box bg="white" borderRadius="xl" shadow={1} p={6} mb={4}>
          <Text fontSize="lg" fontWeight="bold" mb={4}>
            Recent Appointments
          </Text>
          {loading ? (
            <Text color="gray.500">Loading appointments...</Text>
          ) : sortedAppointments.length === 0 ? (
            <Text color="gray.500">No appointment records found.</Text>
          ) : (
            sortedAppointments.slice(0, 5).map((appointment: any, idx: number) => (
              <Box
                key={appointment.id || idx}
                borderBottomWidth={
                  idx < Math.min(sortedAppointments.length, 5) - 1 ? 1 : 0
                }
                borderBottomColor="gray.200"
                py={3}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <VStack flex={1} pr={2}>
                    <Text fontWeight="semibold">
                      Dr. {appointment.doctor?.fullName || 'Unknown'}
                    </Text>
                    <Text fontSize="sm" color="gray.500">
                      {appointment.appointmentTime
                        ? new Date(appointment.appointmentTime).toLocaleString()
                        : 'No time'}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      {doctorHospitalMap[String(appointment.doctor?.id)] ||
                        'Hospital not assigned'}
                    </Text>
                  </VStack>
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    color={
                      String(appointment.status).toUpperCase() === 'COMPLETED'
                        ? 'green.600'
                        : 'orange.600'
                    }
                  >
                    {String(appointment.status || 'PENDING').replace('_', ' ')}
                  </Text>
                </HStack>
              </Box>
            ))
          )}
        </Box>

        {/* Recent Bills */}
        <Box bg="white" borderRadius="xl" shadow={1} p={6} mb={4}>
          <Text fontSize="lg" fontWeight="bold" mb={4}>
            Recent Bills
          </Text>
          {loading ? (
            <Text color="gray.500">Loading bills...</Text>
          ) : bills.length === 0 ? (
            <Text color="gray.500">No bills found.</Text>
          ) : (
            bills.slice(0, 5).map((bill, idx) => (
              <Box
                key={bill.id}
                borderBottomWidth={idx < Math.min(bills.length, 5) - 1 ? 1 : 0}
                borderBottomColor="gray.200"
                py={3}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <VStack>
                    <Text fontWeight="semibold">{bill.billNumber}</Text>
                    <Text fontSize="sm" color="gray.500">
                      {bill.billDate
                        ? new Date(bill.billDate).toLocaleDateString()
                        : 'No date'}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      Paid: ${Number(bill.paidAmount || 0).toFixed(2)} | Due: $
                      {Number(bill.dueAmount || 0).toFixed(2)}
                    </Text>
                  </VStack>
                  <VStack alignItems="flex-end">
                    <Text fontWeight="bold">
                      ${Number(bill.totalAmount || 0).toFixed(2)}
                    </Text>
                    <Text
                      fontSize="xs"
                      color={bill.status === 'PAID' ? 'green.600' : 'orange.600'}
                    >
                      {bill.status}
                    </Text>
                  </VStack>
                </HStack>
              </Box>
            ))
          )}
        </Box>

        {/* Prescriptions */}
        <Box bg="white" borderRadius="xl" shadow={1} p={6} mb={4}>
          <Text fontSize="lg" fontWeight="bold" mb={4}>
            Prescriptions
          </Text>
          {loading ? (
            <Text color="gray.500">Loading prescriptions...</Text>
          ) : prescriptions.length === 0 ? (
            <Text color="gray.500">No prescriptions found.</Text>
          ) : (
            prescriptions.map((med, idx) => (
              <PrescriptionCard
                key={med.id ?? idx}
                med={med}
                idx={idx}
                total={prescriptions.length}
              />
            ))
          )}
        </Box>

        {/* Documents */}
        <Box bg="white" borderRadius="xl" shadow={1} p={6}>
          <Text fontSize="lg" fontWeight="bold" mb={4}>
            Documents
          </Text>
          {['Vaccination Record', 'Allergy Information', 'Surgical History'].map(
            (doc, idx) => (
              <Box
                key={idx}
                borderBottomWidth={idx < 2 ? 1 : 0}
                borderBottomColor="gray.200"
                py={3}
              >
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack space={3} alignItems="center">
                    <Box bg="blue.100" p={2} borderRadius="lg">
                      <Icon
                        as={MaterialIcons}
                        name="description"
                        size={5}
                        color="blue.600"
                      />
                    </Box>
                    <Text fontWeight="semibold">{doc}</Text>
                  </HStack>
                  <Text color="blue.600" fontWeight="semibold" fontSize="sm">
                    Open
                  </Text>
                </HStack>
              </Box>
            )
          )}
        </Box>
      </Box>
    </ScrollView>
  );
}
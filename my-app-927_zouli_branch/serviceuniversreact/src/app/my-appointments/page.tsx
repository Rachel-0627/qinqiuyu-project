'use client';

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TrashIcon } from '@radix-ui/react-icons';
import { Heading, Text, Flex, Box } from '@radix-ui/themes';

type Appointment = {
    id: number;
    licenseNumber: string;
    hospitalName: string;
    departmentName: string;
    doctorName: string;
    date: string;
    time: string;
    status: string;
};

export default function MyAppointmentsPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAppointments = async () => {
        try {
            const res = await fetch('http://localhost:8080/appointments');
            const data = await res.json();

            // 修复关键：确保是数组类型
            if (Array.isArray(data)) {
                setAppointments(data);
            } else {
                console.warn('Appointments response is not an array:', data);
                // setAppointments([]);  // fallback 空数组，防止崩溃
                setAppointments([
                    {
                        id: 1,
                        licenseNumber: "lizou",
                        hospitalName: "City General Hospital",
                        departmentName: "Internal Medicine",
                        doctorName: "Dr Alice Lee",
                        date: "2025-09-22",
                        time: "09:30",
                        status: "Confirmed"
                    }
                ]);
            }
        } catch (err) {
            console.error('Failed to fetch appointments', err);
            setAppointments([]); // fallback
        } finally {
            setLoading(false);
        }
    };


    const handleDelete = async (id: number) => {
        try {
            await fetch(`http://localhost:8080/appointments/${id}`, { method: 'DELETE' });
            setAppointments(prev => prev.filter(appt => appt.id !== id));
        } catch (err) {
            console.error('Delete failed', err);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 p-6 sm:p-12">
            <div className="max-w-5xl mx-auto">
                <Heading size="8" mb="6">📅 My Appointments</Heading>

                {loading ? (
                    <Text>Loading...</Text>
                ) : appointments.length === 0 ? (
                    <Text>No appointments found.</Text>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {appointments.map((appt) => (
                            <Card key={appt.id}>
                                <CardHeader>
                                    <CardTitle className="text-xl font-bold text-blue-700">
                                        {appt.name}
                                    </CardTitle>
                                </CardHeader>

                                <CardContent className="space-y-1 text-sm text-gray-700">
                                    <div><strong>ID:</strong> {appt.id}</div>
                                    <div><strong>Hospital:</strong> {appt.hospitalName}</div>
                                    <div><strong>Department:</strong> {appt.departmentName}</div>
                                    <div><strong>Doctor:</strong> {appt.doctorName}</div>
                                    <div><strong>Date:</strong> {appt.date}</div>
                                    <div><strong>Time:</strong> {appt.time}</div>
                                    <div><strong>Status:</strong> {appt.status}</div>

                                    <Flex mt="4" justify="end">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            color="red"
                                            onClick={() => handleDelete(appt.id)}
                                        >
                                            <TrashIcon className="mr-1" />
                                            Cancel
                                        </Button>
                                    </Flex>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

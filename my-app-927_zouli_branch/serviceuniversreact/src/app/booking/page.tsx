"use client";

import { useMemo, useState } from "react";
import {
  Button, Dialog, Flex, Grid, Heading, Select, Callout, Text
} from "@radix-ui/themes";
import { InfoCircledIcon } from "@radix-ui/react-icons";
import { useRouter } from "next/navigation";

// === 模拟数据：id 全改为 number ===
type Doctor = { id: number; name: string; bio: string; experience: number; specialty: string };
type Department = { id: number; name: string; doctors: Doctor[] };
type Hospital = { id: number; name: string; departments: Department[] };

const DATA: Hospital[] = [
  {
    id: 1,
    name: "City General Hospital",
    departments: [
      {
        id: 1,
        name: "Internal Medicine",
        doctors: [
          { id: 1, name: "Dr. Alice Lee",  bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
          { id: 2, name: "Dr. Bob Wang",   bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
        ],
      },
      {
        id: 2,
        name: "Cardiology",
        doctors: [
          { id: 3, name: "Dr. Carol Zhao", bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
          { id: 4, name: "Dr. David Liu",  bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
        ],
      },
    ],
  },
  {
    id: 2,
    name: "Sunshine TCM Hospital",
    departments: [
      {
        id: 3,
        name: "Acupuncture",
        doctors: [
          { id: 5, name: "Dr. Emily Sun", bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
          { id: 6, name: "Dr. Frank Hu",  bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
        ],
      },
    ],
  },
  {
    id: 3,
    name: "Tech Valley Hospital",
    departments: [
      {
        id: 4,
        name: "Neurology",
        doctors: [
          { id: 7, name: "Dr. Grace Zhang", bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
        ],
      },
      {
        id: 5,
        name: "Orthopedics",
        doctors: [
          { id: 8, name: "Dr. Henry Chen", bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
          { id: 9, name: "Dr. Ivy Xu",     bio: "Expert in chronic disease management", experience: 12, specialty: "very good" },
        ],
      },
    ],
  },
];

// 后端返回：id & 各 ID 都是 number
type AppointmentResponse = {
  id: number;
  licenseNumber: string;
  hospitalId: number;
  hospitalName: string;
  departmentId: number;
  departmentName: string;
  doctorId: number;
  doctorName: string;
  date: string;
  time: string;
  status: string;
};

export default function BookingPage() {
  const [licenseNumber, setLicenseNumber] = useState("");
  const [hospitalId, setHospitalId] = useState<number | null>(null);
  const [departmentId, setDepartmentId] = useState<number | null>(null);
  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [open, setOpen] = useState(false);
  const [res, setRes] = useState<AppointmentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDoctorDetails, setShowDoctorDetails] = useState(false);
  const router = useRouter();

  const hospital = useMemo(
    () => DATA.find((h) => h.id === hospitalId!) ?? null,
    [hospitalId]
  );
  const departments = hospital?.departments ?? [];
  const department = useMemo(
    () => departments.find((d) => d.id === departmentId!) ?? null,
    [departments, departmentId]
  );
  const doctors = department?.doctors ?? [];
  const doctor = useMemo(
    () => doctors.find((d) => d.id === doctorId!) ?? null,
    [doctors, doctorId]
  );

  const canSubmit =
    !!licenseNumber &&
    hospitalId !== null &&
    departmentId !== null &&
    doctorId !== null &&
    !!date &&
    !!time;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    try {
      // ⚠️ 这里的 3 个 ID 发送为 number（后端期待 Long）
      const payload = {
        licenseNumber,
        hospitalId: hospitalId as number,
        hospitalName: hospital?.name ?? "",
        departmentId: departmentId as number,
        departmentName: department?.name ?? "",
        doctorId: doctorId as number,
        doctorName: doctor?.name ?? "",
        date,
        time,
      };

      // 建议通过 Next 重写为 /api/appointments → 后端；否则直连就写完整后端地址
      const resp = await fetch("http://localhost:8080/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) throw new Error(await resp.text());
      const data = (await resp.json()) as AppointmentResponse;
      setRes(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg || "Submit failed");
    } finally {
      setOpen(true);
      setSubmitting(false);
    }
  };

  // 小工具：Radix Select 只能处理 string，UI 层转换一下
  const v = (n: number | null) => (n == null ? "" : String(n));
  const toNum = (s: string) => {
    const n = Number(s);
    return Number.isNaN(n) ? null : n;
  };

  return (
    <div className="min-h-screen bg-[url('/images/appointment/bg.png')] bg-cover bg-center bg-no-repeat p-6 sm:p-12">
      <div className="w-full max-w-xl bg-blue-50 bg-opacity-90 rounded-2xl shadow-xl p-8 sm:ml-12">
        <Flex direction="column" gap="5">
          <Heading size="7">📋 Book Your Appointment</Heading>

          <form onSubmit={onSubmit}>
            <Flex direction="column" gap="5">
              {/* License Number */}
              <section>
                <Text weight="bold" size="3">
                  License Number
                </Text>
                <input
                  className="border px-3 py-2 rounded w-full text-base"
                  placeholder="Enter license number"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                />
              </section>

              {/* 选择医院/科室/医生 */}
              <section>
                <Text weight="bold" size="3">
                  Choose Hospital / Department / Doctor
                </Text>
                <Flex direction="column" gap="3" mt="2">
                  {/* Hospital */}
                  <Select.Root
                    value={v(hospitalId)}
                    onValueChange={(sv) => {
                      setHospitalId(toNum(sv));
                      setDepartmentId(null);
                      setDoctorId(null);
                    }}
                  >
                    <Select.Trigger placeholder="Select hospital" className="w-full" />
                    <Select.Content>
                      {DATA.map((h) => (
                        <Select.Item key={h.id} value={String(h.id)}>
                          {h.name}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>

                  {/* Department */}
                  <Select.Root
                    value={v(departmentId)}
                    onValueChange={(sv) => {
                      setDepartmentId(toNum(sv));
                      setDoctorId(null);
                    }}
                    disabled={hospitalId == null}
                  >
                    <Select.Trigger placeholder="Select department" className="w-full" />
                    <Select.Content>
                      {departments.map((d) => (
                        <Select.Item key={d.id} value={String(d.id)}>
                          {d.name}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>

                  {/* Doctor */}
                  <Select.Root
                    value={v(doctorId)}
                    onValueChange={(sv) => {
                      setDoctorId(toNum(sv));
                      setShowDoctorDetails(false);
                    }}
                    disabled={departmentId == null}
                  >
                    <Select.Trigger placeholder="Select doctor" className="w-full" />
                    <Select.Content>
                      {doctors.map((doc) => (
                        <Select.Item key={doc.id} value={String(doc.id)}>
                          {doc.name}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Root>

                  {/* 医生详情 */}
                  {doctorId != null && (
                    <button
                      type="button"
                      onClick={() => setShowDoctorDetails(!showDoctorDetails)}
                      className="mt-1 text-sm flex items-center gap-1 text-blue-600 underline hover:text-blue-800 transition duration-200"
                    >
                      {showDoctorDetails ? <>➖ <span>Hide</span></> : <><span className="animate-pulse">✨</span> <span>View Doctor Info</span></>}
                    </button>
                  )}

                  {showDoctorDetails && doctor && (
                    <div className="mt-2 p-4 bg-white rounded shadow border text-sm text-gray-700">
                      <p><b>👨‍⚕️ Name:</b> {doctor.name}</p>
                      <p><b>🩺 Specialty:</b> {doctor.specialty}</p>
                      <p><b>📆 Experience:</b> {doctor.experience} years</p>
                    </div>
                  )}
                </Flex>
              </section>

              {/* Date & Time */}
              <section>
                <Text weight="bold" size="3">Date & Time</Text>
                <Grid columns={{ initial: "1", sm: "2" }} gap="3" mt="2">
                  <input
                    type="date"
                    className="border px-3 py-2 rounded w-full"
                    value={date}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setDate(e.target.value)}
                  />
                  <input
                    className="border px-3 py-2 rounded w-full"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </Grid>
              </section>

              {/* Submit */}
              <Flex justify="end">
                <Button type="submit" size="3" disabled={!canSubmit || submitting}>
                  {submitting ? "Submitting..." : "Submit"}
                </Button>
              </Flex>
            </Flex>
          </form>

          {/* Dialog Result */}
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Content style={{ maxWidth: 500 }}>
              <Dialog.Title>Submission Result</Dialog.Title>
              {error ? (
                <Callout.Root color="red" variant="soft">
                  <Callout.Icon><InfoCircledIcon /></Callout.Icon>
                  <Callout.Text>{error}</Callout.Text>
                </Callout.Root>
              ) : res ? (
                <Flex direction="column" gap="2">
                  <Text><b>ID:</b> {res.id}</Text>
                  <Text><b>License Number:</b> {res.licenseNumber}</Text>
                  <Text><b>Hospital:</b> {res.hospitalName} (#{res.hospitalId})</Text>
                  <Text><b>Department:</b> {res.departmentName} (#{res.departmentId})</Text>
                  <Text><b>Doctor:</b> {res.doctorName} (#{res.doctorId})</Text>
                  <Text><b>Date:</b> {res.date}</Text>
                  <Text><b>Time:</b> {res.time}</Text>
                  <Text><b>Status:</b> {res.status}</Text>
                </Flex>
              ) : null}
              <Flex mt="4" justify="end">
                <Button
                  color="blue"
                  onClick={() => {
                    setOpen(false);
                    router.push("/my-appointments");
                  }}
                >
                  OK
                </Button>
              </Flex>
            </Dialog.Content>
          </Dialog.Root>
        </Flex>
      </div>
    </div>
  );
}

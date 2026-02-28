import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CalendarDays, CheckCircle2, ChevronLeft, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useBookAppointment, useServices } from "../hooks/useQueries";

const TIME_SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
];

interface BookAppointmentProps {
  onNavigate: (page: string) => void;
}

export default function BookAppointment({ onNavigate }: BookAppointmentProps) {
  const { data: services = [] } = useServices();
  const bookMutation = useBookAppointment();

  const [form, setForm] = useState({
    citizenName: "",
    contactNumber: "",
    serviceId: "",
    date: "",
    timeSlot: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [refId, setRefId] = useState("");

  const activeServices = services.filter((s) => s.isActive);
  const selectedService = activeServices.find(
    (s) => String(s.id) === form.serviceId,
  );

  // Min date: tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  // Max date: 30 days from now
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);
  const maxDateStr = maxDate.toISOString().split("T")[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.citizenName.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.contactNumber)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!form.serviceId) {
      toast.error("Please select a service.");
      return;
    }
    if (!form.date) {
      toast.error("Please select an appointment date.");
      return;
    }
    if (!form.timeSlot) {
      toast.error("Please select a time slot.");
      return;
    }

    try {
      await bookMutation.mutateAsync({
        citizenName: form.citizenName.trim(),
        contactNumber: form.contactNumber.trim(),
        serviceId: BigInt(form.serviceId),
        date: form.date,
        timeSlot: form.timeSlot,
      });
      const ref = `ASK-APT-${Date.now().toString().slice(-8)}`;
      setRefId(ref);
      setSubmitted(true);
    } catch {
      toast.error("Failed to book appointment. Please try again.");
    }
  };

  if (submitted) {
    const appointmentDate = new Date(
      `${form.date}T00:00:00`,
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          <Card className="border-[oklch(0.28_0.12_255/0.3)] shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 rounded-full bg-[oklch(0.93_0.04_255)] flex items-center justify-center">
                  <CheckCircle2 className="h-9 w-9 text-[oklch(0.28_0.12_255)]" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Appointment Confirmed!
              </h2>
              <p className="text-[oklch(0.28_0.12_255)] font-semibold mb-1">
                आपकी अपॉइंटमेंट सफलतापूर्वक बुक हो गई है
              </p>
              <p className="text-muted-foreground text-sm mb-6">
                Please arrive 15 minutes before your appointment time. Bring all
                required documents.
              </p>
              <div className="bg-muted rounded-lg p-4 mb-4">
                <p className="text-xs text-muted-foreground mb-1">
                  Reference Number
                </p>
                <p className="text-xl font-bold font-mono text-foreground">
                  {refId}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-[oklch(0.93_0.04_255)] rounded-lg p-3 text-left">
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="font-semibold text-sm text-foreground">
                    {appointmentDate}
                  </p>
                </div>
                <div className="bg-[oklch(0.96_0.025_50)] rounded-lg p-3 text-left">
                  <p className="text-xs text-muted-foreground">Time</p>
                  <p className="font-semibold text-sm text-foreground">
                    {form.timeSlot}
                  </p>
                </div>
                {selectedService && (
                  <div className="col-span-2 bg-muted rounded-lg p-3 text-left">
                    <p className="text-xs text-muted-foreground">Service</p>
                    <p className="font-semibold text-sm text-foreground">
                      {selectedService.name}
                    </p>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  className="w-full bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      citizenName: "",
                      contactNumber: "",
                      serviceId: "",
                      date: "",
                      timeSlot: "",
                    });
                  }}
                >
                  Book Another Appointment
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => onNavigate("home")}
                >
                  Back to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-[oklch(0.19_0.06_255)] text-white px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-1 text-white/60 hover:text-white text-sm mb-4 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Home
          </button>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[oklch(0.72_0.18_48/0.2)] flex items-center justify-center">
              <CalendarDays className="h-5 w-5 text-[oklch(0.85_0.08_48)]" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Book Appointment</h1>
              <p className="text-white/60 text-sm">अपॉइंटमेंट बुक करें</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold text-foreground">
                Appointment Details
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Book a slot to visit the center. Appointments are available
                Monday–Saturday.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="citizenName">
                      Full Name{" "}
                      <span className="text-[oklch(0.72_0.18_48)]">*</span>
                    </Label>
                    <Input
                      id="citizenName"
                      placeholder="Enter your full name"
                      value={form.citizenName}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, citizenName: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contactNumber">
                      Mobile Number{" "}
                      <span className="text-[oklch(0.72_0.18_48)]">*</span>
                    </Label>
                    <Input
                      id="contactNumber"
                      placeholder="10-digit mobile number"
                      value={form.contactNumber}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          contactNumber: e.target.value,
                        }))
                      }
                      maxLength={10}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="service">
                    Select Service{" "}
                    <span className="text-[oklch(0.72_0.18_48)]">*</span>
                  </Label>
                  <Select
                    value={form.serviceId}
                    onValueChange={(v) =>
                      setForm((f) => ({ ...f, serviceId: v }))
                    }
                  >
                    <SelectTrigger id="service">
                      <SelectValue placeholder="Choose a government service" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeServices.map((s) => (
                        <SelectItem key={String(s.id)} value={String(s.id)}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="date">
                      Appointment Date{" "}
                      <span className="text-[oklch(0.72_0.18_48)]">*</span>
                    </Label>
                    <Input
                      id="date"
                      type="date"
                      min={minDate}
                      max={maxDateStr}
                      value={form.date}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, date: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="timeSlot">
                      Time Slot{" "}
                      <span className="text-[oklch(0.72_0.18_48)]">*</span>
                    </Label>
                    <Select
                      value={form.timeSlot}
                      onValueChange={(v) =>
                        setForm((f) => ({ ...f, timeSlot: v }))
                      }
                    >
                      <SelectTrigger id="timeSlot">
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_SLOTS.map((slot) => (
                          <SelectItem key={slot} value={slot}>
                            {slot}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {selectedService && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="bg-[oklch(0.93_0.04_255/0.5)] rounded-lg p-4 text-sm"
                  >
                    <p className="font-medium text-foreground mb-1">
                      {selectedService.name}
                    </p>
                    {selectedService.documentsRequired.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-foreground mb-1">
                          Please bring these documents:
                        </p>
                        <ul className="list-disc list-inside space-y-0.5">
                          {selectedService.documentsRequired.map((doc) => (
                            <li
                              key={doc}
                              className="text-xs text-muted-foreground"
                            >
                              {doc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                )}

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white font-semibold py-5 text-base"
                    disabled={bookMutation.isPending}
                  >
                    {bookMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Booking...
                      </>
                    ) : (
                      <>
                        <CalendarDays className="mr-2 h-4 w-4" />
                        Confirm Appointment
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

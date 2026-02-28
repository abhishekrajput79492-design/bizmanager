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
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, ChevronLeft, FileText, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useServices, useSubmitServiceRequest } from "../hooks/useQueries";

interface SubmitRequestProps {
  onNavigate: (page: string) => void;
}

export default function SubmitRequest({ onNavigate }: SubmitRequestProps) {
  const { data: services = [] } = useServices();
  const submitMutation = useSubmitServiceRequest();

  const [form, setForm] = useState({
    citizenName: "",
    contactNumber: "",
    serviceId: "",
    description: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [refId, setRefId] = useState("");

  const activeServices = services.filter((s) => s.isActive);
  const selectedService = activeServices.find(
    (s) => String(s.id) === form.serviceId,
  );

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
    if (!form.description.trim()) {
      toast.error("Please provide a description/purpose.");
      return;
    }

    try {
      await submitMutation.mutateAsync({
        citizenName: form.citizenName.trim(),
        contactNumber: form.contactNumber.trim(),
        serviceId: BigInt(form.serviceId),
        description: form.description.trim(),
      });
      const ref = `ASK-REQ-${Date.now().toString().slice(-8)}`;
      setRefId(ref);
      setSubmitted(true);
    } catch {
      toast.error("Failed to submit request. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          <Card className="border-[oklch(0.55_0.16_155/0.3)] shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 rounded-full bg-[oklch(0.92_0.05_155)] flex items-center justify-center">
                  <CheckCircle2 className="h-9 w-9 text-[oklch(0.48_0.15_155)]" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Request Submitted!
              </h2>
              <p className="text-[oklch(0.48_0.15_155)] font-semibold mb-1">
                आपका अनुरोध सफलतापूर्वक दर्ज किया गया है
              </p>
              <p className="text-muted-foreground text-sm mb-6">
                Your service request has been successfully submitted. You will
                be notified on your contact number about the status.
              </p>
              <div className="bg-muted rounded-lg p-4 mb-6">
                <p className="text-xs text-muted-foreground mb-1">
                  Reference Number
                </p>
                <p className="text-xl font-bold font-mono text-foreground">
                  {refId}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Please note this for tracking
                </p>
              </div>
              {selectedService && (
                <div className="bg-[oklch(0.96_0.025_50)] rounded-lg p-3 mb-6 text-left">
                  <p className="text-xs text-muted-foreground">Service</p>
                  <p className="font-medium text-sm text-foreground">
                    {selectedService.name}
                  </p>
                </div>
              )}
              <div className="flex flex-col gap-2">
                <Button
                  className="w-full bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      citizenName: "",
                      contactNumber: "",
                      serviceId: "",
                      description: "",
                    });
                  }}
                >
                  Submit Another Request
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
              <FileText className="h-5 w-5 text-[oklch(0.85_0.08_48)]" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Submit Service Request</h1>
              <p className="text-white/60 text-sm">सेवा अनुरोध दर्ज करें</p>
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
                Citizen Details & Service Selection
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                All fields marked are required. Please provide accurate
                information.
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
                          {s.name} —{" "}
                          {Number(s.fee) === 0 ? "Free" : `₹${Number(s.fee)}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedService && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="bg-[oklch(0.96_0.01_260)] rounded-lg p-4 text-sm space-y-2"
                  >
                    <p className="font-medium text-foreground">
                      {selectedService.name}
                    </p>
                    <p className="text-muted-foreground">
                      {selectedService.description}
                    </p>
                    {selectedService.documentsRequired.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-foreground mt-2 mb-1">
                          Documents Required:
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
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-xs text-muted-foreground">
                        Fee:
                      </span>
                      <span className="text-xs font-semibold text-foreground">
                        {Number(selectedService.fee) === 0
                          ? "Free of cost"
                          : `₹${Number(selectedService.fee)}`}
                      </span>
                    </div>
                  </motion.div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="description">
                    Purpose / Description{" "}
                    <span className="text-[oklch(0.72_0.18_48)]">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Briefly describe your request and purpose..."
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    rows={4}
                    required
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white font-semibold py-5 text-base"
                    disabled={submitMutation.isPending}
                  >
                    {submitMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <FileText className="mr-2 h-4 w-4" />
                        Submit Request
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

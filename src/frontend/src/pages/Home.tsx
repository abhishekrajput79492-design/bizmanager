import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  Phone,
  Star,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useAllNotices, useServices, useStats } from "../hooks/useQueries";

const SERVICE_CATEGORY_ICONS: Record<string, string> = {
  "Civil Registration": "📄",
  Revenue: "🏛️",
  "Social Welfare": "❤️",
  Transport: "🚗",
  Education: "🎓",
  Agriculture: "🌾",
  Health: "🏥",
  default: "📋",
};

interface HomeProps {
  onNavigate: (page: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const { data: services = [], isLoading: servicesLoading } = useServices();
  const { data: notices = [], isLoading: noticesLoading } = useAllNotices();
  const { data: stats } = useStats();

  const activeServices = services.filter((s) => s.isActive);
  const activeNotices = notices.filter((n) => n.isActive);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[oklch(0.19_0.06_255)] via-[oklch(0.22_0.08_255)] to-[oklch(0.15_0.08_255)] text-white">
        {/* Decorative elements */}
        <div className="absolute inset-0 dot-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[oklch(0.72_0.18_48/0.08)] blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[oklch(0.48_0.15_155/0.06)] blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="flex justify-center mb-6">
              <img
                src="/assets/generated/ask-logo-transparent.dim_120x120.png"
                alt="Atal Seva Kendra Logo"
                className="h-20 w-20 object-contain"
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <h1 className="text-3xl md:text-5xl font-bold mb-2 text-white">
                अटल सेवा केंद्र
              </h1>
              <p className="text-lg md:text-2xl font-medium text-[oklch(0.85_0.08_48)] mb-1">
                Atal Seva Kendra
              </p>
              <p className="text-sm md:text-base text-white/60 font-medium tracking-widest uppercase mb-6">
                सरकार आपके द्वार · Sarkar Aapke Dwar
              </p>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-base md:text-lg text-white/75 max-w-2xl mx-auto mb-10"
            >
              Your single-window facilitation center for all government
              services. Apply online, track status, and book appointments — all
              in one place.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="flex flex-col sm:flex-row gap-3 justify-center"
            >
              <Button
                size="lg"
                className="bg-[oklch(0.72_0.18_48)] hover:bg-[oklch(0.65_0.2_48)] text-white font-semibold px-8 py-3 text-base shadow-lg"
                onClick={() => onNavigate("submit-request")}
              >
                <FileText className="mr-2 h-5 w-5" />
                Submit Service Request
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 font-semibold px-8 py-3 text-base backdrop-blur-sm"
                onClick={() => onNavigate("book-appointment")}
              >
                <CalendarDays className="mr-2 h-5 w-5" />
                Book Appointment
              </Button>
            </motion.div>
          </motion.div>

          {/* Stats Bar */}
          {stats && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {[
                {
                  label: "Total Services",
                  value: activeServices.length,
                  icon: Star,
                },
                {
                  label: "Completed",
                  value: Number(stats.completedRequests),
                  icon: CheckCircle2,
                },
                {
                  label: "In Progress",
                  value: Number(stats.inProgressRequests),
                  icon: Clock,
                },
                {
                  label: "Appointments",
                  value: Number(stats.scheduledAppointments),
                  icon: Users,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="text-center bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                >
                  <stat.icon className="h-5 w-5 mx-auto mb-2 text-[oklch(0.85_0.08_48)]" />
                  <div className="text-2xl font-bold text-white">
                    {stat.value}
                  </div>
                  <div className="text-xs text-white/60 mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Notices Marquee */}
      {(noticesLoading || activeNotices.length > 0) && (
        <section className="bg-[oklch(0.72_0.18_48)] text-white">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <Bell className="h-4 w-4" />
              <span className="text-sm font-bold tracking-wide uppercase">
                Notice
              </span>
              <div className="w-px h-4 bg-white/40" />
            </div>
            {noticesLoading ? (
              <Skeleton className="h-4 w-64 bg-white/20" />
            ) : (
              <div className="overflow-hidden flex-1">
                <div className="flex gap-12 animate-[marquee_30s_linear_infinite]">
                  {[...activeNotices, ...activeNotices].map((notice, i) => (
                    <span
                      key={`${String(notice.id)}-${i}`}
                      className="text-sm whitespace-nowrap"
                    >
                      🔔 {notice.title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Services Grid */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                Our Services
              </h2>
              <p className="text-muted-foreground mt-1">
                हमारी सेवाएं — Apply for any government service below
              </p>
            </div>
            <Badge
              variant="secondary"
              className="bg-[oklch(0.96_0.025_50)] text-[oklch(0.45_0.14_50)] border-[oklch(0.85_0.08_50)] font-medium"
            >
              {activeServices.length} Active Services
            </Badge>
          </div>

          {servicesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }, (_, i) => i).map((i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))}
            </div>
          ) : activeServices.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg">No services available at the moment.</p>
              <p className="text-sm">Please check back soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeServices.map((service, i) => (
                <motion.div
                  key={String(service.id)}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                >
                  <Card className="group card-lift border-border hover:border-[oklch(0.72_0.18_48/0.4)] h-full">
                    <CardContent className="p-5 flex flex-col h-full">
                      <div className="flex items-start justify-between mb-3">
                        <span className="text-3xl">
                          {SERVICE_CATEGORY_ICONS[service.category] ??
                            SERVICE_CATEGORY_ICONS.default}
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-xs bg-muted text-muted-foreground"
                        >
                          {service.category}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-foreground mb-2 text-base leading-snug">
                        {service.name}
                      </h3>
                      <p className="text-sm text-muted-foreground flex-1 mb-4 line-clamp-2">
                        {service.description}
                      </p>
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-semibold text-foreground">
                            {Number(service.fee) === 0
                              ? "Free"
                              : `₹${Number(service.fee)}`}
                          </span>
                          {Number(service.fee) === 0 && (
                            <Badge className="text-xs bg-[oklch(0.92_0.05_155)] text-[oklch(0.35_0.12_155)] border-0 ml-1">
                              Free
                            </Badge>
                          )}
                        </div>
                        <Button
                          size="sm"
                          className="bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white text-xs group-hover:bg-[oklch(0.72_0.18_48)] transition-colors"
                          onClick={() => onNavigate("submit-request")}
                        >
                          Apply Now
                          <ChevronRight className="ml-1 h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </section>

      {/* Notices Section */}
      {activeNotices.length > 0 && (
        <section className="bg-[oklch(0.96_0.01_260)] py-16">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                Announcements
              </h2>
              <p className="text-muted-foreground mb-8">
                सूचनाएं — Latest notices from Atal Seva Kendra
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeNotices.slice(0, 3).map((notice, i) => (
                  <motion.div
                    key={String(notice.id)}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.4 }}
                  >
                    <Card className="border-l-4 border-l-[oklch(0.72_0.18_48)] h-full">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                          <Bell className="h-4 w-4 text-[oklch(0.72_0.18_48)]" />
                          <Badge className="text-xs bg-[oklch(0.92_0.06_55)] text-[oklch(0.45_0.14_50)] border-0">
                            Notice
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-foreground mb-2 leading-snug">
                          {notice.title}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {notice.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-3">
                          {new Date(
                            Number(notice.postedAt) / 1_000_000,
                          ).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            How It Works
          </h2>
          <p className="text-muted-foreground">
            कैसे काम करता है — Simple 3-step process
          </p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Choose a Service",
              desc: "Browse available government services and select the one you need.",
              icon: "📋",
            },
            {
              step: "02",
              title: "Submit Request",
              desc: "Fill in your details and submit a service request or book an appointment.",
              icon: "✍️",
            },
            {
              step: "03",
              title: "Track & Collect",
              desc: "Visit the center on your appointment date to complete the process.",
              icon: "✅",
            },
          ].map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.4 }}
              className="text-center"
            >
              <div className="relative inline-flex items-center justify-center mb-4">
                <div className="text-5xl">{item.icon}</div>
                <span className="absolute -top-1 -right-1 text-xs font-bold text-[oklch(0.72_0.18_48)] bg-[oklch(0.96_0.025_50)] rounded-full w-6 h-6 flex items-center justify-center border border-[oklch(0.85_0.08_50)]">
                  {item.step}
                </span>
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Contact Info */}
      <section className="bg-[oklch(0.19_0.06_255)] text-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-xl font-bold mb-1">Visit Us</h2>
              <p className="text-white/60 text-sm mb-4">
                हमसे मिलें — Center timings & location
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[oklch(0.72_0.18_48)] mt-1 shrink-0" />
                  <p className="text-sm text-white/75">
                    Atal Seva Kendra, Block Office Campus, District Headquarters
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-[oklch(0.72_0.18_48)] shrink-0" />
                  <p className="text-sm text-white/75">
                    Monday–Saturday: 9:00 AM – 5:00 PM
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[oklch(0.72_0.18_48)] shrink-0" />
                  <p className="text-sm text-white/75">
                    Helpline: 1800-XXX-XXXX (Toll Free)
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                className="bg-[oklch(0.72_0.18_48)] hover:bg-[oklch(0.65_0.2_48)] text-white font-semibold flex-1"
                onClick={() => onNavigate("submit-request")}
              >
                <FileText className="mr-2 h-4 w-4" />
                Submit Request
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 flex-1"
                onClick={() => onNavigate("book-appointment")}
              >
                <CalendarDays className="mr-2 h-4 w-4" />
                Book Appointment
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

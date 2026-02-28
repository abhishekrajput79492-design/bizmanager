import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useActor } from "./useActor";

const SAMPLE_SERVICES = [
  {
    name: "Birth Certificate",
    description:
      "Apply for a new birth certificate or obtain a certified copy for newborns and citizens born within the district.",
    category: "Civil Registration",
    fee: BigInt(50),
    documents: [
      "Hospital birth record",
      "Parent Aadhaar card",
      "Parent marriage certificate",
    ],
  },
  {
    name: "Income Certificate",
    description:
      "Government-issued certificate verifying annual income of the applicant for scholarship, loan, and welfare schemes.",
    category: "Revenue",
    fee: BigInt(30),
    documents: [
      "Aadhaar card",
      "Ration card",
      "Salary slip or self-declaration",
    ],
  },
  {
    name: "Domicile Certificate",
    description:
      "Certificate confirming permanent residency in the state for employment, education, and government scheme benefits.",
    category: "Revenue",
    fee: BigInt(30),
    documents: ["Aadhaar card", "Voter ID", "Utility bill (electricity/water)"],
  },
  {
    name: "Caste Certificate",
    description:
      "Issuance of SC/ST/OBC caste certificate for availing government reservations and social welfare benefits.",
    category: "Social Welfare",
    fee: BigInt(0),
    documents: [
      "Aadhaar card",
      "Ration card",
      "Parent caste certificate (if available)",
    ],
  },
  {
    name: "Pension Enrollment",
    description:
      "Registration for old-age, widow, and disability pension under central and state government schemes.",
    category: "Social Welfare",
    fee: BigInt(0),
    documents: [
      "Aadhaar card",
      "Bank passbook",
      "Age proof",
      "Disability certificate (for disability pension)",
    ],
  },
  {
    name: "Driving License Application",
    description:
      "Apply for a new learner's license or permanent driving license for two-wheelers and four-wheelers.",
    category: "Transport",
    fee: BigInt(200),
    documents: [
      "Aadhaar card",
      "Passport-size photograph",
      "Medical fitness certificate",
      "Address proof",
    ],
  },
];

const SAMPLE_NOTICES = [
  {
    title: "Ayushman Bharat Camp – Free Health Check-up",
    content:
      "A free health check-up camp under Ayushman Bharat PM-JAY scheme will be organized at Atal Seva Kendra on 15th March 2026. All BPL families are encouraged to attend. Registration open at the center from 9 AM to 5 PM.",
  },
  {
    title: "Extended Hours for Election Voter ID Applications",
    content:
      "In view of upcoming elections, the center will remain open from 8 AM to 8 PM on all working days till 31st March 2026 for Voter ID enrollment and corrections. Citizens may also apply online at voterportal.eci.gov.in.",
  },
  {
    title: "PM Kisan Samman Nidhi – Correction Drive",
    content:
      "Farmers who have discrepancies in their PM-Kisan beneficiary records are requested to visit the center with Aadhaar card and bank passbook for correction before 20th March 2026.",
  },
];

export function useSeedData() {
  const { actor, isFetching } = useActor();
  const seededRef = useRef(false);
  const qc = useQueryClient();

  useEffect(() => {
    if (!actor || isFetching || seededRef.current) return;

    async function seed() {
      if (!actor) return;
      seededRef.current = true;
      try {
        const [services, notices] = await Promise.all([
          actor.getServices(),
          actor.getAllNotices(),
        ]);

        const promises: Promise<unknown>[] = [];

        if (services.length === 0) {
          for (const s of SAMPLE_SERVICES) {
            promises.push(
              actor.addService(
                s.name,
                s.description,
                s.category,
                s.fee,
                s.documents,
              ),
            );
          }
        }

        if (notices.length === 0) {
          for (const n of SAMPLE_NOTICES) {
            promises.push(actor.addNotice(n.title, n.content));
          }
        }

        await Promise.all(promises);

        qc.invalidateQueries({ queryKey: ["services"] });
        qc.invalidateQueries({ queryKey: ["notices"] });
        qc.invalidateQueries({ queryKey: ["stats"] });
      } catch (err) {
        console.error("Seed failed:", err);
      }
    }

    void seed();
  }, [actor, isFetching, qc]);
}

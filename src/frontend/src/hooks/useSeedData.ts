import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useActor } from "./useActor";

const SAMPLE_CUSTOMERS = [
  {
    name: "Priya Sharma",
    email: "priya@nexatech.io",
    phone: "+1 415 555 0101",
    company: "NexaTech Solutions",
  },
  {
    name: "Marcus Rivera",
    email: "marcus@venturepeak.com",
    phone: "+1 628 555 0233",
    company: "VenturePeak Capital",
  },
  {
    name: "Elena Petrova",
    email: "elena@artisancraft.co",
    phone: "+1 212 555 0189",
    company: "Artisan Craft Co.",
  },
  {
    name: "James O'Brien",
    email: "james@meridiangroup.biz",
    phone: "+1 650 555 0347",
    company: "Meridian Group",
  },
];

const SAMPLE_INVOICES = [
  {
    title: "Q1 Software License",
    amount: 4800,
    dueDate: "2026-03-15",
    status: "paid",
  },
  {
    title: "Brand Identity Package",
    amount: 12500,
    dueDate: "2026-03-28",
    status: "unpaid",
  },
  {
    title: "Annual Support Contract",
    amount: 2400,
    dueDate: "2026-04-05",
    status: "paid",
  },
  {
    title: "Enterprise Consulting Retainer",
    amount: 8750,
    dueDate: "2026-04-20",
    status: "unpaid",
  },
];

const SAMPLE_TASKS = [
  {
    title: "Finalize Q2 budget proposal",
    description:
      "Review department submissions and consolidate into final board deck.",
    priority: "high",
    dueDate: "2026-03-10",
    status: "todo",
  },
  {
    title: "Onboard NexaTech integration",
    description: "Configure API credentials and run end-to-end smoke tests.",
    priority: "high",
    dueDate: "2026-03-12",
    status: "in-progress",
  },
  {
    title: "Update privacy policy docs",
    description: "Align with GDPR amendments and review with legal team.",
    priority: "medium",
    dueDate: "2026-03-20",
    status: "todo",
  },
  {
    title: "Redesign client portal dashboard",
    description: "Implement new navigation and analytics widgets.",
    priority: "medium",
    dueDate: "2026-03-25",
    status: "in-progress",
  },
  {
    title: "Migrate legacy customer data",
    description: "Export from old CRM, clean, and import into new system.",
    priority: "low",
    dueDate: "2026-04-01",
    status: "done",
  },
];

const SAMPLE_PRODUCTS = [
  {
    name: "Starter CRM Bundle",
    description:
      "Contact management, pipeline tracking, and email integration for teams up to 10.",
    price: 49,
    category: "Software",
  },
  {
    name: "Analytics Pro Suite",
    description:
      "Advanced reporting, custom dashboards, and data export tools for enterprise teams.",
    price: 199,
    category: "Software",
  },
  {
    name: "Team Collaboration Pack",
    description:
      "Shared workspaces, task boards, file storage, and video meeting integrations.",
    price: 89,
    category: "Productivity",
  },
  {
    name: "Priority Support Plan",
    description:
      "Dedicated support engineer, 4-hour SLA, and monthly strategy calls.",
    price: 299,
    category: "Services",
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
        const [customers, invoices, tasks, products] = await Promise.all([
          actor.listCustomers(),
          actor.listInvoices(),
          actor.listTasks(),
          actor.listProducts(),
        ]);

        const nonInvoicePromises: Promise<unknown>[] = [];

        if (customers.length === 0) {
          for (const c of SAMPLE_CUSTOMERS) {
            nonInvoicePromises.push(
              actor.createCustomer(c.name, c.email, c.phone, c.company),
            );
          }
        }

        if (products.length === 0) {
          for (const p of SAMPLE_PRODUCTS) {
            nonInvoicePromises.push(
              actor.createProduct(p.name, p.description, p.price, p.category),
            );
          }
        }

        if (tasks.length === 0) {
          for (const t of SAMPLE_TASKS) {
            nonInvoicePromises.push(
              actor
                .createTask(t.title, t.description, t.priority, t.dueDate)
                .then(async (task) => {
                  if (t.status !== "todo") {
                    await actor.updateTaskStatus(task.id, t.status);
                  }
                }),
            );
          }
        }

        await Promise.all(nonInvoicePromises);

        if (invoices.length === 0) {
          const newCustomers =
            customers.length > 0 ? customers : await actor.listCustomers();
          for (let i = 0; i < SAMPLE_INVOICES.length; i++) {
            const inv = SAMPLE_INVOICES[i];
            const customerId =
              newCustomers[i % Math.max(newCustomers.length, 1)]?.id ??
              BigInt(1);
            const created = await actor.createInvoice(
              inv.title,
              customerId,
              inv.amount,
              inv.dueDate,
            );
            if (inv.status === "paid") {
              await actor.markInvoicePaid(created.id);
            }
          }
        }

        qc.invalidateQueries({ queryKey: ["customers"] });
        qc.invalidateQueries({ queryKey: ["invoices"] });
        qc.invalidateQueries({ queryKey: ["tasks"] });
        qc.invalidateQueries({ queryKey: ["products"] });
        qc.invalidateQueries({ queryKey: ["dashboardStats"] });
      } catch (err) {
        console.error("Seed failed:", err);
      }
    }

    seed();
  }, [actor, isFetching, qc]);
}

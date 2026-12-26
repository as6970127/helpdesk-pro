import {
  CheckCircle2,
  CircleAlert,
  Clock3,
  Ticket,
  XCircle,
} from "lucide-react";

function ReportSummaryCards({ summary = {}, loading = false }) {
  const cards = [
    {
      label: "Total Tickets",
      value: summary.totalTickets ?? 0,
      icon: Ticket,
    },
    {
      label: "Open",
      value: summary.openTickets ?? 0,
      icon: CircleAlert,
    },
    {
      label: "In Progress",
      value: summary.inProgressTickets ?? 0,
      icon: Clock3,
    },
    {
      label: "Resolved",
      value: summary.resolvedTickets ?? 0,
      icon: CheckCircle2,
    },
    {
      label: "Closed",
      value: summary.closedTickets ?? 0,
      icon: XCircle,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{card.label}</p>

              <Icon size={20} className="text-slate-400" />
            </div>

            <p className="mt-3 text-2xl font-bold text-white">
              {loading ? "—" : card.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default ReportSummaryCards;

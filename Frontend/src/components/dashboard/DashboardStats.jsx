import { Ticket, Clock, CheckCircle, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import { getDashboardStats } from "../../services/dashboardService.js";
import Loader from "../common/Loader.jsx";

function DashboardStats({ refreshKey }) {
  const user = useSelector((store) => store.auth.user);

  const [stats, setStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    resolvedTickets: 0,
    totalUsers: 0,
    totalEmployees: 0,
    myOpenTickets: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await getDashboardStats();

        setStats(response.stats);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            "Unable To Load Dashboard Statistics.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [refreshKey]);

  const statItems = [
    {
      title: "Total Tickets",
      value: stats.totalTickets,
      icon: Ticket,
    },
    {
      title: "Open Tickets",
      value: stats.openTickets,
      icon: Clock,
    },
    {
      title: "Resolved Tickets",
      value: stats.resolvedTickets,
      icon: CheckCircle,
    },
  ];

  if (user?.role === "Admin") {
    statItems.push({
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
    });
  }

  if (user?.role === "Support Agent") {
    statItems.push({
      title: "Total Employees",
      value: stats.totalEmployees,
      icon: Users,
    });
  }

  if (user?.role === "Employee") {
    statItems.push({
      title: "My Open Tickets",
      value: stats.myOpenTickets,
      icon: Clock,
    });
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900">
        <Loader text="Loading dashboard statistics..." />
      </div>
    );
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statItems.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">{stat.title}</p>

                <p className="mt-2 text-2xl font-bold text-white">
                  {stat.value}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/10">
                <Icon size={22} className="text-blue-400" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DashboardStats;

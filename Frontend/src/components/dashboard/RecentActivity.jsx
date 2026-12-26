import { useEffect, useState } from "react";
import {
  Ticket,
  MessageSquare,
  UserPlus,
  CheckCircle,
  Activity,
} from "lucide-react";
import toast from "react-hot-toast";

import { getRecentActivity } from "../../services/dashboardService.js";
import Loader from "../common/Loader.jsx";
import EmptyState from "../common/EmptyState.jsx";
// import { useSelector } from "react-redux";

const activityIcons = {
  ticket: Ticket,
  comment: MessageSquare,
  user: UserPlus,
  resolved: CheckCircle,
};

const getActivityIcon = (action = "") => {
  const normalizedAction = action.toLowerCase();

  if (normalizedAction.includes("comment")) {
    return activityIcons.comment;
  }

  if (normalizedAction.includes("ticket")) {
    return activityIcons.ticket;
  }

  if (normalizedAction.includes("user")) {
    return activityIcons.user;
  }

  if (normalizedAction.includes("resolved")) {
    return activityIcons.resolved;
  }

  return Activity;
};

function RecentActivity({ refreshKey }) {
  // const currentUser = useSelector((store) => store.auth.user);

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        const response = await getRecentActivity();

        setActivities(response.activities);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load recent activity.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecentActivity();
  }, [refreshKey]);

  // const getDescription = () => {
  //   if (currentUser?.role === "Support Agent") {
  //     return "Activity from assigned and unassigned tickets";
  //   }

  //   if (currentUser?.role === "Employee") {
  //     return "Activity from your tickets";
  //   }

  //   return "Latest activity in your system";
  // };

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900">
        <Loader text="Loading recent activity..." />
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900">
      <div className="border-b border-slate-800 px-5 py-4">
        <h2 className="text-base font-semibold text-white">Recent Activity</h2>

        <p className="mt-1 text-xs text-slate-400">
          Latest activity in your system
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="p-5">
          <EmptyState
            title="No recent activity"
            message="There is no recent activity to display."
          />
        </div>
      ) : (
        <div className="custom-scrollbar h-80 overflow-y-auto divide-y divide-slate-800">
          {activities.map((activity) => {
            const Icon = getActivityIcon(activity.action);

            return (
              <div
                key={activity.id}
                className="flex items-start gap-4 px-5 py-4 transition hover:bg-slate-800/40"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
                  <Icon size={18} className="text-blue-400" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">
                    {activity.action}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {activity.description}
                  </p>

                  {activity.ticket_code && (
                    <p className="mt-1 text-xs text-slate-500">
                      {activity.ticket_code}
                      {activity.subject ? ` • ${activity.subject}` : ""}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(activity.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default RecentActivity;

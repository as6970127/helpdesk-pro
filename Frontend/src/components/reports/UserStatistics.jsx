import { UserCheck, UserCog, UserRound, UserX } from "lucide-react";

function UserStatistics({ data = {}, loading = false }) {
  const cards = [
    {
      label: "Total Users",
      value: data.totalUsers ?? 0,
      icon: UserRound,
    },
    {
      label: "Active Users",
      value: data.activeUsers ?? 0,
      icon: UserCheck,
    },
    {
      label: "Inactive Users",
      value: data.inactiveUsers ?? 0,
      icon: UserX,
    },
  ];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div>
        <h2 className="text-lg font-semibold text-white">User Statistics</h2>

        <p className="text-sm text-slate-400">
          Overview of users and their role distribution.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-800 bg-slate-950 p-4"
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

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-white">Users by Role</h3>

        <div className="mt-3 space-y-3">
          {loading ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <p className="text-sm text-slate-400">
                Loading user statistics...
              </p>
            </div>
          ) : data.usersByRole?.length === 0 ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
              <p className="text-sm text-slate-400">
                No user role data available.
              </p>
            </div>
          ) : (
            data.usersByRole?.map((item) => (
              <div
                key={item.roleId}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <UserCog size={18} className="text-slate-400" />

                  <span className="text-sm text-slate-300">{item.role}</span>
                </div>

                <span className="text-sm font-semibold text-white">
                  {item.total}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default UserStatistics;

import { Eye, Pencil, UserRoundCheck, UserRoundX } from "lucide-react";
import RoleBadge from "../common/RoleBadge";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import { useSelector } from "react-redux";
import Loader from "../common/Loader";
// import Button from "../common/Button";

const UserTable = ({
  users,
  loading = false,
  onEdit,
  onStatusChange,
  hasActiveFilters,
  currentUserId,
  onView,
  currentPage,
  limit,
}) => {
  const currentUser = useSelector((store) => store.auth.user);

  const isSupportAgent = currentUser?.role === "Support Agent";

  const startIndex = (currentPage - 1) * limit;

  if (users.length === 0) {
    return (
      <EmptyState
        title={hasActiveFilters ? "No matching users" : "No users found"}
        message={
          hasActiveFilters
            ? "Try changing your search or filters."
            : "There are no users available."
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="relative overflow-x-auto">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/70">
            <Loader text="Loading Users..." />
          </div>
        )}
        <table className="w-full text-left">
          <thead className="border-b border-slate-800">
            <tr>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                S.No.
              </th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                ID
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Name
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Email
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Role
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Status
              </th>

              <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {users.map((user, index) => {
              const isActive = Number(user.is_active) === 1;
              const isCurrentUser = Number(user.id) === Number(currentUserId);

              return (
                <tr
                  key={user.id}
                  className="transition-colors hover:bg-slate-800/40"
                >
                  <td className="px-6 py-2 text-sm text-slate-400">
                    {startIndex + index + 1}
                  </td>
                  {/* ID */}
                  <td className="px-6 py-2 text-sm text-slate-400">
                    U{String(user.id).padStart(3, "0")}
                  </td>
                  {/* Name */}
                  <td className="px-6 py-2">
                    <p className="text-sm font-medium text-white">
                      {user.full_name}
                    </p>
                  </td>
                  {/* Email */}
                  <td className="px-6 py-2 text-sm text-slate-400">
                    {user.email}
                  </td>
                  {/* Role */}
                  <td className="px-6 py-2">
                    <RoleBadge role={user.role} />
                  </td>
                  {/* Status */}
                  <td className="px-6 py-2">
                    <StatusBadge status={isActive ? "Active" : "Inactive"} />
                  </td>
                  {/* Actions */}
                  <td className="px-5 py-2 text-right">
                    <div className="flex items-center justify-end ">
                      <button
                        type="button"
                        onClick={() => onView?.(user)}
                        className="inline-flex items-center justify-center rounded-lg p-2 text-slate-400 transition hover:bg-slate-700 hover:text-white"
                        title="View User"
                      >
                        <Eye size={18} />
                      </button>
                      {/* Edit */}
                      <button
                        type="button"
                        onClick={() => onEdit(user)}
                        disabled={isSupportAgent}
                        title={
                          isSupportAgent
                            ? "Support Agents cannot edit users"
                            : "Edit user"
                        }
                        aria-label={
                          isSupportAgent
                            ? "Support Agents cannot edit users"
                            : "Edit user"
                        }
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                          isSupportAgent
                            ? "cursor-not-allowed  bg-slate-900 text-slate-600 opacity-50"
                            : "  text-slate-300  hover:bg-slate-700 hover:text-white"
                        }`}
                      >
                        <Pencil
                          size={17}
                          strokeWidth={2}
                          className="shrink-0"
                        />
                      </button>

                      {/* Activate / Deactivate */}
                      <button
                        type="button"
                        onClick={() => onStatusChange(user)}
                        disabled={isCurrentUser || isSupportAgent}
                        title={
                          isSupportAgent
                            ? "Support Agents cannot change user status"
                            : isCurrentUser
                              ? "You cannot deactivate your own account"
                              : isActive
                                ? "Deactivate user"
                                : "Activate user"
                        }
                        aria-label={
                          isSupportAgent
                            ? "Support Agents cannot change user status"
                            : isCurrentUser
                              ? "You cannot change your own account status"
                              : isActive
                                ? "Deactivate user"
                                : "Activate user"
                        }
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                          isSupportAgent || isCurrentUser
                            ? "cursor-not-allowed bg-slate-900 text-slate-600 opacity-50"
                            : isActive
                              ? " text-red hover:bg-red-500"
                              : " text-green hover:bg-green-500"
                        }`}
                      >
                        {isActive ? (
                          <UserRoundCheck
                            size={17}
                            strokeWidth={2.5}
                            className="shrink-0"
                          />
                        ) : (
                          <UserRoundX
                            size={17}
                            strokeWidth={2.5}
                            className="shrink-0"
                          />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;

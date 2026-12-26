import { useSelector } from "react-redux";
import Modal from "../common/Modal.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import UserAssignedTickets from "./UserAssignedTickets.jsx";

function UserDetailsModal({ isOpen, onClose, user }) {
  const currentUser = useSelector((store) => store.auth.user);
  const isAdmin = currentUser?.role === "Admin";
  if (!user) {
    return null;
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="User Details" size="lg">
      <div className="space-y-6">
        {/* User Details */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-white">
            User Information
          </h3>

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">User ID</p>
              <p className="mt-1 text-sm font-medium text-blue-400">
                {`U${String(user.id).padStart(3, "0")}`}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Full Name</p>
              <p className="mt-1 text-sm font-medium text-white">
                {user.full_name}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="mt-1 break-all text-sm text-slate-300">
                {user.email}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Role</p>
              <p className="mt-1 text-sm text-slate-300">{user.role}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Status</p>

              <div className="mt-1">
                <StatusBadge status={user.is_active ? "Active" : "Inactive"} />
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-500">Created At</p>
              <p className="mt-1 text-sm text-slate-300">
                {user.created_at
                  ? new Date(user.created_at).toLocaleString()
                  : "-"}
              </p>
            </div>

            {user.updated_at && (
              <div>
                <p className="text-xs text-slate-500">Updated At</p>
                <p className="mt-1 text-sm text-slate-300">
                  {new Date(user.updated_at).toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Assigned Tickets */}
        {isAdmin && ( <UserAssignedTickets userId={user.id} />)}
      </div>
    </Modal>
  );
}

export default UserDetailsModal;

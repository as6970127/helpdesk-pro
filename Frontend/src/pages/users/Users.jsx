import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Plus } from "lucide-react";
import { toast } from "react-hot-toast";

import {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
} from "../../services/userService.js";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import UserTable from "../../components/users/UserTable";
import Pagination from "../../components/common/Pagination";
import UserModal from "../../components/users/UserModal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import UserFilter from "../../components/users/UserFilters.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import UserDetailsModal from "../../components/users/UserDetailsModal.jsx";

function Users() {
  const [users, setUsers] = useState([]);

  const currentUser = useSelector((store) => store.auth.user);

  const isAdmin = currentUser?.role === "Admin";

  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  const [sort, setSort] = useState("newest");

  const [role, setRole] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [userForStatusChange, setUserForStatusChange] = useState(null);

  const limit = 5;

  const hasActiveFilters = search.trim() || role || sort !== "newest";

  // Fetch users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getUsers({
        page,
        limit,
        search: debouncedSearch,
        sort,
        role,
      });

      setUsers(response.users || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, sort, role]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, [fetchUsers]);

  // Open create modal
  const handleCreate = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  // Open edit modal
  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  // Close user modal
  const handleCloseModal = () => {
    if (actionLoading) {
      return;
    }

    setIsModalOpen(false);
    setSelectedUser(null);
  };

  // Create / update user
  const handleSubmit = async (userData) => {
    try {
      setActionLoading(true);

      if (selectedUser) {
        await updateUser(selectedUser.id, userData);

        toast.success("User updated successfully.");
      } else {
        await createUser(userData);

        toast.success("User created successfully.");
      }

      setIsModalOpen(false);
      setSelectedUser(null);

      await fetchUsers();
    } catch (error) {
      const responseData = error.response?.data;

      const errorMessage =
        responseData?.errors?.[0] ||
        responseData?.message;
      toast.error(errorMessage || "Unable to save user.");
    } finally {
      setActionLoading(false);
    }
  };

  // Open status confirmation
  const handleStatusChange = (user) => {
    setUserForStatusChange(user);
    setIsConfirmOpen(true);
  };

  // Close status confirmation
  const handleCloseConfirm = () => {
    if (actionLoading) {
      return;
    }

    setIsConfirmOpen(false);
    setUserForStatusChange(null);
  };

  // Activate / deactivate user
  const handleConfirmStatusChange = async () => {
    if (!userForStatusChange) {
      return;
    }

    const newStatus = Number(userForStatusChange.is_active) === 1 ? 0 : 1;

    try {
      setActionLoading(true);

      await updateUserStatus(userForStatusChange.id, newStatus);

      toast.success(
        newStatus === 1
          ? "User activated successfully."
          : "User deactivated successfully.",
      );

      setIsConfirmOpen(false);
      setUserForStatusChange(null);

      await fetchUsers();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update user status.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  const handleClearFilters = () => {
    setSearch("");
    setRole("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Users"
        description="Manage system users, roles, and account status."
        action={
          isAdmin ? (
            <Button type="button" variant="primary" onClick={handleCreate}>
              <span className="flex items-center gap-2">
                <Plus size={18} />
                Add User
              </span>
            </Button>
          ) : null
        }
      />

      {/* Search */}
      <UserFilter
        search={search}
        role={role}
        sort={sort}
        onSearchChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
        onRoleChange={(event) => {
          setRole(event.target.value);
          setPage(1);
        }}
        onSortChange={(event) => {
          setSort(event.target.value);
          setPage(1);
        }}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
        showRoleFilter={isAdmin}
      />

      {/* Users */}
      <UserTable
        users={users}
        loading={loading}
        onEdit={isAdmin ? handleEdit : undefined}
        onView={handleViewUser}
        onStatusChange={handleStatusChange}
        hasActiveFilters={hasActiveFilters}
        currentUserId={currentUser?.id}
        currentPage={page}
        limit={limit}
      />

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      {/* Create / Edit User */}
      <UserModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        user={selectedUser}
        loading={actionLoading}
        currentUserId={currentUser?.id}
      />

      {/* User Details */}
      <UserDetailsModal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
      />

      {/* Activate / Deactivate Confirmation */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={handleCloseConfirm}
        onConfirm={handleConfirmStatusChange}
        title={
          userForStatusChange && Number(userForStatusChange.is_active) === 1
            ? "Deactivate User?"
            : "Activate User?"
        }
        message={
          userForStatusChange
            ? Number(userForStatusChange.is_active) === 1
              ? `Are you sure you want to deactivate ${userForStatusChange.full_name}?`
              : `Are you sure you want to activate ${userForStatusChange.full_name}?`
            : ""
        }
        confirmText={
          userForStatusChange && Number(userForStatusChange.is_active) === 1
            ? "Deactivate"
            : "Activate"
        }
        cancelText="Cancel"
        loading={actionLoading}
      />
    </div>
  );
}

export default Users;

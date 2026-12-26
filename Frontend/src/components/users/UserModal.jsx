import { useEffect, useState } from "react";

import Modal from "../common/Modal";
import Input from "../common/Input";
import Select from "../common/Select";
import Button from "../common/Button";

const roleOptions = [
  {
    value: "1",
    label: "Admin",
  },
  {
    value: "2",
    label: "Support Agent",
  },
  {
    value: "3",
    label: "Employee",
  },
];

const statusOptions = [
  {
    value: "1",
    label: "Active",
  },
  {
    value: "0",
    label: "Inactive",
  },
];

const UserModal = ({
  isOpen,
  onClose,
  onSubmit,
  user = null,
  loading = false,
  currentUserId,
}) => {
  const isEditMode = Boolean(user);

  const isCurrentUser = isEditMode && Number(user.id) === Number(currentUserId);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    role_id: "",
    is_active: "1",
  });

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        full_name: user.full_name || "",
        email: user.email || "",
        password: "",
        role_id: String(user.role_id || ""),
        is_active: String(Number(user.is_active)),
      });
    } else {
      setFormData({
        full_name: "",
        email: "",
        password: "",
        role_id: "",
        is_active: "1",
      });
    }
  }, [user, isOpen]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const submitData = {
      full_name: formData.full_name.trim(),
      email: formData.email.trim(),
      role_id: Number(formData.role_id),
    };

    if (isEditMode) {
      submitData.is_active = Number(formData.is_active);
    } else {
      submitData.password = formData.password;
    }

    await onSubmit(submitData);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit User" : "Create User"}
      size="md"
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-5">
          <Input
            label="Full Name"
            name="full_name"
            value={formData.full_name}
            onChange={handleChange}
            placeholder="Enter full name"
            required
            disabled={loading}
          />

          <Input
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email address"
            required
            disabled={loading}
          />

          {!isEditMode && (
            <Input
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
              disabled={loading}
            />
          )}

          <Select
            label="Role"
            name="role_id"
            value={formData.role_id}
            onChange={handleChange}
            options={roleOptions}
            placeholder="Select role"
            required
            disabled={loading || isCurrentUser}
          />

          {isEditMode && (
            <Select
              label="Status"
              name="is_active"
              value={formData.is_active}
              onChange={handleChange}
              options={statusOptions}
              placeholder="Select status"
              required
              disabled={loading || isCurrentUser}
            />
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3 border-t border-slate-800 pt-5">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button type="submit" variant="primary" loading={loading}>
            {isEditMode ? "Update User" : "Create User"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default UserModal;

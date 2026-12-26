import { useState } from "react";

import Input from "../common/Input.jsx";
import Button from "../common/Button.jsx";
import { changePassword } from "../../services/userService.js";
import { LockKeyhole } from "lucide-react";
import toast from "react-hot-toast";

function ChangePasswordForm() {
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrors({});

    if (formData.newPassword !== formData.confirmPassword) {
      setErrors({
        confirmPassword: "New passwords do not match.",
      });
      return;
    }

    try {
      setLoading(true);

      const response = await changePassword(
        formData.oldPassword,
        formData.newPassword,
        formData.confirmPassword,
      );

      toast.success(response.message);
      setFormData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      const responseData = error.response?.data;

      const errorMessage =
        responseData?.errors?.[0] ||
        responseData?.message ||
        "Failed to change password.";
      
      toast.error(errorMessage);


      if (responseData?.errors?.length > 0) {
        const validationError = responseData.errors[0];

        if (validationError.toLowerCase().includes("current password")) {
          setErrors({
            oldPassword: validationError,
          });
        } else if (validationError.toLowerCase().includes("new password")) {
          setErrors({
            newPassword: validationError,
          });
        } else if (validationError.toLowerCase().includes("confirm password")) {
          setErrors({
            confirmPassword: validationError,
          });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900">
          <LockKeyhole size={20} className="text-slate-400" />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Change Password</h3>

          <p className="mt-1 text-sm text-slate-500">
            Update your current account password.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800 bg-slate-950 p-5"
      >
        <div className="space-y-5">
          <Input
            label="Current Password"
            name="oldPassword"
            type="password"
            value={formData.oldPassword}
            onChange={handleChange}
            placeholder="Enter current password"
            error={errors.oldPassword}
            required
          />

          <Input
            label="New Password"
            name="newPassword"
            type="password"
            value={formData.newPassword}
            onChange={handleChange}
            placeholder="Enter new password"
            error={errors.newPassword}
            required
          />

          <Input
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm new password"
            error={errors.confirmPassword}
            required
          />

          <Button type="submit" loading={loading}>
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
}

export default ChangePasswordForm;

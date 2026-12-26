import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import Input from "../common/Input.jsx";
import Button from "../common/Button.jsx";
import { updateUser } from "../../redux/slices/authSlice.js";
import { updateOwnProfile } from "../../services/userService.js";

function ProfileSettings() {
  const dispatch = useDispatch();
  const user = useSelector((store) => store.auth.user);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormData({
      full_name: user?.full_name || "",
      email: user?.email || "",
    });
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.full_name.trim()) {
      toast.error("Full name is required.");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("Email is required.");
      return;
    }

    try {
      setLoading(true);

      const response = await updateOwnProfile(
        formData.full_name,
        formData.email,
      );

      dispatch(updateUser(response.user));

      toast.success(response.message);
    } catch (error) {

      const responseData = error.response?.data;

      const errorMessage =
        responseData?.errors?.[0] ||
        responseData?.message;
      toast.error(errorMessage  || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-white">Profile</h2>

        <p className="mt-1 text-sm text-slate-400">
          View and manage your profile information.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800 bg-slate-950 p-5"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input
            label="Full Name"
            name="full_name"
            value={formData.full_name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <Input
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Role
            </p>

            <p className="mt-2 text-sm text-white">{user?.role || "—"}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              User ID
            </p>

            <p className="mt-2 text-sm text-white">
              {user?.id ? `U${String(user.id).padStart(3, "0")}` : "—"}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" loading={loading}>
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}

export default ProfileSettings;

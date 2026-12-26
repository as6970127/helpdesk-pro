import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { Check } from "lucide-react";
import toast from "react-hot-toast";

import Loader from "../common/Loader.jsx";
import {
  getUserSettings,
  updateUserSettings,
} from "../../services/userService.js";

import {
  setSettings,
  updateSetting,
} from "../../redux/slices/settingsSlice.js";

function PreferencesSettings() {
  const dispatch = useDispatch();

  const reduxSettings = useSelector((store) => store.settings);

  const [settings, setSettingsState] = useState(reduxSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await getUserSettings();

        if (response.settings) {
          setSettingsState(response.settings);
          dispatch(setSettings(response.settings));
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load preferences.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [dispatch]);

  const handleToggle = async (setting) => {
    const previousSettings = {
      ...settings,
    };

    const newValue = !settings[setting];

    const updatedSettings = {
      ...settings,
      [setting]: newValue,
    };

    setSettingsState(updatedSettings);

    try {
      setSaving(true);

      const response = await updateUserSettings(updatedSettings);

      if (response.settings) {
        setSettingsState(response.settings);
        dispatch(setSettings(response.settings));
      } else {
        dispatch(
          updateSetting({
            key: setting,
            value: newValue,
          }),
        );
      }

      toast.success("Preference updated successfully.");
    } catch (error) {
      setSettingsState(previousSettings);

      toast.error(
        error.response?.data?.message || "Failed to update preference.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <Loader />
      </div>
    );
  }

  const preferenceItems = [
    {
      key: "compactMode",
      label: "Compact Mode",
      description: "Use a more compact layout throughout the application.",
    },
    {
      key: "emailNotifications",
      label: "Email Notifications",
      description:
        "Receive important account and system notifications by email.",
    },
    {
      key: "ticketNotifications",
      label: "Ticket Notifications",
      description: "Receive notifications about ticket activity and updates.",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-white">Preferences</h2>

        <p className="mt-1 text-sm text-slate-400">
          Customize your application preferences.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950">
        {preferenceItems.map((item, index) => {
          const enabled = settings[item.key];

          return (
            <div
              key={item.key}
              className={`flex items-center justify-between gap-4 p-5 ${
                index !== preferenceItems.length - 1
                  ? "border-b border-slate-800"
                  : ""
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">{item.label}</p>

                <p className="mt-1 text-xs text-slate-500">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggle(item.key)}
                disabled={saving}
                aria-pressed={enabled}
                className={`flex h-6 w-11 shrink-0 items-center rounded-full p-1 transition ${
                  enabled ? "bg-blue-600" : "bg-slate-700"
                } ${saving ? "cursor-not-allowed opacity-60" : ""}`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full bg-white transition-transform ${
                    enabled ? "translate-x-5" : "translate-x-0"
                  }`}
                >
                  {enabled && <Check size={10} className="text-blue-600" />}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PreferencesSettings;
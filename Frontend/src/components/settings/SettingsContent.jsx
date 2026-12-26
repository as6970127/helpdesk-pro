import PreferencesSettings from "./PreferencesSettings.jsx";
import ProfileSettings from "./ProfileSettings.jsx";
import SecuritySettings from "./SecuritySettings.jsx";

function SettingsContent({ activeSection }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      {activeSection === "profile" && <ProfileSettings />}

      {activeSection === "preferences" && <PreferencesSettings />}

      {activeSection === "security" && <SecuritySettings />}
    </div>
  );
}

export default SettingsContent;

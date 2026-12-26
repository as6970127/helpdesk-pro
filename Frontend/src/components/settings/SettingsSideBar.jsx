import { User, SlidersHorizontal, ShieldCheck } from "lucide-react";

function SettingsSidebar({ activeSection, onSectionChange }) {
  const sections = [
    {
      id: "profile",
      label: "Profile",
      description: "Manage your profile information.",
      icon: User,
    },
    {
      id: "preferences",
      label: "Preferences",
      description: "Customize your application preferences.",
      icon: SlidersHorizontal,
    },
    {
      id: "security",
      label: "Security",
      description: "Manage your account security.",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
      <div className="mb-3 px-3 py-2">
        <h2 className="text-sm font-semibold text-white">Settings</h2>

        <p className="mt-1 text-xs text-slate-500">
          Manage your account and preferences.
        </p>
      </div>

      <nav className="space-y-1">
        {sections.map((section) => {
          const Icon = section.icon;
          const isActive = activeSection === section.id;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSectionChange(section.id)}
              className={`flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={19} className="mt-0.5 shrink-0" />

              <div className="min-w-0">
                <p className="text-sm font-medium">{section.label}</p>

                <p
                  className={`mt-1 text-xs ${
                    isActive ? "text-blue-100" : "text-slate-500"
                  }`}
                >
                  {section.description}
                </p>
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default SettingsSidebar;

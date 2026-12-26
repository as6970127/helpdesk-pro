import { useSearchParams } from "react-router-dom";

import PageHeader from "../../components/common/PageHeader.jsx";
import SettingsSidebar from "../../components/settings/SettingsSideBar.jsx";
import SettingsContent from "../../components/settings/SettingsContent.jsx";

function Settings() {
  const [searchParams, setSearchParams] = useSearchParams();

  const section = searchParams.get("section");

  const activeSection = ["profile", "preferences", "security"].includes(section)
    ? section
    : "profile";

  const handleSectionChange = (sectionId) => {
    setSearchParams({
      section: sectionId,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account settings and preferences."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <SettingsSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
        />

        <SettingsContent activeSection={activeSection} />
      </div>
    </div>
  );
}

export default Settings;

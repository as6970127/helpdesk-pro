import { ShieldCheck } from "lucide-react";
import ChangePasswordForm from "./ChangePasswordForm";

function SecuritySettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-white">Security</h2>

        <p className="mt-1 text-sm text-slate-400">
          Manage your account security and password.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900">
            <ShieldCheck size={20} className="text-slate-400" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">
              Account Security
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Keep your account secure by regularly updating your password and
              protecting your login credentials.
            </p>
          </div>
        </div>
      </div>

      <ChangePasswordForm/>
    </div>
  );
}

export default SecuritySettings;

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Bell, Trash2, Download,
} from "lucide-react";
import toast from "react-hot-toast";

import Card from "@/components/ui/Card";
import CardHeader from "@/components/ui/CardHeader";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/common/PageHeader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import notificationService from "@/services/notification.service";
import { useApiMutation, useApiQuery } from "@/hooks/useQuery";
import authService from "@/services/auth.service";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

const SettingsPage = () => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: preferences } = useApiQuery({
    queryKey: ["doctor-notification-preferences"],
    queryFn: () => notificationService.getPreferences(),
  });

  const { mutate: updatePreferences } = useApiMutation({
    mutationFn: (payload) => notificationService.updatePreferences(payload),
    onSuccess: () => toast.success("Preferences updated"),
    successMessage: "Preferences updated",
  });

  const { mutate: deleteAccount, isPending: isDeleting } = useApiMutation({
    mutationFn: () => authService.deleteAccount(),
    onSuccess: () => { setShowDeleteConfirm(false); toast.success("Account deleted successfully"); },
    errorMessage: "Failed to delete account",
  });

  const handleDownloadData = async () => {
    try {
      const [me, prefs] = await Promise.all([
        authService.me(),
        notificationService.getPreferences().catch(() => null),
      ]);
      const payload = {
        exportedAt: new Date().toISOString(),
        profile: me?.data || me,
        notificationPreferences: prefs?.preferences || prefs || {},
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "medisync-my-data.json";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Your data has been downloaded");
    } catch {
      toast.error("Failed to download your data");
    }
  };

  const notifPrefs = preferences?.preferences || preferences || {};

  const notificationCategories = [
    { key: "appointmentReminders", label: "Appointment Reminders", description: "Get notified about upcoming appointments" },
    { key: "newPatients", label: "New Patients", description: "When new patients are assigned to you" },
    { key: "reportUpdates", label: "Report Updates", description: "When patients upload new reports" },
    { key: "prescriptionRefills", label: "Prescription Refills", description: "Alerts for prescription renewals" },
    { key: "aiInsights", label: "AI Insights", description: "Personalized AI diagnostic insights" },
    { key: "hospitalUpdates", label: "Hospital Updates", description: "Administrative and hospital notifications" },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.div variants={itemVariants}>
        <PageHeader title="Settings" description="Manage your doctor account preferences" />
      </motion.div>


      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader title="Notification Preferences" subtitle="Choose which notifications you receive" />
          <div className="space-y-3">
            {notificationCategories.map((cat) => {
              const isEnabled = notifPrefs[cat.key] !== false;
              return (
                <div key={cat.key} className="flex items-center justify-between rounded-[var(--radius-lg)] bg-[var(--surface-off)] p-4 transition-all duration-300 hover:shadow-[var(--shadow-sm)]">
                  <div className="flex items-center gap-4">
                    <div className="rounded-[var(--radius-md)] bg-[var(--primary)]/10 p-3 text-[var(--primary)]"><Bell size={20} /></div>
                    <div><p className="font-semibold text-[var(--text-primary)]">{cat.label}</p><p className="text-xs text-[var(--text-secondary)]">{cat.description}</p></div>
                  </div>
                  <button onClick={() => updatePreferences({ [cat.key]: !isEnabled })}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition-all duration-300 ${isEnabled ? "bg-[var(--primary)]" : "bg-[var(--border)]"}`}
                  ><div className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-[var(--card-foreground)] shadow transition-transform duration-300 ${isEnabled ? "translate-x-5" : ""}`} /></button>
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card variant="outline" className="border-[var(--danger)]/30">
          <CardHeader title="Danger Zone" subtitle="Irreversible actions" />
          <div className="flex flex-wrap gap-4">
            <Button variant="outline" leftIcon={<Download size={18} />} onClick={handleDownloadData}>Download My Data</Button>
            <Button variant="danger" leftIcon={<Trash2 size={18} />} onClick={() => setShowDeleteConfirm(true)}>Delete Account</Button>
          </div>
        </Card>
      </motion.div>

      <ConfirmDialog open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)}
        onConfirm={deleteAccount}
        title="Delete Account?" description="This action is permanent and cannot be undone. All your data will be deleted."
        confirmText="Delete Forever" loading={isDeleting} />
    </motion.div>
  );
};

export default SettingsPage;

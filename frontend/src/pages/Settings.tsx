import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

type Profile = {
  fullName: string;
  email: string;
};

type NotificationSettings = {
  email: boolean;
  push: boolean;
  sms: boolean;
};

type PrivacySettings = {
  retentionDays: number;
  blurFacesSharedVideo: boolean;
  entityConsentRequired: boolean;
};

type SystemSettings = {
  alertSensitivity: "low" | "medium" | "high";
  dataRetentionDays: "30" | "60" | "90";
  audioDetection: boolean;
};

export default function Settings() {
  const queryClient = useQueryClient();

  const profileQuery = useQuery<Profile>({
    queryKey: ["/settings/profile"],
    queryFn: () => apiFetch<Profile>("/settings/profile"),
  });

  const notificationsQuery = useQuery<NotificationSettings>({
    queryKey: ["/settings/notifications"],
    queryFn: () => apiFetch<NotificationSettings>("/settings/notifications"),
  });

  const privacyQuery = useQuery<PrivacySettings>({
    queryKey: ["/settings/privacy"],
    queryFn: () => apiFetch<PrivacySettings>("/settings/privacy"),
  });

  const systemQuery = useQuery<SystemSettings>({
    queryKey: ["/settings/system"],
    queryFn: () => apiFetch<SystemSettings>("/settings/system"),
  });

  const [profileForm, setProfileForm] = useState<Profile & { currentPassword: string; newPassword: string } | null>(null);
  const [notificationsForm, setNotificationsForm] = useState<NotificationSettings | null>(null);
  const [privacyForm, setPrivacyForm] = useState<PrivacySettings | null>(null);
  const [systemForm, setSystemForm] = useState<SystemSettings | null>(null);

  useEffect(() => {
    if (profileQuery.data) {
      setProfileForm((prev) => prev ?? { ...profileQuery.data, currentPassword: "", newPassword: "" });
    }
  }, [profileQuery.data]);

  useEffect(() => {
    if (notificationsQuery.data) {
      setNotificationsForm((prev) => prev ?? notificationsQuery.data);
    }
  }, [notificationsQuery.data]);

  useEffect(() => {
    if (privacyQuery.data) {
      setPrivacyForm((prev) => prev ?? privacyQuery.data);
    }
  }, [privacyQuery.data]);

  useEffect(() => {
    if (systemQuery.data) {
      setSystemForm((prev) => prev ?? systemQuery.data);
    }
  }, [systemQuery.data]);

  const profileMutation = useMutation({
    mutationFn: (payload: Profile) =>
      apiFetch<Profile>("/settings/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["/settings/profile"], updated);
      setProfileForm({ ...updated, currentPassword: "", newPassword: "" });
    },
  });

  const notificationsMutation = useMutation({
    mutationFn: (payload: NotificationSettings) =>
      apiFetch<NotificationSettings>("/settings/notifications", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["/settings/notifications"], updated);
      setNotificationsForm(updated);
    },
  });

  const privacyMutation = useMutation({
    mutationFn: (payload: PrivacySettings) =>
      apiFetch<PrivacySettings>("/settings/privacy", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["/settings/privacy"], updated);
      setPrivacyForm(updated);
    },
  });

  const systemMutation = useMutation({
    mutationFn: (payload: SystemSettings) =>
      apiFetch<SystemSettings>("/settings/system", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["/settings/system"], updated);
      setSystemForm(updated);
    },
  });

  const isLoading = useMemo(
    () =>
      profileQuery.isLoading ||
      notificationsQuery.isLoading ||
      privacyQuery.isLoading ||
      systemQuery.isLoading ||
      !profileForm ||
      !notificationsForm ||
      !privacyForm ||
      !systemForm,
    [
      profileQuery.isLoading,
      notificationsQuery.isLoading,
      privacyQuery.isLoading,
      systemQuery.isLoading,
      profileForm,
      notificationsForm,
      privacyForm,
      systemForm,
    ],
  );

  const isError = useMemo(
    () => profileQuery.isError || notificationsQuery.isError || privacyQuery.isError || systemQuery.isError,
    [profileQuery.isError, notificationsQuery.isError, privacyQuery.isError, systemQuery.isError],
  );

  const handleSaveProfile = () => {
    if (!profileForm) return;
    profileMutation.mutate({ fullName: profileForm.fullName, email: profileForm.email });
  };

  const handleSaveNotifications = () => {
    if (!notificationsForm) return;
    notificationsMutation.mutate(notificationsForm);
  };

  const handleSavePrivacy = () => {
    if (!privacyForm) return;
    privacyMutation.mutate(privacyForm);
  };

  const handleSaveSystem = () => {
    if (!systemForm) return;
    systemMutation.mutate(systemForm);
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card className="p-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading settings...
        </Card>
      </div>
    );
  }

  if (isError || !profileForm || !notificationsForm || !privacyForm || !systemForm) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card className="p-6 text-sm text-red-600">Failed to load settings.</Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile" data-testid="tab-profile">
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            Notifications
          </TabsTrigger>
          <TabsTrigger value="privacy" data-testid="tab-privacy">
            Privacy & Retention
          </TabsTrigger>
          <TabsTrigger value="system" data-testid="tab-system">
            System Preferences
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4 mt-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Profile Information</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  data-testid="input-full-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={profileForm.currentPassword}
                  onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                  placeholder="Enter current password"
                  data-testid="input-current-password"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={profileForm.newPassword}
                  onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                  placeholder="Enter new password"
                  data-testid="input-new-password"
                />
              </div>
              <Button
                onClick={handleSaveProfile}
                data-testid="button-save-profile"
                disabled={profileMutation.isPending}
              >
                {profileMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4 mt-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Notification Preferences</h2>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-alerts" className="text-base">
                    Email Alerts
                  </Label>
                  <p className="text-sm text-muted-foreground">Receive alerts via email</p>
                </div>
                <Switch
                  id="email-alerts"
                  checked={notificationsForm.email}
                  onCheckedChange={(checked) => setNotificationsForm({ ...notificationsForm, email: checked })}
                  data-testid="toggle-email"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="push-alerts" className="text-base">
                    Push Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">Receive push notifications on your device</p>
                </div>
                <Switch
                  id="push-alerts"
                  checked={notificationsForm.push}
                  onCheckedChange={(checked) => setNotificationsForm({ ...notificationsForm, push: checked })}
                  data-testid="toggle-push"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="sms-alerts" className="text-base">
                    SMS Alerts
                  </Label>
                  <p className="text-sm text-muted-foreground">Receive alerts via text message</p>
                </div>
                <Switch
                  id="sms-alerts"
                  checked={notificationsForm.sms}
                  onCheckedChange={(checked) => setNotificationsForm({ ...notificationsForm, sms: checked })}
                  data-testid="toggle-sms"
                />
              </div>
            </div>
            <div className="pt-4 border-t">
              <Button
                variant="outline"
                onClick={handleSaveNotifications}
                data-testid="button-save-notifications"
                disabled={notificationsMutation.isPending}
              >
                {notificationsMutation.isPending ? "Saving..." : "Save Preferences"}
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-4 mt-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Privacy & Retention</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="retention-period">Data Retention Period</Label>
                <Select
                  value={String(privacyForm.retentionDays)}
                  onValueChange={(value) => setPrivacyForm({ ...privacyForm, retentionDays: Number(value) })}
                >
                  <SelectTrigger id="retention-period" data-testid="select-retention-period">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  Footage and incidents older than this will be automatically deleted
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Blur Faces for Shared Video</Label>
                  <p className="text-sm text-muted-foreground">Automatically blur faces in community-shared feeds</p>
                </div>
                <Switch
                  checked={privacyForm.blurFacesSharedVideo}
                  onCheckedChange={(checked) => setPrivacyForm({ ...privacyForm, blurFacesSharedVideo: checked })}
                  data-testid="toggle-blur-faces"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Entity Consent Management</Label>
                  <p className="text-sm text-muted-foreground">Require consent before storing entity images</p>
                </div>
                <Switch
                  checked={privacyForm.entityConsentRequired}
                  onCheckedChange={(checked) => setPrivacyForm({ ...privacyForm, entityConsentRequired: checked })}
                  data-testid="toggle-consent"
                />
              </div>
              <div className="pt-4 border-t flex items-center justify-between">
                <Button variant="outline" data-testid="button-download-data">
                  Download My Data
                </Button>
                <Button
                  onClick={handleSavePrivacy}
                  data-testid="button-save-privacy"
                  disabled={privacyMutation.isPending}
                >
                  {privacyMutation.isPending ? "Saving..." : "Save Privacy Settings"}
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-4 mt-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">System Preferences</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="sensitivity">Alert Sensitivity</Label>
                <Select
                  value={systemForm.alertSensitivity}
                  onValueChange={(value) =>
                    setSystemForm({ ...systemForm, alertSensitivity: value as SystemSettings["alertSensitivity"] })
                  }
                >
                  <SelectTrigger id="sensitivity" data-testid="select-sensitivity">
                    <SelectValue placeholder="Select sensitivity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="retention">Data Retention</Label>
                <Select
                  value={systemForm.dataRetentionDays}
                  onValueChange={(value) =>
                    setSystemForm({ ...systemForm, dataRetentionDays: value as SystemSettings["dataRetentionDays"] })
                  }
                >
                  <SelectTrigger id="retention" data-testid="select-retention">
                    <SelectValue placeholder="Select retention period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="audio-detection" className="text-base">
                    Enable Audio Detection
                  </Label>
                  <p className="text-sm text-muted-foreground">Detect anomalies using audio analysis</p>
                </div>
                <Switch
                  id="audio-detection"
                  checked={systemForm.audioDetection}
                  onCheckedChange={(checked) => setSystemForm({ ...systemForm, audioDetection: checked })}
                  data-testid="toggle-audio"
                />
              </div>
            </div>
            <div className="pt-4 border-t text-right">
              <Button
                onClick={handleSaveSystem}
                data-testid="button-save-system"
                disabled={systemMutation.isPending}
              >
                {systemMutation.isPending ? "Saving..." : "Save System Preferences"}
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

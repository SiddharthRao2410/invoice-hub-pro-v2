import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileSettings } from "@/components/settings/ProfileSettings";
import { BusinessSettings } from "@/components/settings/BusinessSettings";
import { BillingSettings } from "@/components/settings/BillingSettings";
import { NotificationSettings } from "@/components/settings/NotificationSettings";
import { SecuritySettings } from "@/components/settings/SecuritySettings";
import { User, Bell, CreditCard, Shield, Building2 } from "lucide-react";

export default function Settings() {
    return (
        <DashboardLayout title="Settings">
            <div className="max-w-6xl space-y-8 animate-fade-in">
                <div className="flex flex-col gap-2">
                    <h2 className="text-3xl font-bold tracking-tight">Account Settings</h2>
                    <p className="text-muted-foreground">
                        Manage your account settings, business details, and preferences.
                    </p>
                </div>

                <Tabs defaultValue="business" className="flex flex-col lg:flex-row gap-8">
                    <TabsList className="flex lg:flex-col h-auto bg-transparent lg:w-48 lg:-ml-4 gap-2 justify-start items-start p-0">
                        <TabsTrigger
                            value="business"
                            className="w-full justify-start gap-2 px-4 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted/50 transition-colors"
                        >
                            <Building2 className="h-4 w-4" />
                            Business
                        </TabsTrigger>
                        <TabsTrigger
                            value="profile"
                            className="w-full justify-start gap-2 px-4 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted/50 transition-colors"
                        >
                            <User className="h-4 w-4" />
                            Profile
                        </TabsTrigger>
                        <TabsTrigger
                            value="notifications"
                            className="w-full justify-start gap-2 px-4 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted/50 transition-colors"
                        >
                            <Bell className="h-4 w-4" />
                            Notifications
                        </TabsTrigger>
                        <TabsTrigger
                            value="billing"
                            className="w-full justify-start gap-2 px-4 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted/50 transition-colors"
                        >
                            <CreditCard className="h-4 w-4" />
                            Billing
                        </TabsTrigger>
                        <TabsTrigger
                            value="security"
                            className="w-full justify-start gap-2 px-4 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted/50 transition-colors"
                        >
                            <Shield className="h-4 w-4" />
                            Security
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex-1 bg-card rounded-2xl border border-border p-6 md:p-8 shadow-sm">
                        <TabsContent value="business" className="m-0 border-none outline-none focus-visible:ring-0">
                            <BusinessSettings />
                        </TabsContent>

                        <TabsContent value="profile" className="m-0 border-none outline-none focus-visible:ring-0">
                            <ProfileSettings />
                        </TabsContent>

                        <TabsContent value="notifications" className="m-0 border-none outline-none focus-visible:ring-0">
                            <NotificationSettings />
                        </TabsContent>

                        <TabsContent value="billing" className="m-0 border-none outline-none focus-visible:ring-0">
                            <BillingSettings />
                        </TabsContent>

                        <TabsContent value="security" className="m-0 border-none outline-none focus-visible:ring-0">
                            <SecuritySettings />
                        </TabsContent>
                    </div>
                </Tabs>
            </div>
        </DashboardLayout>
    );
}

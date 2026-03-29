import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { KeyRound, Smartphone, MonitorSmartphone, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function SecuritySettings() {
    const handlePasswordChange = (e: React.FormEvent) => {
        e.preventDefault();
        toast.success("Password updated successfully");
    };

    return (
        <div className="space-y-8 max-w-2xl">
            <div>
                <h3 className="text-lg font-medium text-foreground">Security</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your password, 2FA, and authorized devices.
                </p>
            </div>

            {/* Password Change */}
            <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <KeyRound className="h-4 w-4 text-primary" />
                    </div>
                    <h4 className="font-semibold text-foreground">Change Password</h4>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="current">Current Password</Label>
                        <Input id="current" type="password" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="new">New Password</Label>
                            <Input id="new" type="password" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirm">Confirm Password</Label>
                            <Input id="confirm" type="password" />
                        </div>
                    </div>
                    <Button type="submit" variant="secondary" className="mt-2">Update Password</Button>
                </form>
            </div>

            {/* Two-Factor Authentication */}
            <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <Smartphone className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                            <h4 className="font-semibold text-foreground">Two-Factor Auth (2FA)</h4>
                            <p className="text-sm text-muted-foreground">Add an extra layer of security to your account.</p>
                        </div>
                    </div>
                    <Switch />
                </div>
            </div>

            {/* API Keys */}
            <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h4 className="font-semibold text-foreground">API Keys</h4>
                        <p className="text-sm text-muted-foreground">Keys for n8n or custom integrations.</p>
                    </div>
                    <Button size="sm" className="gap-2">
                        <Plus className="h-4 w-4" /> Generate Key
                    </Button>
                </div>

                <div className="space-y-3 mt-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">Production Key</span>
                                <Badge variant="outline" className="text-[10px] py-0">sk_live_...4f2a</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">Created Mar 1, 2026 • Last used 2 hours ago</p>
                        </div>
                        <Button variant="ghost" size="sm" className="text-destructive">Revoke</Button>
                    </div>
                </div>
            </div>

            {/* Active Sessions */}
            <div>
                <h4 className="font-semibold text-foreground mb-4">Active Sessions</h4>
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <div className="divide-y">
                        <div className="flex items-center justify-between p-4 bg-muted/10">
                            <div className="flex items-center gap-4">
                                <MonitorSmartphone className="h-5 w-5 text-muted-foreground" />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium text-sm">Mac OS • Chrome</p>
                                        <Badge className="bg-success text-success-foreground hover:bg-success">Current</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">Bengaluru, India • IP: 103.45.XX.XX</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-4">
                                <Smartphone className="h-5 w-5 text-muted-foreground" />
                                <div>
                                    <p className="font-medium text-sm">iOS • Safari</p>
                                    <p className="text-xs text-muted-foreground">Mumbai, India • 2 days ago</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="sm" className="text-destructive h-8">Revoke</Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

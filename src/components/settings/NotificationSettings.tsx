import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

export function NotificationSettings() {
    const handleSave = () => {
        toast.success("Notification preferences updated");
    };

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h3 className="text-lg font-medium text-foreground">Notifications</h3>
                <p className="text-sm text-muted-foreground">
                    Configure how you receive alerts and reports.
                </p>
            </div>

            <div className="space-y-4">
                <h4 className="font-medium text-sm text-foreground uppercase tracking-wider">Email Notifications</h4>
                <div className="space-y-4 rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label className="text-base">Daily Summary</Label>
                            <p className="text-sm text-muted-foreground">Receive a daily digest of processed invoices.</p>
                        </div>
                        <Switch defaultChecked />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label className="text-base">Price Alerts</Label>
                            <p className="text-sm text-muted-foreground">Get notified when vendors overcharge.</p>
                        </div>
                        <Switch defaultChecked />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label className="text-base">New Features</Label>
                            <p className="text-sm text-muted-foreground">Updates about new Invoice Hub features.</p>
                        </div>
                        <Switch />
                    </div>
                </div>
            </div>

            <div className="space-y-4 pt-4">
                <h4 className="font-medium text-sm text-foreground uppercase tracking-wider">In-App Notifications</h4>
                <div className="space-y-4 rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label className="text-base">Processing Errors</Label>
                            <p className="text-sm text-muted-foreground">Alerts when AI fails to extract data.</p>
                        </div>
                        <Switch defaultChecked />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label className="text-base">Team Activity</Label>
                            <p className="text-sm text-muted-foreground">When team members upload or edit invoices.</p>
                        </div>
                        <Switch defaultChecked />
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <Button onClick={handleSave} className="px-8">Save Preferences</Button>
            </div>
        </div>
    );
}

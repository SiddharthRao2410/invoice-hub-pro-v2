import { useState } from "react";
import { Copy, User, Mail, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { getAuthState } from "@/services/auth";

export function ProfileSettings() {
    const { user } = getAuthState();
    const [name, setName] = useState(user?.name || "User");
    const [email, setEmail] = useState(user?.email || "user@example.com");

    const handleCopyId = () => {
        if (user?.id) {
            navigator.clipboard.writeText(user.id);
            toast.success("Account ID copied to clipboard");
        }
    };

    const handleSave = () => {
        toast.success("Profile updated successfully");
    };

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h3 className="text-lg font-medium text-foreground">Profile Information</h3>
                <p className="text-sm text-muted-foreground">
                    Update your account's profile information and email address.
                </p>
            </div>

            <div className="flex items-center gap-6">
                <div className="relative h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                    <User className="h-10 w-10 text-primary" />
                    <button className="absolute bottom-0 right-0 p-1.5 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors shadow-sm">
                        <Camera className="h-4 w-4" />
                    </button>
                </div>
                <div className="space-y-1">
                    <h4 className="font-medium text-foreground">Profile Picture</h4>
                    <p className="text-sm text-muted-foreground">JPG, GIF or PNG. 1MB max.</p>
                    <div className="flex gap-2 mt-2">
                        <Button variant="outline" size="sm">Upload new</Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">Remove</Button>
                    </div>
                </div>
            </div>

            <div className="grid gap-4 mt-6">
                <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="role">Role</Label>
                        <Input id="role" value="Administrator" disabled />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="timezone">Timezone</Label>
                        <Select defaultValue="asia-kolkata">
                            <SelectTrigger>
                                <SelectValue placeholder="Select timezone" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="america-new_york">Eastern Time (US & Canada)</SelectItem>
                                <SelectItem value="europe-london">London</SelectItem>
                                <SelectItem value="asia-kolkata">India Standard Time</SelectItem>
                                <SelectItem value="asia-tokyo">Tokyo</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="accountId">Account ID</Label>
                    <div className="flex">
                        <Input
                            id="accountId"
                            value={user?.id || "user_acc_12345"}
                            disabled
                            className="rounded-r-none bg-muted/50 font-mono text-sm"
                        />
                        <Button
                            variant="outline"
                            className="rounded-l-none border-l-0 px-3"
                            onClick={handleCopyId}
                            type="button"
                        >
                            <Copy className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <Button onClick={handleSave} className="px-8">Save Changes</Button>
            </div>
        </div>
    );
}

import { useState } from "react";
import { Check, CreditCard, Download, ExternalLink, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function BillingSettings() {
    const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
    const invoicesProcessed = 142;
    const planLimit = 500;
    const usagePercentage = (invoicesProcessed / planLimit) * 100;

    return (
        <div className="space-y-8 max-w-4xl">
            <div>
                <h3 className="text-lg font-medium text-foreground">Billing & Plan</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your subscription plan, payment methods, and billing history.
                </p>
            </div>

            {/* Current Plan Card */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="p-6 sm:flex sm:items-start sm:justify-between bg-primary/5 border-b">
                    <div>
                        <div className="flex items-center gap-3">
                            <h4 className="text-xl font-bold text-foreground">Pro Plan</h4>
                            <Badge className="bg-primary hover:bg-primary">Active</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            ₹2,499 / month • Renews on April 15, 2026
                        </p>
                    </div>
                    <div className="mt-4 sm:mt-0 flex flex-col sm:items-end gap-2">
                        <Button variant="outline">Cancel Subscription</Button>
                    </div>
                </div>

                <div className="p-6">
                    <h5 className="font-medium mb-4 text-sm uppercase tracking-wider text-muted-foreground">Plan Usage (Current Billing Cycle)</h5>

                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="font-medium">Invoices Processed</span>
                            <span className="text-muted-foreground">{invoicesProcessed} / {planLimit}</span>
                        </div>
                        <Progress value={usagePercentage} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-2">
                            You have used {Math.round(usagePercentage)}% of your monthly limit.
                        </p>
                    </div>

                    <div className="mt-8">
                        <Button className="w-full sm:w-auto gap-2">
                            <Zap className="h-4 w-4" />
                            Upgrade to Enterprise
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Payment Method */}
                <div className="rounded-xl border border-border bg-card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-foreground">Payment Method</h4>
                        <Button variant="ghost" size="sm" className="h-8 text-primary">Edit</Button>
                    </div>

                    <div className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30">
                        <div className="h-10 w-14 bg-white rounded flex items-center justify-center border shadow-sm">
                            <CreditCard className="h-6 w-6 text-slate-800" />
                        </div>
                        <div>
                            <p className="font-medium text-sm">Visa ending in 4242</p>
                            <p className="text-xs text-muted-foreground">Expires 12/28</p>
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-4">
                        This card will be billed for your recurring subscription.
                    </p>
                </div>

                {/* API Limit Usage */}
                <div className="rounded-xl border border-border bg-card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-foreground">API Keys Usage</h4>
                        <Button variant="ghost" size="sm" className="h-8 text-primary">Manage</Button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1.5">
                                <span>Production API</span>
                                <span className="text-muted-foreground">8.4k / 10k</span>
                            </div>
                            <Progress value={84} className="h-1.5" />
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1.5">
                                <span>Staging API</span>
                                <span className="text-muted-foreground">1.2k / 10k</span>
                            </div>
                            <Progress value={12} className="h-1.5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Billing History */}
            <div>
                <h4 className="font-semibold text-foreground mb-4">Billing History</h4>
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <div className="divide-y">
                        {[
                            { date: "Mar 15, 2026", amount: "₹2,499.00", status: "Paid", id: "INV-2026-03" },
                            { date: "Feb 15, 2026", amount: "₹2,499.00", status: "Paid", id: "INV-2026-02" },
                            { date: "Jan 15, 2026", amount: "₹2,499.00", status: "Paid", id: "INV-2026-01" },
                        ].map((invoice) => (
                            <div key={invoice.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                        <Check className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">Pro Plan - Monthly</p>
                                        <p className="text-xs text-muted-foreground">{invoice.date}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right hidden sm:block">
                                        <p className="font-medium text-sm">{invoice.amount}</p>
                                        <Badge variant="outline" className="text-[10px] mt-1 text-success border-success/20 bg-success/10">{invoice.status}</Badge>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

"use client";

import { useEffect, useState } from "react";
import { RetailerShell } from "@/components/retailer/shell";
import { FileUploadBox } from "@/components/retailer/file-upload-box";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { useApiQuery } from "@/lib/hooks/use-api-query";
import { api, ApiError } from "@/lib/api/client";
import type { RetailerSettingsProfile } from "@/types";

const TOGGLES = [
  { key: "smsOrders", label: "SMS notifications on new weaver orders received", defaultOn: true },
  { key: "weeklyLedger", label: "Weekly analytics and store sales ledger updates", defaultOn: true },
  { key: "whatsappStock", label: "Alert me on WhatsApp if a loom masterwork falls to low stock", defaultOn: false },
  { key: "reviewAlert", label: "Notify when a customer leaves a handloom review", defaultOn: true },
];

export default function RetailerSettingsPage() {
  const [toggles, setToggles] = useState(Object.fromEntries(TOGGLES.map((t) => [t.key, t.defaultOn])));
  const { toast } = useToast();

  const { data: meResponse } = useApiQuery<{ retailer: RetailerSettingsProfile }>("/retailers/me");
  const retailer = meResponse?.retailer;

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumberInput, setAccountNumberInput] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [accountType, setAccountType] = useState("savings");
  const [upi, setUpi] = useState("");
  const [payoutCycle, setPayoutCycle] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!retailer) return;
    setName(retailer.name);
    setBio(retailer.bio);
    setLogoUrl(retailer.logoUrl);
    setCoverUrl(retailer.coverUrl);
    setAccountHolderName(retailer.accountHolderName);
    setBankName(retailer.bankName);
    setIfsc(retailer.ifsc);
    setAccountType(retailer.accountType || "savings");
    setUpi(retailer.upi);
    setPayoutCycle(retailer.payoutCycle);
  }, [retailer]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch("/retailers/me", {
        name,
        bio,
        logoUrl,
        coverUrl,
        accountHolderName,
        bankName,
        ifsc,
        accountType,
        upi,
        payoutCycle,
        // Only send a new account number if the retailer actually typed one —
        // never resend the masked display value.
        ...(accountNumberInput ? { accountNumber: accountNumberInput } : {}),
      });
      setAccountNumberInput("");
      toast({ title: "Settings saved", variant: "success" });
    } catch (err) {
      toast({ title: err instanceof ApiError ? err.message : "Failed to save settings", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <RetailerShell title="Store Settings" subtitle="Manage your weaver storefront brand, payouts details, and shipping defaults.">
      <div className="mb-6 flex justify-end gap-3">
        <Button variant="secondary">Discard</Button>
        <Button onClick={handleSave} disabled={!retailer || saving}>
          {saving ? "Saving…" : "Save Settings"}
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        <section className="rounded-lg border border-cream-300 bg-white p-6">
          <p className="font-display text-xl text-ink-900">Public Storefront Profile</p>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-[200px_1fr]">
            <div>
              <Label>Store Logo</Label>
              <FileUploadBox
                label="Upload New"
                hint="Square, min 400x400"
                purpose="RETAILER_LOGO"
                initialFiles={logoUrl ? [{ url: logoUrl, name: "Store logo" }] : undefined}
                onUploaded={(files) => setLogoUrl(files[0]?.url ?? "")}
              />
            </div>
            <div>
              <Label>Cover Banner</Label>
              <FileUploadBox
                label="Replace"
                hint="1600x400 recommended"
                purpose="RETAILER_COVER"
                initialFiles={coverUrl ? [{ url: coverUrl, name: "Cover banner" }] : undefined}
                onUploaded={(files) => setCoverUrl(files[0]?.url ?? "")}
              />
            </div>
          </div>
          <div className="mt-5">
            <Label htmlFor="storefrontName">Storefront Name</Label>
            <Input id="storefrontName" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="mt-5">
            <Label htmlFor="storefrontDesc">Storefront Description</Label>
            <Textarea
              id="storefrontDesc"
              className="min-h-[100px]"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          <div className="mt-5">
            <Label htmlFor="slug">Artisan Page Slug</Label>
            <Input id="slug" value={retailer ? `kaushaya.com/boutique/${retailer.slug}` : ""} readOnly disabled />
          </div>
        </section>

        <section className="rounded-lg border border-cream-300 bg-white p-6">
          <p className="font-display text-xl text-ink-900">Bank Account &amp; Payouts Ledger</p>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="beneficiaryName">Bank Account Beneficiary Name</Label>
              <Input id="beneficiaryName" value={accountHolderName} onChange={(e) => setAccountHolderName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="bankName">Bank Name</Label>
              <Input id="bankName" value={bankName} onChange={(e) => setBankName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="acctNo">Account Number</Label>
              <Input
                id="acctNo"
                value={accountNumberInput}
                onChange={(e) => setAccountNumberInput(e.target.value)}
                placeholder={retailer?.maskedAccountNumber || "Enter account number"}
              />
            </div>
            <div>
              <Label htmlFor="ifscSettings">IFSC Code</Label>
              <Input id="ifscSettings" value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} />
            </div>
            <div>
              <Label>Account Type</Label>
              <Select value={accountType} onValueChange={setAccountType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="savings">Savings</SelectItem>
                  <SelectItem value="current">Current</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="payoutCycle">Payout Cycle</Label>
              <Input id="payoutCycle" value={payoutCycle} onChange={(e) => setPayoutCycle(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="upiId">Verified UPI ID for Fast Payouts</Label>
              <Input id="upiId" value={upi} onChange={(e) => setUpi(e.target.value)} />
            </div>
          </div>
          <div className="mt-5 rounded-md bg-cream-100 p-4 text-xs leading-relaxed text-ink-700">
            Payouts are auto-processed every Thursday for completed orders with active delivery confirmations. Subject
            to a flat 2.5% marketplace support fee.
          </div>
        </section>

        <section className="rounded-lg border border-cream-300 bg-white p-6">
          <p className="font-display text-xl text-ink-900">Shipping &amp; Fulfillment</p>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <Label>Default Courier Partner</Label>
              <Select defaultValue="india-post">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="india-post">India Post (Speed Post) &amp; Delhivery</SelectItem>
                  <SelectItem value="bluedart">Blue Dart</SelectItem>
                  <SelectItem value="dtdc">DTDC</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Loom to Courier Dispatch Delay</Label>
              <Select defaultValue="1-2">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-2">1 - 2 Business Days</SelectItem>
                  <SelectItem value="3-5">3 - 5 Business Days</SelectItem>
                  <SelectItem value="5-7">5 - 7 Business Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-cream-300 bg-white p-6">
          <p className="font-display text-xl text-ink-900">SMS &amp; Email Alert Preferences</p>
          <div className="mt-5 flex flex-col gap-5">
            {TOGGLES.map((t) => (
              <div key={t.key} className="flex items-center justify-between">
                <span className="text-sm text-ink-900">{t.label}</span>
                <Switch checked={toggles[t.key]!} onCheckedChange={() => setToggles((prev) => ({ ...prev, [t.key]: !prev[t.key] }))} label={t.label} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </RetailerShell>
  );
}

import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  Heart,
  Shield,
  ArrowLeft,
  Copy,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";

type Donation = {
  id: string;
  donor_id: string;
  beneficiary_id: string;
  amount: number;
  transaction_id: string | null;
  payment_status: "pending" | "succeeded" | "failed" | string;
  payment_method: string | null;
  message: string | null;
  anonymous: boolean | null;
  beneficiary_name: string | null;
  donor_name: string | null;
  created_at: string;
  updated_at: string;
};

const STATUS_META: Record<
  string,
  { label: string; icon: any; color: string; bg: string; description: string }
> = {
  succeeded: {
    label: "Payment Succeeded",
    icon: CheckCircle2,
    color: "text-hope-green",
    bg: "bg-hope-green/10 border-hope-green/30",
    description:
      "The amount has been securely transferred to the acceptor's verified account.",
  },
  pending: {
    label: "Payment Pending",
    icon: Clock,
    color: "text-yellow-600",
    bg: "bg-yellow-500/10 border-yellow-500/30",
    description:
      "We're processing this transaction with the payment gateway. This usually takes a few minutes.",
  },
  failed: {
    label: "Payment Failed",
    icon: XCircle,
    color: "text-destructive",
    bg: "bg-destructive/10 border-destructive/30",
    description:
      "The transaction could not be completed. No amount has been deducted; if it was, it will be auto‑refunded within 5–7 business days.",
  },
};

export const PaymentStatusPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [donation, setDonation] = useState<Donation | null>(null);
  const [donorEmail, setDonorEmail] = useState<string | null>(null);
  const [beneficiaryMeta, setBeneficiaryMeta] = useState<{
    state?: string;
    district?: string;
    occupation?: string;
  } | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }
      setCurrentUserId(user.id);

      const { data: d, error } = await supabase
        .from("donations")
        .select("*")
        .eq("id", id!)
        .maybeSingle();

      if (error || !d) {
        toast.error("Transaction not found or you don't have access to it.");
        setLoading(false);
        return;
      }
      setDonation(d as Donation);

      // Donor email is sensitive — only fetch when the viewer IS the donor
      // (RLS now restricts profiles SELECT to the owner).
      if (user.id === d.donor_id) {
        const { data: ownProfile } = await supabase
          .from("profiles")
          .select("email")
          .eq("user_id", user.id)
          .maybeSingle();
        setDonorEmail(ownProfile?.email ?? user.email ?? null);
      }

      // Beneficiary location/occupation: only the owner of the beneficiary record can read it.
      // Otherwise we rely on the snapshot `beneficiary_name` already on the donation.
      if (user.id !== d.donor_id) {
        const { data: b } = await supabase
          .from("beneficiaries")
          .select("occupation, state, district")
          .eq("id", d.beneficiary_id)
          .maybeSingle();
        if (b) setBeneficiaryMeta(b);
      }

      setLoading(false);
    };
    load();
  }, [id, navigate]);

  const copyTxn = () => {
    if (!donation?.transaction_id) return;
    navigator.clipboard.writeText(donation.transaction_id);
    toast.success("Transaction ID copied");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-20 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!donation) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <div className="container mx-auto px-4 py-20 flex-1">
          <Card className="max-w-md mx-auto text-center">
            <CardHeader>
              <CardTitle>Transaction not found</CardTitle>
              <CardDescription>
                This transaction does not exist or you don't have permission to view it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link to="/dashboard">Back to Dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const meta = STATUS_META[donation.payment_status] ?? STATUS_META.pending;
  const StatusIcon = meta.icon;
  const isDonor = currentUserId === donation.donor_id;
  const viewerRole = isDonor ? "Donor" : "Acceptor";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />

      <div className="container mx-auto px-4 py-10 flex-1">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link to="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Link>
        </Button>

        <div className="max-w-2xl mx-auto space-y-6">
          {/* Status banner */}
          <Card className={`border-2 ${meta.bg}`}>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-background flex items-center justify-center mb-2">
                <StatusIcon className={`w-10 h-10 ${meta.color}`} />
              </div>
              <CardTitle className="text-2xl">{meta.label}</CardTitle>
              <CardDescription className="text-base">{meta.description}</CardDescription>
              <div className="pt-2">
                <Badge variant="outline" className="text-xs">
                  Viewing as {viewerRole}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-4xl font-bold">
                ₹{Number(donation.amount).toLocaleString("en-IN")}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {isDonor ? "Donated by you" : "Donation received"}
              </p>
            </CardContent>
          </Card>

          {/* Transaction details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Receipt className="w-5 h-5 text-primary" />
                Transaction Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row label="Transaction ID">
                <div className="flex items-center gap-2">
                  <span className="font-mono">
                    {donation.transaction_id ?? "—"}
                  </span>
                  {donation.transaction_id && (
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={copyTxn}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </Row>
              <Separator />
              <Row label="Status">
                <Badge
                  variant="outline"
                  className={`${meta.color} border-current capitalize`}
                >
                  {donation.payment_status}
                </Badge>
              </Row>
              <Separator />
              <Row label="Payment Method">
                <span className="capitalize">
                  {donation.payment_method?.replace(/_/g, " ") ?? "—"}
                </span>
              </Row>
              <Separator />
              <Row label="Initiated On">
                {new Date(donation.created_at).toLocaleString("en-IN")}
              </Row>
              <Separator />
              <Row label="Last Updated">
                {new Date(donation.updated_at).toLocaleString("en-IN")}
              </Row>
            </CardContent>
          </Card>

          {/* Parties */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Parties</CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2 mb-2 text-trust-blue font-medium">
                  <Heart className="w-4 h-4" /> Donor
                </div>
                <p className="text-sm font-medium">
                  {donation.anonymous
                    ? "Anonymous Donor"
                    : donorProfile?.full_name ?? "—"}
                </p>
                {isDonor && donorProfile?.email && (
                  <p className="text-xs text-muted-foreground">{donorProfile.email}</p>
                )}
              </div>
              <div className="p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2 mb-2 text-hope-green font-medium">
                  <Shield className="w-4 h-4" /> Acceptor
                </div>
                <p className="text-sm font-medium">
                  {beneficiaryProfile?.full_name ?? "Verified Beneficiary"}
                </p>
                {beneficiaryProfile?.district && (
                  <p className="text-xs text-muted-foreground">
                    {beneficiaryProfile.district}, {beneficiaryProfile.state}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Message */}
          {donation.message && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Message from Donor</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm italic text-muted-foreground">
                  "{donation.message}"
                </p>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            {donation.payment_status === "failed" && isDonor && (
              <Button asChild className="flex-1">
                <Link to={`/beneficiaries`}>Retry Donation</Link>
              </Button>
            )}
            {donation.payment_status === "pending" && (
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => window.location.reload()}
              >
                Refresh Status
              </Button>
            )}
            <Button asChild variant="secondary" className="flex-1">
              <Link to="/dashboard">Go to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4">
    <span className="text-muted-foreground">{label}</span>
    <div className="text-right font-medium">{children}</div>
  </div>
);

export default PaymentStatusPage;

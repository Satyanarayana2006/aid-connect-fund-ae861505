import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { Loader2, Heart, Shield, CheckCircle2, AlertCircle, Landmark, Link2 } from "lucide-react";
import { authError, friendlyError } from "@/lib/errors";

interface AuthFormProps {
  onSuccess?: () => void;
}

type VerifyState = "idle" | "verifying" | "verified" | "failed";

export const AuthForm = ({ onSuccess }: AuthFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userType, setUserType] = useState<"donor" | "beneficiary">("donor");

  // Aadhaar verification state (beneficiary only)
  const [aadhaar, setAadhaar] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verifyState, setVerifyState] = useState<VerifyState>("idle");
  const [eligible, setEligible] = useState<null | boolean>(null);

  // Financial details (beneficiary only)
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [familySize, setFamilySize] = useState("");
  const [financialStatus, setFinancialStatus] = useState("");

  // Bank account (both donor & beneficiary)
  const [bankName, setBankName] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [bankLinking, setBankLinking] = useState(false);
  const [bankLinked, setBankLinked] = useState(false);

  const isValidAadhaar = (v: string) => /^\d{12}$/.test(v.replace(/\s/g, ""));
  const isValidIfsc = (v: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.trim().toUpperCase());
  const isValidAccount = (v: string) => /^\d{9,18}$/.test(v.trim());

  const handleConnectBank = () => {
    if (!bankName.trim() || !accountHolder.trim()) {
      toast.error("Enter your bank name and account holder name");
      return;
    }
    if (!isValidAccount(accountNumber)) {
      toast.error("Enter a valid account number (9–18 digits)");
      return;
    }
    if (!isValidIfsc(ifsc)) {
      toast.error("Enter a valid IFSC code (e.g. HDFC0001234)");
      return;
    }
    setBankLinking(true);
    setTimeout(() => {
      setBankLinking(false);
      setBankLinked(true);
      toast.success("Bank account linked successfully");
    }, 1200);
  };

  const handleSendOtp = () => {
    if (!isValidAadhaar(aadhaar)) {
      toast.error("Enter a valid 12-digit Aadhaar number");
      return;
    }
    setOtpSent(true);
    toast.success("OTP sent to the mobile linked with Aadhaar (demo: 123456)");
  };

  const handleVerifyAadhaar = () => {
    setVerifyState("verifying");
    setTimeout(() => {
      // Demo verification: OTP must be 123456
      if (otp !== "123456") {
        setVerifyState("failed");
        toast.error("Invalid OTP. Verification failed.");
        return;
      }
      setVerifyState("verified");
      toast.success("Aadhaar verified successfully");

      // Eligibility check based on financial details
      const income = Number(monthlyIncome);
      const size = Number(familySize);
      if (!income || !size) {
        setEligible(null);
        return;
      }
      const perCapita = income / size;
      const needsSupport =
        perCapita < 3000 ||
        financialStatus === "below_poverty_line" ||
        financialStatus === "low_income";
      setEligible(needsSupport);
    }, 1200);
  };

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>, mode: "signin" | "signup") => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const fullName = formData.get("fullName") as string;
    const phone = formData.get("phone") as string;

    try {
      if (mode === "signup") {
        if (!bankLinked) {
          toast.error("Please connect your bank account before signing up");
          setIsLoading(false);
          return;
        }
        if (userType === "beneficiary") {
          if (verifyState !== "verified") {
            toast.error("Please complete Aadhaar verification before signing up");
            setIsLoading(false);
            return;
          }
          if (eligible === false) {
            toast.error(
              "Based on the provided details, this family does not qualify for financial support."
            );
            setIsLoading(false);
            return;
          }
          if (!financialStatus || !monthlyIncome || !familySize) {
            toast.error("Please complete financial details");
            setIsLoading(false);
            return;
          }
        }

        const { error: signUpError, data } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) {
          toast.error(authError(signUpError));
          setIsLoading(false);
          return;
        }

        if (data.user) {
          const { error: profileError } = await supabase.from("profiles").insert({
            user_id: data.user.id,
            full_name: fullName,
            email,
            phone,
            user_type: userType,
          });
          if (profileError) {
            toast.error(friendlyError(profileError, "Could not create your profile."));
            setIsLoading(false);
            return;
          }

          if (userType === "beneficiary") {
            const address = (formData.get("address") as string) || "";
            const district = (formData.get("district") as string) || "";
            const state = (formData.get("state") as string) || "";
            const pincode = (formData.get("pincode") as string) || "";

            const { error: benError } = await supabase.from("beneficiaries").insert({
              user_id: data.user.id,
              aadhaar_number: aadhaar.replace(/\s/g, ""),
              address,
              district,
              state,
              pincode,
              family_size: Number(familySize),
              monthly_income: Number(monthlyIncome),
              financial_status: financialStatus,
              bank_account_number: accountNumber.trim(),
              ifsc_code: ifsc.trim().toUpperCase(),
              verification_status: "pending",
              verification_date: new Date().toISOString(),
            });
            if (benError) {
              toast.error(friendlyError(benError, "Could not save your verification details."));
              setIsLoading(false);
              return;
            }
          }
        }

        toast.success("Account created successfully!");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          toast.error(authError(error));
          setIsLoading(false);
          return;
        }
        toast.success("Welcome back!");
      }

      onSuccess?.();
    } catch (error: any) {
      toast.error(friendlyError(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto shadow-[var(--shadow-card)]">
      <CardHeader className="text-center space-y-2">
        <div className="w-12 h-12 mx-auto bg-gradient-to-r from-trust-blue to-hope-green rounded-full flex items-center justify-center">
          <Heart className="w-6 h-6 text-white" />
        </div>
        <CardTitle className="text-2xl">Join Our Community</CardTitle>
        <CardDescription>Help make a difference in people's lives</CardDescription>
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="signin" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="space-y-4">
            <form onSubmit={(e) => handleAuth(e, "signin")} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signin-email">Email</Label>
                <Input id="signin-email" name="email" type="email" placeholder="your@email.com" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signin-password">Password</Label>
                <Input id="signin-password" name="password" type="password" placeholder="••••••••" required />
              </div>

              <Button type="submit" className="w-full" variant="default" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="space-y-4">
            <form onSubmit={(e) => handleAuth(e, "signup")} className="space-y-4">
              <div className="space-y-4">
                <Label className="text-sm font-medium">I want to:</Label>
                <RadioGroup value={userType} onValueChange={(v) => setUserType(v as "donor" | "beneficiary")}>
                  <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                    <RadioGroupItem value="donor" id="donor" />
                    <Label htmlFor="donor" className="flex items-center gap-2 flex-1 cursor-pointer">
                      <Heart className="w-4 h-4 text-trust-blue" />
                      <div>
                        <div className="font-medium">Donate & Help Others</div>
                        <div className="text-xs text-muted-foreground">Support people in need</div>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                    <RadioGroupItem value="beneficiary" id="beneficiary" />
                    <Label htmlFor="beneficiary" className="flex items-center gap-2 flex-1 cursor-pointer">
                      <Shield className="w-4 h-4 text-hope-green" />
                      <div>
                        <div className="font-medium">Receive Support</div>
                        <div className="text-xs text-muted-foreground">Get help from the community</div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-name">Full Name</Label>
                <Input id="signup-name" name="fullName" placeholder="Your full name" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input id="signup-email" name="email" type="email" placeholder="your@email.com" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-phone">Phone Number</Label>
                <Input id="signup-phone" name="phone" type="tel" placeholder="+91 9876543210" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
              </div>

              {/* Bank Account – required for both donors and beneficiaries */}
              <div className="space-y-3 pt-2 border-t">
                <div className="flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-trust-blue" />
                  <h3 className="font-semibold text-sm">
                    {userType === "donor"
                      ? "Connect Bank Account (for donations)"
                      : "Connect Bank Account (to receive support)"}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  {userType === "donor"
                    ? "Used as your default funding source for donations."
                    : "Verified payouts will be transferred to this account."}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Bank Name</Label>
                    <Input
                      id="bankName"
                      placeholder="e.g. HDFC Bank"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      disabled={bankLinked}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountHolder">Account Holder</Label>
                    <Input
                      id="accountHolder"
                      placeholder="Name on account"
                      value={accountHolder}
                      onChange={(e) => setAccountHolder(e.target.value)}
                      disabled={bankLinked}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">Account Number</Label>
                    <Input
                      id="accountNumber"
                      inputMode="numeric"
                      placeholder="9–18 digits"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                      disabled={bankLinked}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ifsc">IFSC Code</Label>
                    <Input
                      id="ifsc"
                      placeholder="HDFC0001234"
                      value={ifsc}
                      onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                      maxLength={11}
                      disabled={bankLinked}
                      required
                    />
                  </div>
                </div>

                {!bankLinked ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full"
                    onClick={handleConnectBank}
                    disabled={bankLinking}
                  >
                    {bankLinking ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Connecting…
                      </>
                    ) : (
                      <>
                        <Link2 className="mr-2 h-4 w-4" /> Connect Bank Account
                      </>
                    )}
                  </Button>
                ) : (
                  <Alert className="border-hope-green/40">
                    <CheckCircle2 className="h-4 w-4 text-hope-green" />
                    <AlertDescription>
                      Bank account linked ({bankName} •••• {accountNumber.slice(-4)})
                    </AlertDescription>
                  </Alert>
                )}
              </div>


              {userType === "beneficiary" && (
                <div className="space-y-4 pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-hope-green" />
                    <h3 className="font-semibold text-sm">Aadhaar Verification & Financial Check</h3>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" name="address" placeholder="House no, street" required />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="district">District</Label>
                      <Input id="district" name="district" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input id="state" name="state" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input id="pincode" name="pincode" required />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="familySize">Family Size</Label>
                      <Input
                        id="familySize"
                        type="number"
                        min={1}
                        value={familySize}
                        onChange={(e) => setFamilySize(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="monthlyIncome">Monthly Income (₹)</Label>
                      <Input
                        id="monthlyIncome"
                        type="number"
                        min={0}
                        value={monthlyIncome}
                        onChange={(e) => setMonthlyIncome(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Financial Status</Label>
                    <Select value={financialStatus} onValueChange={setFinancialStatus}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="below_poverty_line">Below Poverty Line (BPL)</SelectItem>
                        <SelectItem value="low_income">Low Income</SelectItem>
                        <SelectItem value="middle_income">Middle Income</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="aadhaar">Aadhaar Number</Label>
                    <div className="flex gap-2">
                      <Input
                        id="aadhaar"
                        inputMode="numeric"
                        maxLength={12}
                        placeholder="12-digit Aadhaar"
                        value={aadhaar}
                        onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ""))}
                        disabled={otpSent}
                      />
                      <Button type="button" variant="secondary" onClick={handleSendOtp} disabled={otpSent}>
                        {otpSent ? "Sent" : "Send OTP"}
                      </Button>
                    </div>
                  </div>

                  {otpSent && verifyState !== "verified" && (
                    <div className="space-y-2">
                      <Label htmlFor="otp">Enter OTP</Label>
                      <div className="flex gap-2">
                        <Input
                          id="otp"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="6-digit OTP"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                        />
                        <Button
                          type="button"
                          onClick={handleVerifyAadhaar}
                          disabled={verifyState === "verifying" || otp.length !== 6}
                        >
                          {verifyState === "verifying" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Verify"
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  {verifyState === "verified" && (
                    <Alert className="border-hope-green/40">
                      <CheckCircle2 className="h-4 w-4 text-hope-green" />
                      <AlertDescription>
                        Aadhaar verified.
                        {eligible === true && " Eligible for financial support."}
                        {eligible === false &&
                          " Based on the income & family details, this family does not appear to need support."}
                      </AlertDescription>
                    </Alert>
                  )}

                  {verifyState === "failed" && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>Verification failed. Please try again.</AlertDescription>
                    </Alert>
                  )}
                </div>
              )}

              <Button type="submit" className="w-full" variant="default" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating Account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

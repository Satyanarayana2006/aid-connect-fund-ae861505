import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MapPin, Users, DollarSign, Heart, Loader2 } from "lucide-react";
import { RazorpayTestPanel } from "@/components/RazorpayTestPanel";

import { friendlyError } from "@/lib/errors";

interface BeneficiaryCardProps {
  beneficiary: {
    id: string;
    user_id: string;
    verification_status: string;
    financial_status: string;
    family_size: number;
    occupation?: string;
    state: string;
    district: string;
    story?: string;
    required_amount: number;
    received_amount: number;
    full_name: string;
  };
}

export const BeneficiaryCard = ({ beneficiary }: BeneficiaryCardProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [donationAmount, setDonationAmount] = useState('');
  const [message, setMessage] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const progressPercentage = beneficiary.required_amount > 0 
    ? Math.min((beneficiary.received_amount / beneficiary.required_amount) * 100, 100) 
    : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'stable': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleDonation = async () => {
    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      toast.error('Please enter a valid donation amount');
      return;
    }

    setIsLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in to make a donation');
        setIsLoading(false);
        return;
      }

      const { data: orderData, error: orderErr } = await supabase.functions.invoke(
        'create-razorpay-order',
        {
          body: {
            beneficiary_id: beneficiary.id,
            amount: parseFloat(donationAmount),
            message: message || null,
            anonymous,
          },
        }
      );

      if (orderErr || !orderData?.order_id) {
        throw new Error(orderErr?.message || orderData?.error || 'Failed to create order');
      }

      const Razorpay = (window as any).Razorpay;
      if (!Razorpay) throw new Error('Razorpay SDK not loaded');

      const rzp = new Razorpay({
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'HopeConnect',
        description: `Donation to ${beneficiary.full_name}`,
        order_id: orderData.order_id,
        prefill: { email: user.email ?? '' },
        theme: { color: '#0ea5e9' },
        handler: async (resp: any) => {
          const { error: vErr } = await supabase.functions.invoke('verify-razorpay-payment', {
            body: {
              donation_id: orderData.donation_id,
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
              status: 'succeeded',
            },
          });
          if (vErr) {
            toast.error('Verification failed');
          } else {
            toast.success('Thank you for your donation!');
          }
          setIsDialogOpen(false);
          window.location.href = `/payment/${orderData.donation_id}`;
        },
        modal: {
          ondismiss: async () => {
            await supabase.functions.invoke('verify-razorpay-payment', {
              body: { donation_id: orderData.donation_id, status: 'failed' },
            });
            toast.error('Payment cancelled');
            setIsLoading(false);
          },
        },
      });

      rzp.on('payment.failed', async (resp: any) => {
        await supabase.functions.invoke('verify-razorpay-payment', {
          body: { donation_id: orderData.donation_id, status: 'failed' },
        });
        toast.error(resp?.error?.description || 'Payment failed');
        setIsLoading(false);
      });

      rzp.open();
    } catch (error: any) {
      toast.error(friendlyError(error, 'Failed to process donation.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-hope)] transition-all duration-300 hover:scale-[1.02]">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-foreground">
              {beneficiary.full_name}
            </CardTitle>
            <CardDescription className="flex items-center gap-1 mt-1">
              <MapPin className="w-3 h-3" />
              {beneficiary.district}, {beneficiary.state}
            </CardDescription>
          </div>
          <Badge className={getStatusColor(beneficiary.financial_status)}>
            {beneficiary.financial_status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {beneficiary.story && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {beneficiary.story}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span>Family: {beneficiary.family_size}</span>
          </div>
          {beneficiary.occupation && (
            <div className="flex items-center gap-2 truncate">
              <DollarSign className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="truncate">{beneficiary.occupation}</span>
            </div>
          )}
        </div>

        {beneficiary.occupation && (
          <div className="text-sm">
            <span className="font-medium">Occupation:</span> {beneficiary.occupation}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Funding Progress</span>
            <span className="text-muted-foreground">
              ₹{beneficiary.received_amount.toLocaleString()} / ₹{beneficiary.required_amount.toLocaleString()}
            </span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
          <div className="text-xs text-muted-foreground text-right">
            {progressPercentage.toFixed(1)}% funded
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" variant="default">
              <Heart className="w-4 h-4 mr-2" />
              Help Now
            </Button>
          </DialogTrigger>
          
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Support {beneficiary.profiles.full_name}</DialogTitle>
              <DialogDescription>
                Every contribution makes a difference in their life.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <RazorpayTestPanel />
              <div className="space-y-2">
                <Label htmlFor="amount">Donation Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(e.target.value)}
                  min="1"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[500, 1000, 2500].map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    size="sm"
                    onClick={() => setDonationAmount(amount.toString())}
                    className="text-xs"
                  >
                    ₹{amount}
                  </Button>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message (Optional)</Label>
                <Textarea
                  id="message"
                  placeholder="Send words of encouragement..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="anonymous"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="rounded border-border"
                />
                <Label htmlFor="anonymous" className="text-sm">
                  Donate anonymously
                </Label>
              </div>

              <Button
                onClick={handleDonation}
                className="w-full"
                disabled={isLoading || !donationAmount}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Heart className="mr-2 h-4 w-4" />
                    Donate ₹{donationAmount || '0'}
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, Heart, TrendingUp, Users, DollarSign, Calendar, Plus } from "lucide-react";
import { toast } from "sonner";

export const DashboardPage = () => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [recentDonations, setRecentDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate('/auth');
        return;
      }

      setUser(user);

      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      setProfile(profileData);

      if (profileData?.user_type === 'donor') {
        await fetchDonorStats(user.id);
      } else if (profileData?.user_type === 'beneficiary') {
        await fetchBeneficiaryStats(user.id);
      }
    } catch (error: any) {
      toast.error('Failed to load dashboard: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDonorStats = async (userId: string) => {
    try {
      // Fetch donation stats
      const { data: donations } = await supabase
        .from('donations')
        .select(`
          *,
          beneficiaries(profiles(full_name))
        `)
        .eq('donor_id', userId)
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentDonations(donations || []);

      // Calculate stats
      const totalDonated = donations?.reduce((sum, d) => sum + Number(d.amount), 0) || 0;
      const totalDonations = donations?.length || 0;
      const successfulDonations = donations?.filter(d => d.payment_status === 'completed').length || 0;

      setStats({
        totalDonated,
        totalDonations,
        successfulDonations,
        impactScore: Math.floor(totalDonated / 100) // Simple impact calculation
      });
    } catch (error: any) {
      toast.error('Failed to fetch donor stats: ' + error.message);
    }
  };

  const fetchBeneficiaryStats = async (userId: string) => {
    try {
      // Fetch beneficiary data
      const { data: beneficiaryData } = await supabase
        .from('beneficiaries')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (!beneficiaryData) {
        // Redirect to beneficiary registration if not found
        navigate('/beneficiary-registration');
        return;
      }

      // Fetch donations received
      const { data: donations } = await supabase
        .from('donations')
        .select(`
          *,
          profiles!donations_donor_id_fkey(full_name)
        `)
        .eq('beneficiary_id', beneficiaryData.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentDonations(donations || []);

      const totalReceived = donations?.reduce((sum, d) => sum + Number(d.amount), 0) || 0;
      const totalDonors = new Set(donations?.map(d => d.donor_id)).size || 0;
      const progressPercentage = beneficiaryData.required_amount > 0 
        ? Math.min((totalReceived / beneficiaryData.required_amount) * 100, 100) 
        : 0;

      setStats({
        totalReceived,
        totalDonors,
        progressPercentage,
        verificationStatus: beneficiaryData.verification_status,
        requiredAmount: beneficiaryData.required_amount
      });
    } catch (error: any) {
      toast.error('Failed to fetch beneficiary stats: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isDonor = profile?.user_type === 'donor';
  const isBeneficiary = profile?.user_type === 'beneficiary';

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome back, {profile?.full_name}!
            </h1>
            <p className="text-muted-foreground mt-1">
              {isDonor && "Thank you for making a difference in people's lives."}
              {isBeneficiary && "Track your verification status and received support."}
            </p>
          </div>
          
          {isDonor && (
            <Button onClick={() => navigate('/beneficiaries')}>
              <Heart className="mr-2 h-4 w-4" />
              Make a Donation
            </Button>
          )}
          
          {isBeneficiary && stats.verificationStatus === 'pending' && (
            <Button onClick={() => navigate('/beneficiary-profile')}>
              <Plus className="mr-2 h-4 w-4" />
              Complete Profile
            </Button>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {isDonor && (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Donated</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{stats.totalDonated?.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    Across {stats.totalDonations} donation{stats.totalDonations !== 1 ? 's' : ''}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Lives Impacted</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.successfulDonations}</div>
                  <p className="text-xs text-muted-foreground">
                    Successful donations completed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Impact Score</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.impactScore}</div>
                  <p className="text-xs text-muted-foreground">
                    Community impact points
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">This Month</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalDonations}</div>
                  <p className="text-xs text-muted-foreground">
                    Total donations made
                  </p>
                </CardContent>
              </Card>
            </>
          )}

          {isBeneficiary && (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Received</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{stats.totalReceived?.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    From {stats.totalDonors} generous donor{stats.totalDonors !== 1 ? 's' : ''}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Funding Progress</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.progressPercentage?.toFixed(1)}%</div>
                  <Progress value={stats.progressPercentage} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Verification Status</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <Badge 
                    variant={stats.verificationStatus === 'verified' ? 'default' : 'secondary'}
                    className="text-sm"
                  >
                    {stats.verificationStatus}
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">
                    {stats.verificationStatus === 'verified' ? 'Profile approved' : 'Under review'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Goal</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{stats.requiredAmount?.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    Target funding amount
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>
              Recent {isDonor ? 'Donations' : 'Support Received'}
            </CardTitle>
            <CardDescription>
              {isDonor 
                ? "Your latest contributions to the community" 
                : "Recent donations from generous supporters"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentDonations.length > 0 ? (
              <div className="space-y-4">
                {recentDonations.map((donation) => (
                  <div key={donation.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">
                        {isDonor 
                          ? `To: ${donation.beneficiaries?.profiles?.full_name || 'Anonymous'}`
                          : `From: ${donation.anonymous ? 'Anonymous Donor' : donation.profiles?.full_name || 'Anonymous'}`
                        }
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(donation.created_at).toLocaleDateString()}
                      </div>
                      {donation.message && (
                        <div className="text-sm text-muted-foreground italic mt-1">
                          "{donation.message}"
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-semibold">₹{Number(donation.amount).toLocaleString()}</div>
                        <Badge 
                          variant={donation.payment_status === 'completed' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {donation.payment_status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>
                  {isDonor 
                    ? "No donations yet. Start making a difference today!" 
                    : "No donations received yet. Complete your profile to start receiving support."
                  }
                </p>
                {isDonor && (
                  <Button className="mt-4" onClick={() => navigate('/beneficiaries')}>
                    Browse Beneficiaries
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};
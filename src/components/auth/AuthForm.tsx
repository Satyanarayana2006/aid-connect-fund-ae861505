import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Loader2, Heart, Shield } from "lucide-react";

interface AuthFormProps {
  onSuccess?: () => void;
}

export const AuthForm = ({ onSuccess }: AuthFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userType, setUserType] = useState<'donor' | 'beneficiary'>('donor');

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>, mode: 'signin' | 'signup') => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const fullName = formData.get('fullName') as string;
    const phone = formData.get('phone') as string;

    try {
      if (mode === 'signup') {
        const { error: signUpError, data } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) throw signUpError;

        if (data.user) {
          // Create profile
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              user_id: data.user.id,
              full_name: fullName,
              email,
              phone,
              user_type: userType
            });

          if (profileError) throw profileError;
        }

        toast.success('Account created successfully!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        toast.success('Welcome back!');
      }

      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message);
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
            <form onSubmit={(e) => handleAuth(e, 'signin')} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signin-email">Email</Label>
                <Input 
                  id="signin-email" 
                  name="email" 
                  type="email" 
                  placeholder="your@email.com"
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="signin-password">Password</Label>
                <Input 
                  id="signin-password" 
                  name="password" 
                  type="password" 
                  placeholder="••••••••"
                  required 
                />
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                variant="default"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="space-y-4">
            <form onSubmit={(e) => handleAuth(e, 'signup')} className="space-y-4">
              <div className="space-y-4">
                <Label className="text-sm font-medium">I want to:</Label>
                <RadioGroup value={userType} onValueChange={(value) => setUserType(value as 'donor' | 'beneficiary')}>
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
                <Input 
                  id="signup-name" 
                  name="fullName" 
                  placeholder="Your full name"
                  required 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input 
                  id="signup-email" 
                  name="email" 
                  type="email" 
                  placeholder="your@email.com"
                  required 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-phone">Phone Number</Label>
                <Input 
                  id="signup-phone" 
                  name="phone" 
                  type="tel" 
                  placeholder="+91 9876543210"
                  required 
                />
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

              <Button 
                type="submit" 
                className="w-full" 
                variant="default"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
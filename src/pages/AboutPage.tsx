import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle, Shield, Heart, Users, TrendingUp, ArrowRight, Star } from "lucide-react";

export const AboutPage = () => {
  const steps = [
    {
      title: "Identity Verification",
      description: "Each beneficiary undergoes thorough Aadhaar verification to ensure authenticity and prevent fraud.",
      icon: Shield
    },
    {
      title: "Financial Assessment", 
      description: "We verify income levels, family size, and genuine need through document verification and background checks.",
      icon: TrendingUp
    },
    {
      title: "Community Validation",
      description: "Local community leaders and social workers validate each case to ensure genuine need and impact.",
      icon: Users
    },
    {
      title: "Direct Transfer",
      description: "100% of donations go directly to verified beneficiaries through secure bank transfers with full tracking.",
      icon: Heart
    }
  ];

  const features = [
    "Aadhaar-based identity verification",
    "Real-time donation tracking", 
    "Community validation system",
    "Transparent fund allocation",
    "Impact measurement and reporting",
    "Secure payment processing",
    "Regular updates to donors",
    "Mobile-first platform design"
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-r from-trust-blue to-hope-green">
        <div className="container mx-auto px-4 text-center text-white">
          <Badge variant="secondary" className="mb-4 bg-white/20 text-white border-white/30">
            🏆 India's Most Trusted Donation Platform
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-bold mb-6">
            How HopeConnect Works
          </h1>
          <p className="text-xl lg:text-2xl mb-8 max-w-3xl mx-auto opacity-90">
            We've built India's most transparent donation system using Aadhaar verification 
            and community validation to ensure every rupee creates real impact.
          </p>
        </div>
      </section>

      {/* Process Steps */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Our Verification Process
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Every beneficiary goes through a rigorous 4-step verification process
            </p>
          </div>
          
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map((step, index) => (
                <Card key={index} className="text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-trust-blue to-hope-green"></div>
                  <CardHeader>
                    <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-trust-blue to-hope-green rounded-full flex items-center justify-center">
                      <step.icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="text-sm font-semibold text-trust-blue mb-2">
                      Step {index + 1}
                    </div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm">
                      {step.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Platform Features
              </h2>
              <p className="text-xl text-muted-foreground">
                Built with security, transparency, and impact in mind
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 bg-background rounded-lg shadow-sm">
                  <CheckCircle className="w-5 h-5 text-hope-green flex-shrink-0" />
                  <span className="font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Making Real Impact
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Numbers that show the difference we're making together
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {[
              { value: "₹2.5M+", label: "Total Donations", sublabel: "Directly transferred" },
              { value: "1,200+", label: "Lives Impacted", sublabel: "Verified beneficiaries" },
              { value: "850+", label: "Active Donors", sublabel: "Community supporters" },
              { value: "99.8%", label: "Success Rate", sublabel: "Verified recipients" }
            ].map((stat, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-trust-blue mb-2">{stat.value}</div>
                  <div className="font-semibold">{stat.label}</div>
                  <div className="text-sm text-muted-foreground">{stat.sublabel}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Why Trust HopeConnect?
            </h2>
            <p className="text-xl text-muted-foreground mb-12">
              Built on the pillars of transparency, security, and accountability
            </p>
            
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="text-center">
                <CardHeader>
                  <Shield className="w-12 h-12 mx-auto mb-4 text-trust-blue" />
                  <CardTitle>Government Verified</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    All beneficiaries verified through official Aadhaar database ensuring authentic identities.
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center">
                <CardHeader>
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 text-hope-green" />
                  <CardTitle>100% Transparency</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Real-time tracking of every donation from your account to the beneficiary's bank.
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center">
                <CardHeader>
                  <Users className="w-12 h-12 mx-auto mb-4 text-warm-orange" />
                  <CardTitle>Community Driven</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Local community validation ensures genuine need and proper utilization of funds.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-r from-trust-blue to-hope-green">
        <div className="container mx-auto px-4 text-center text-white">
          <h2 className="text-3xl lg:text-5xl font-bold mb-6">
            Ready to Make a Verified Impact?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join thousands of donors who trust HopeConnect for transparent, 
            verified donations that create real change.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              asChild 
              size="lg" 
              className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-3"
            >
              <Link to="/beneficiaries">
                <Heart className="mr-2 h-5 w-5" />
                Start Donating Now
              </Link>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              size="lg"
              className="border-amber-300 text-amber-300 hover:bg-amber-300 hover:text-primary font-semibold px-8 py-3"
            >
              <Link to="/auth">
                <Users className="mr-2 h-5 w-5" />
                Join Our Community
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};
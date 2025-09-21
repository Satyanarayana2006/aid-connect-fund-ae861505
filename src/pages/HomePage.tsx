import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navigation } from "@/components/Navigation";
import heroImage from "@/assets/hero-image.jpg";
import { Heart, Shield, Users, CheckCircle, ArrowRight, Star, TrendingUp } from "lucide-react";

export const HomePage = () => {
  const features = [
    {
      icon: Shield,
      title: "Aadhaar Verified",
      description: "Every beneficiary is verified through Aadhaar authentication for transparency and trust."
    },
    {
      icon: Heart,
      title: "Direct Impact",
      description: "100% of your donation reaches the beneficiary directly with full transaction tracking."
    },
    {
      icon: Users,
      title: "Community Driven",
      description: "Join thousands of donors creating positive change in communities across India."
    }
  ];

  const stats = [
    { value: "₹2.5M+", label: "Total Donated" },
    { value: "1,200+", label: "Lives Impacted" },
    { value: "850+", label: "Active Donors" },
    { value: "99.8%", label: "Satisfaction Rate" }
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Regular Donor",
      content: "The transparency and verification process gave me confidence to donate regularly. Knowing my contribution directly helps verified families is amazing.",
      rating: 5
    },
    {
      name: "Rajesh Kumar", 
      role: "Beneficiary",
      content: "The support I received helped me start my small business. The community's kindness changed my family's future forever.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(33, 150, 243, 0.8), rgba(76, 175, 80, 0.7)), url(${heroImage})`
          }}
        />
        <div className="relative container mx-auto px-4 py-20 lg:py-32">
          <div className="max-w-3xl mx-auto text-center text-white">
            <Badge variant="secondary" className="mb-4 bg-white/20 text-white border-white/30">
              🏆 Trusted by 1000+ donors
            </Badge>
            
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Empowering Lives Through 
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Verified Donations
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl mb-8 text-white/90 leading-relaxed">
              Connect directly with Aadhaar-verified families in need. Every rupee creates real impact, 
              tracked transparently from your heart to theirs.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                asChild 
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-3 text-lg"
              >
                <Link to="/beneficiaries">
                  <Heart className="mr-2 h-5 w-5" />
                  Start Helping Now
                </Link>
              </Button>
              
              <Button 
                asChild 
                variant="outline" 
                size="lg"
                className="border-white text-white hover:bg-white hover:text-primary font-semibold px-8 py-3 text-lg"
              >
                <Link to="/about">
                  Learn How It Works
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Stats Bar */}
        <div className="relative bg-white/10 backdrop-blur-sm border-t border-white/20">
          <div className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center text-white">
              {stats.map((stat, index) => (
                <div key={index} className="space-y-1">
                  <div className="text-2xl lg:text-3xl font-bold">{stat.value}</div>
                  <div className="text-sm text-white/80">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Why Choose <span className="text-primary">HopeConnect</span>?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We've built the most transparent and secure platform for direct donations in India
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center border-2 hover:border-primary/20 transition-colors shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-trust)]">
                <CardHeader>
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-trust-blue to-hope-green rounded-full flex items-center justify-center">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Simple. Secure. Transparent.</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Making a difference is just three steps away
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: "01",
                  title: "Browse Verified Profiles",
                  description: "Explore Aadhaar-verified beneficiaries with detailed backgrounds, financial status, and genuine stories of need."
                },
                {
                  step: "02", 
                  title: "Choose Your Impact",
                  description: "Select how much you want to donate and add a personal message of support to encourage the beneficiary."
                },
                {
                  step: "03",
                  title: "Track Your Donation",
                  description: "Follow your contribution's journey with real-time updates and see the direct impact you've made in someone's life."
                }
              ].map((item, index) => (
                <div key={index} className="relative">
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold text-2xl">
                      {item.step}
                    </div>
                    <h3 className="text-xl font-semibold mb-4">{item.title}</h3>
                    <p className="text-muted-foreground">{item.description}</p>
                  </div>
                  {index < 2 && (
                    <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent transform translate-x-4" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Stories of Impact</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Real experiences from our community of donors and beneficiaries
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="shadow-[var(--shadow-card)]">
                <CardHeader>
                  <div className="flex items-center space-x-1 mb-2">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <CardTitle className="text-lg">{testimonial.name}</CardTitle>
                  <CardDescription>{testimonial.role}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground italic">"{testimonial.content}"</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-r from-trust-blue to-hope-green">
        <div className="container mx-auto px-4 text-center text-white">
          <h2 className="text-3xl lg:text-5xl font-bold mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join our community of changemakers. Every donation, no matter the size, creates ripples of hope.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              asChild 
              size="lg" 
              className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-3"
            >
              <Link to="/beneficiaries">
                <TrendingUp className="mr-2 h-5 w-5" />
                Explore Beneficiaries
              </Link>
            </Button>
            <Button 
              asChild 
              variant="outline" 
              size="lg"
              className="border-white text-white hover:bg-white hover:text-primary font-semibold px-8 py-3"
            >
              <Link to="/auth">
                <Users className="mr-2 h-5 w-5" />
                Join Our Community
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground/5 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 font-bold text-xl mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-trust-blue to-hope-green rounded-full flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <span>HopeConnect</span>
              </div>
              <p className="text-muted-foreground mb-4 max-w-md">
                Empowering communities through verified donations. Creating lasting impact, one family at a time.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div><Link to="/beneficiaries" className="hover:text-foreground transition-colors">Find Beneficiaries</Link></div>
                <div><Link to="/about" className="hover:text-foreground transition-colors">How It Works</Link></div>
                <div><Link to="/auth" className="hover:text-foreground transition-colors">Get Started</Link></div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div>Help Center</div>
                <div>Privacy Policy</div>
                <div>Terms of Service</div>
                <div>Contact Us</div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-6 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 HopeConnect. All rights reserved. Made with ❤️ for humanity.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
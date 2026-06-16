import { Link } from "react-router-dom";
import { Heart, Shield, Users, Lock, CreditCard, Smartphone, Building2, Wallet } from "lucide-react";

export const Footer = () => {
  const paymentMethods = [
    { icon: Smartphone, label: "UPI" },
    { icon: Building2, label: "Net Banking" },
    { icon: CreditCard, label: "Debit Card" },
    { icon: CreditCard, label: "Credit Card" },
    { icon: Wallet, label: "Wallets" },
  ];

  return (
    <footer className="bg-foreground/5 border-t border-border mt-12">
      <div className="container mx-auto px-4 py-12">
        {/* About */}
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 font-bold text-xl mb-3">
              <div className="w-8 h-8 bg-gradient-to-r from-trust-blue to-hope-green rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span>HopeConnect</span>
            </div>
            <p className="text-muted-foreground mb-4 max-w-md text-sm leading-relaxed">
              HopeConnect is a secure donation platform that connects two kinds of people:
              <strong className="text-foreground"> donors</strong> who want to help, and
              <strong className="text-foreground"> acceptors</strong> (Aadhaar‑verified people in need).
              Every rupee travels through a secure payment gateway and reaches the verified
              beneficiary directly — no middlemen, full transparency.
            </p>

            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Heart className="w-4 h-4 text-trust-blue" />
                <span><strong className="text-foreground">Donor</strong> — gives money</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Shield className="w-4 h-4 text-hope-green" />
                <span><strong className="text-foreground">Acceptor</strong> — receives help</span>
              </div>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="font-semibold mb-4">Platform</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div><Link to="/" className="hover:text-foreground transition-colors">Home</Link></div>
              <div><Link to="/beneficiaries" className="hover:text-foreground transition-colors">Help Someone</Link></div>
              <div><Link to="/about" className="hover:text-foreground transition-colors">How It Works</Link></div>
              <div><Link to="/auth" className="hover:text-foreground transition-colors">Get Started</Link></div>
            </div>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Trust & Support</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Lock className="w-3.5 h-3.5" /> 256‑bit SSL encryption</div>
              <div className="flex items-center gap-2"><Shield className="w-3.5 h-3.5" /> Aadhaar verified profiles</div>
              <div className="flex items-center gap-2"><Users className="w-3.5 h-3.5" /> Direct‑to‑beneficiary payouts</div>
              <div>Help Center</div>
              <div>Contact Us</div>
            </div>
          </div>
        </div>

        {/* Payment methods strip */}
        <div className="mt-10 pt-6 border-t border-border">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
                <Lock className="w-4 h-4 text-hope-green" />
                Secure payments — money reaches the acceptor safely
              </h4>
              <p className="text-xs text-muted-foreground">
                We support all major online payment options through a PCI‑DSS compliant gateway.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {paymentMethods.map((m) => (
                <div
                  key={m.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-background text-xs font-medium"
                >
                  <m.icon className="w-3.5 h-3.5 text-primary" />
                  {m.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legal */}
        <div className="border-t border-border mt-8 pt-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} HopeConnect. Made with ❤️ for humanity.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-foreground transition-colors">Refund Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

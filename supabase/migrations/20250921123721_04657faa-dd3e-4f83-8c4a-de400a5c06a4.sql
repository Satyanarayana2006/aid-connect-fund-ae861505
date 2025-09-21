-- Create profiles table for additional user information
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  user_type TEXT NOT NULL CHECK (user_type IN ('donor', 'beneficiary', 'admin')) DEFAULT 'donor',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create beneficiaries table for people needing help
CREATE TABLE public.beneficiaries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  aadhaar_number TEXT NOT NULL UNIQUE,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
  financial_status TEXT NOT NULL CHECK (financial_status IN ('critical', 'moderate', 'stable')),
  monthly_income DECIMAL(10,2),
  family_size INTEGER NOT NULL DEFAULT 1,
  occupation TEXT,
  address TEXT NOT NULL,
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  pincode TEXT NOT NULL,
  bank_account_number TEXT,
  ifsc_code TEXT,
  story TEXT,
  required_amount DECIMAL(10,2),
  received_amount DECIMAL(10,2) DEFAULT 0,
  documents_url TEXT[],
  verification_date TIMESTAMP WITH TIME ZONE,
  verified_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create donations table
CREATE TABLE public.donations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  donor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  beneficiary_id UUID NOT NULL REFERENCES public.beneficiaries(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  transaction_id TEXT UNIQUE,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')) DEFAULT 'pending',
  payment_method TEXT NOT NULL DEFAULT 'upi',
  message TEXT,
  anonymous BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beneficiaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can view all profiles" 
ON public.profiles FOR SELECT 
USING (true);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create policies for beneficiaries
CREATE POLICY "Beneficiaries are viewable by everyone" 
ON public.beneficiaries FOR SELECT 
USING (verification_status = 'verified');

CREATE POLICY "Users can create their beneficiary profile" 
ON public.beneficiaries FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own beneficiary profile" 
ON public.beneficiaries FOR UPDATE 
USING (auth.uid() = user_id AND verification_status = 'pending');

CREATE POLICY "Admins can update any beneficiary profile" 
ON public.beneficiaries FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.user_type = 'admin'
  )
);

-- Create policies for donations
CREATE POLICY "Donors can view their donations" 
ON public.donations FOR SELECT 
USING (auth.uid() = donor_id);

CREATE POLICY "Beneficiaries can view donations made to them" 
ON public.donations FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.beneficiaries 
    WHERE beneficiaries.user_id = auth.uid() 
    AND beneficiaries.id = donations.beneficiary_id
  )
);

CREATE POLICY "Admins can view all donations" 
ON public.donations FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.user_id = auth.uid() 
    AND profiles.user_type = 'admin'
  )
);

CREATE POLICY "Authenticated users can create donations" 
ON public.donations FOR INSERT 
WITH CHECK (auth.uid() = donor_id);

CREATE POLICY "Users can update their own donations" 
ON public.donations FOR UPDATE 
USING (auth.uid() = donor_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_beneficiaries_updated_at
  BEFORE UPDATE ON public.beneficiaries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_donations_updated_at
  BEFORE UPDATE ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_profiles_user_type ON public.profiles(user_type);
CREATE INDEX idx_beneficiaries_user_id ON public.beneficiaries(user_id);
CREATE INDEX idx_beneficiaries_verification_status ON public.beneficiaries(verification_status);
CREATE INDEX idx_beneficiaries_aadhaar ON public.beneficiaries(aadhaar_number);
CREATE INDEX idx_donations_donor_id ON public.donations(donor_id);
CREATE INDEX idx_donations_beneficiary_id ON public.donations(beneficiary_id);
CREATE INDEX idx_donations_payment_status ON public.donations(payment_status);
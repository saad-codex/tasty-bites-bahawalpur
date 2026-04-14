// app/login/page.tsx
'use client';

import { useState } from 'react';
import { signInWithGoogle, sendOTP, verifyOTP } from '@/lib/actions/auth';
import { ChefHat, Phone, ArrowRight, Loader2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

type Step = 'select' | 'phone' | 'otp';

export default function LoginPage() {
  const [step, setStep] = useState<Step>('select');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      toast.error(err.message || 'Google sign-in failed');
      setLoading(false);
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return toast.error('Enter a phone number');
    setLoading(true);
    try {
      await sendOTP(phone);
      toast.success('OTP sent! Check your messages.');
      setStep('otp');
    } catch (err: any) {
      toast.error(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) return toast.error('Enter the OTP');
    setLoading(true);
    try {
      await verifyOTP(phone, otp);
      toast.success('Signed in successfully!');
      // Redirect handled by middleware
      window.location.href = '/';
    } catch (err: any) {
      toast.error(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4 grain-overlay relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-800/10 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-dark-950 px-8 py-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-900/30 to-transparent" />
            <div className="relative">
              <div className="w-14 h-14 bg-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-900/50">
                <ChefHat className="w-7 h-7 text-white" />
              </div>
              <h1
                className="text-2xl font-bold text-white mb-1"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Welcome to Tasty  Bites
              </h1>
              <p className="text-dark-400 text-sm">
                {step === 'select' && 'Sign in to order delicious meals'}
                {step === 'phone' && 'Enter your phone number'}
                {step === 'otp' && `OTP sent to ${phone}`}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="px-8 py-8">
            {/* Step: Select method */}
            {step === 'select' && (
              <div className="space-y-4">
                {/* Google */}
               

              

              

                <div className="flex items-center gap-2 mt-4 p-3 bg-dark-50 rounded-xl">
                  <Shield className="w-4 h-4 text-dark-400 shrink-0" />
                  <p className="text-xs text-dark-500">
                    Your data is encrypted and never shared with third parties.
                  </p>
                </div>
              </div>
            )}

           {step === 'select' && (
  <form onSubmit={async (e) => {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      // Try sign in first, then sign up
      let { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error?.message.includes('Invalid login')) {
        const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        // Insert user profile
        if (data.user) {
          await supabase.from('users').upsert({
            id: data.user.id, email, role: 'customer'
          }, { onConflict: 'id', ignoreDuplicates: true });
        }
        toast.success('Account created! You are now signed in.');
      } else if (error) {
        throw error;
      }
      window.location.href = '/';
    } catch (err: any) {
      toast.error(err.message || 'Auth failed');
    } finally {
      setLoading(false);
    }
  }} className="space-y-4">
    <div>
      <label className="block text-sm font-medium text-dark-700 mb-2">Email</label>
      <input name="email" type="email" required placeholder="you@example.com" className="input-field" />
    </div>
    <div>
      <label className="block text-sm font-medium text-dark-700 mb-2">Password</label>
      <input name="password" type="password" required placeholder="••••••••" className="input-field" minLength={6} />
    </div>
    <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In / Sign Up'}
    </button>
    <p className="text-xs text-center text-dark-400">No account? Just enter an email & password to register.</p>
  </form>
)}
          </div>
        </div>
      </div>
    </div>
  );
}

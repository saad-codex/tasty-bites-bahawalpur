// lib/actions/auth.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function signInWithGoogle() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });

  if (error) throw new Error(error.message);
  if (data.url) redirect(data.url);
}

export async function sendOTP(phone: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    phone,
    options: { channel: 'sms' },
  });
  if (error) throw new Error(error.message);
  return { success: true };
}

export async function verifyOTP(phone: string, token: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: 'sms',
  });
  if (error) throw new Error(error.message);

  // Upsert user profile after OTP login
  if (data.user) {
    await supabase.from('users').upsert(
      {
        id: data.user.id,
        phone: data.user.phone ?? null,
        email: data.user.email ?? null,
        name: data.user.user_metadata?.name ?? null,
        role: 'customer',
      },
      { onConflict: 'id', ignoreDuplicates: true }
    );
  }

  revalidatePath('/');
  return { success: true, user: data.user };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const name = formData.get('name') as string;

  const { error } = await supabase
    .from('users')
    .update({ name })
    .eq('id', user.id);

  if (error) throw new Error(error.message);
  revalidatePath('/');
  return { success: true };
}

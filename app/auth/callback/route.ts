// app/auth/callback/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // Upsert user profile after OAuth login
      await supabase.from('users').upsert(
        {
          id: data.user.id,
          email: data.user.email ?? null,
          name: data.user.user_metadata?.full_name ?? data.user.user_metadata?.name ?? null,
          phone: data.user.phone ?? null,
          role: 'customer',
        },
        { onConflict: 'id', ignoreDuplicates: true }
      );

      // Check if admin
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (profile?.role === 'admin') {
        return NextResponse.redirect(`${origin}/admin`);
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}

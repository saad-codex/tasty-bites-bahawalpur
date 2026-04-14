// lib/actions/orders.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { OrderStatus } from '@/types/database';

export async function createOrder(data: {
  product_id: string;
  location?: string;
  lat?: number;
  lng?: number;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Please login to place an order');

  const { error } = await supabase.from('orders').insert({
    user_id: user.id,
    product_id: data.product_id,
    status: 'pending',
    location: data.location ?? null,
    lat: data.lat ?? null,
    lng: data.lng ?? null,
  });

  if (error) throw new Error(error.message);
  revalidatePath('/admin/orders');
  revalidatePath('/orders');
  return { success: true };
}

export async function getOrders() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      user:users(id, name, email, phone),
      product:products(id, title, price, image_url)
    `)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getUserOrders() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      product:products(id, title, price, image_url)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id);

  if (error) throw new Error(error.message);
  revalidatePath('/admin/orders');
  return { success: true };
}

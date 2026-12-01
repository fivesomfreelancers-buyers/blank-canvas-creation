import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Clock, MessageSquare, Package, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { OrdersBoard } from '@/components/orders/OrdersBoard';

const FreelancerOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    const channel = supabase
      .channel('freelancer-orders-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => fetchOrders())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchOrders = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: freelancer } = await supabase
        .from('freelancers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!freelancer) return;

      const { data: ordersData, error } = await supabase
        .from('orders')
        .select('*, gigs(title)')
        .eq('freelancer_id', freelancer.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch buyer profiles manually since there's no direct FK
      if (ordersData && ordersData.length > 0) {
        const buyerIds = [...new Set(ordersData.map(o => o.buyer_id))];
        const orderIds = ordersData.map(o => o.id);

        const [{ data: profiles }, { data: deliveries }] = await Promise.all([
          (supabase as any)
            .from('public_profiles')
            .select('id, full_name, username, profile_image_url')
            .in('id', buyerIds),
          supabase
            .from('order_deliveries')
            .select('order_id')
            .in('order_id', orderIds),
        ]);

        const profileMap = new Map((profiles as any[] | null)?.map((p: any) => [p.id, p]) || []);
        const deliveredSet = new Set((deliveries as any[] | null)?.map((d: any) => d.order_id) || []);

        const enrichedOrders = ordersData.map(order => {
          const p: any = profileMap.get(order.buyer_id);
          return {
            ...order,
            buyer_name: p?.full_name || p?.username || 'Buyer',
            buyer_avatar: p?.profile_image_url || null,
            is_delivered: deliveredSet.has(order.id) || order.status === 'completed' || order.status === 'delivered',
          };
        });
        setOrders(enrichedOrders as any);
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };
  if (loading) return <div className="min-h-screen bg-background p-12 text-center text-muted-foreground">Loading orders...</div>;
  return (
    <OrdersBoard
      title="Orders received"
      subtitle="track and manage incoming work"
      viewer="freelancer"
      personLabel="Buyer"
      orders={orders.map((o: any) => ({ id: o.id, title: o.gigs?.title || 'Order', person: o.buyer_name || 'Buyer', avatar: o.buyer_avatar, amount: o.amount, status: o.status, created_at: o.created_at, delivery_deadline: o.delivery_deadline, overdue_at: o.overdue_at }))}
      onOpen={(id) => navigate(`/freelancer/order/${id}`)}
    />
  );
};
export default FreelancerOrders;
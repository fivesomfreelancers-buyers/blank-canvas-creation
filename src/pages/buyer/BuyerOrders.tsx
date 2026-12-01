import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Star, CheckCircle, RefreshCw, Eye, PackageCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { OrdersBoard } from '@/components/orders/OrdersBoard';

const BuyerOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [freelancerNames, setFreelancerNames] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: ordersData, error } = await supabase
        .from('orders')
        .select('*, gigs(title, thumbnail_url)')
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(ordersData || []);

      // Fetch freelancer names via freelancers -> public_profiles
      const flIds = Array.from(new Set((ordersData || []).map((o: any) => o.freelancer_id).filter(Boolean)));
      if (flIds.length > 0) {
        const { data: freelancers } = await supabase
          .from('freelancers')
          .select('id, user_id')
          .in('id', flIds);
        const userIds = (freelancers || []).map(f => f.user_id);
        const { data: profiles } = await (supabase as any)
          .from('public_profiles')
          .select('id, full_name')
          .in('id', userIds);
        const nameByUser = new Map((profiles || []).map((p: any) => [p.id, p.full_name]));
        const map: Record<string, string> = {};
        (freelancers || []).forEach(f => {
          map[f.id] = (nameByUser.get(f.user_id) as string) || 'Freelancer';
        });
        setFreelancerNames(map);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  return (
    <OrdersBoard
      title="My orders"
      subtitle="track your current and past orders"
      viewer="buyer"
      personLabel="Freelancer"
      orders={orders.map((o: any) => ({ id: o.id, title: o.gigs?.title || 'Order', person: freelancerNames[o.freelancer_id] || 'Freelancer', amount: o.amount, status: o.status, created_at: o.created_at, delivery_deadline: o.delivery_deadline, overdue_at: o.overdue_at }))}
      onOpen={(id) => navigate(`/buyer/orders/${id}`)}
    />
  );
};

export default BuyerOrders;

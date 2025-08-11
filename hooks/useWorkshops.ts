'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Workshop {
  id: string;
  title: string;
  description: string;
  price: number;
  duration?: string;
  image?: string;
  status: string;
  createdAt: any;
}

export function useWorkshops() {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWorkshops = async () => {
      try {
        const q = query(collection(db, 'workshops'), where('status', '==', 'active'));
        const querySnapshot = await getDocs(q);
        const workshopsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Workshop[];
        setWorkshops(workshopsData);
      } catch (error) {
        console.error('Error fetching workshops:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkshops();
  }, []);

  return { workshops, loading };
}
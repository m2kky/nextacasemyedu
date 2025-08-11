'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Consultant {
  id: string;
  name: string;
  title: string;
  description?: string;
  price: number;
  image?: string;
  expertise?: string[];
  status: string;
  createdAt: any;
}

export function useConsultants() {
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConsultants = async () => {
      try {
        const q = query(collection(db, 'consultants'), where('status', '==', 'active'));
        const querySnapshot = await getDocs(q);
        const consultantsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Consultant[];
        setConsultants(consultantsData);
      } catch (error) {
        console.error('Error fetching consultants:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchConsultants();
  }, []);

  return { consultants, loading };
}
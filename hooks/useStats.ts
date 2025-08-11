'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface Stats {
  consultations: {
    total: number;
    byConsultant: { [key: string]: number };
  };
  workshops: {
    total: number;
    byWorkshop: { [key: string]: number };
  };
}

export function useStats() {
  const [stats, setStats] = useState<Stats>({
    consultations: { total: 0, byConsultant: {} },
    workshops: { total: 0, byWorkshop: {} }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch consultations
        const consultationsQuery = query(collection(db, 'consultations'));
        const consultationsSnapshot = await getDocs(consultationsQuery);
        const consultationsData = consultationsSnapshot.docs.map(doc => doc.data());
        
        const consultationsByConsultant: { [key: string]: number } = {};
        consultationsData.forEach((consultation: any) => {
          const consultantId = consultation.consultantId || 'unknown';
          consultationsByConsultant[consultantId] = (consultationsByConsultant[consultantId] || 0) + 1;
        });

        // Fetch workshops
        const workshopsQuery = query(collection(db, 'workshop_registrations'));
        const workshopsSnapshot = await getDocs(workshopsQuery);
        const workshopsData = workshopsSnapshot.docs.map(doc => doc.data());
        
        const workshopsByWorkshop: { [key: string]: number } = {};
        workshopsData.forEach((workshop: any) => {
          const workshopId = workshop.workshopId || 'unknown';
          workshopsByWorkshop[workshopId] = (workshopsByWorkshop[workshopId] || 0) + 1;
        });

        setStats({
          consultations: {
            total: consultationsData.length,
            byConsultant: consultationsByConsultant
          },
          workshops: {
            total: workshopsData.length,
            byWorkshop: workshopsByWorkshop
          }
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return { stats, loading };
}
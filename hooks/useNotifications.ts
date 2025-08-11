'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface Notification {
  id: string;
  type: 'new_contact' | 'new_consultation' | 'new_workshop' | 'payment_received';
  title: string;
  message: string;
  timestamp: any;
  read: boolean;
  data?: any;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Listen for new contacts
    const contactsQuery = query(
      collection(db, 'contacts'),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribeContacts = onSnapshot(contactsQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          const notification: Notification = {
            id: `contact_${change.doc.id}`,
            type: 'new_contact',
            title: 'New Contact Message',
            message: `${data.name} sent a new message`,
            timestamp: data.createdAt,
            read: false,
            data: data
          };
          
          setNotifications(prev => {
            const exists = prev.find(n => n.id === notification.id);
            if (!exists) {
              return [notification, ...prev].slice(0, 50);
            }
            return prev;
          });
        }
      });
    });

    // Listen for new consultations
    const consultationsQuery = query(
      collection(db, 'consultations'),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribeConsultations = onSnapshot(consultationsQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          const notification: Notification = {
            id: `consultation_${change.doc.id}`,
            type: 'new_consultation',
            title: 'New Consultation Booking',
            message: `${data.clientName} booked a consultation`,
            timestamp: data.createdAt,
            read: false,
            data: data
          };
          
          setNotifications(prev => {
            const exists = prev.find(n => n.id === notification.id);
            if (!exists) {
              return [notification, ...prev].slice(0, 50);
            }
            return prev;
          });
        }
      });
    });

    // Listen for new workshops
    const workshopsQuery = query(
      collection(db, 'workshop_registrations'),
      orderBy('registrationDate', 'desc'),
      limit(10)
    );

    const unsubscribeWorkshops = onSnapshot(workshopsQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          const notification: Notification = {
            id: `workshop_${change.doc.id}`,
            type: 'new_workshop',
            title: 'New Workshop Registration',
            message: `${data.participantName} registered for ${data.workshopId}`,
            timestamp: data.registrationDate,
            read: false,
            data: data
          };
          
          setNotifications(prev => {
            const exists = prev.find(n => n.id === notification.id);
            if (!exists) {
              return [notification, ...prev].slice(0, 50);
            }
            return prev;
          });
        }
      });
    });

    return () => {
      unsubscribeContacts();
      unsubscribeConsultations();
      unsubscribeWorkshops();
    };
  }, []);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    );
  };

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead
  };
}
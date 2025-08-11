import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const createBackup = async () => {
  try {
    const backup = {
      timestamp: new Date().toISOString(),
      version: '1.0',
      data: {} as any
    };

    // Backup contacts
    const contactsSnapshot = await getDocs(collection(db, 'contacts'));
    backup.data.contacts = contactsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Backup consultations
    const consultationsSnapshot = await getDocs(collection(db, 'consultations'));
    backup.data.consultations = consultationsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Backup workshops
    const workshopsSnapshot = await getDocs(collection(db, 'workshop_registrations'));
    backup.data.workshops = workshopsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Backup team users
    const usersSnapshot = await getDocs(collection(db, 'team_users'));
    backup.data.users = usersSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return backup;
  } catch (error) {
    console.error('Error creating backup:', error);
    throw error;
  }
};

export const downloadBackup = async () => {
  try {
    const backup = await createBackup();
    const backupJson = JSON.stringify(backup, null, 2);
    
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `next-academy-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error downloading backup:', error);
    return false;
  }
};

export const scheduleAutoBackup = () => {
  // Auto backup every 24 hours
  const BACKUP_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  
  const performBackup = async () => {
    try {
      const backup = await createBackup();
      
      // Store in localStorage as emergency backup
      const backupKey = `backup_${Date.now()}`;
      localStorage.setItem(backupKey, JSON.stringify(backup));
      
      // Keep only last 3 backups in localStorage
      const allBackups = Object.keys(localStorage)
        .filter(key => key.startsWith('backup_'))
        .sort()
        .reverse();
        
      if (allBackups.length > 3) {
        allBackups.slice(3).forEach(key => {
          localStorage.removeItem(key);
        });
      }
      
      console.log('Auto backup completed:', backupKey);
    } catch (error) {
      console.error('Auto backup failed:', error);
    }
  };
  
  // Initial backup
  performBackup();
  
  // Schedule recurring backups
  return setInterval(performBackup, BACKUP_INTERVAL);
};
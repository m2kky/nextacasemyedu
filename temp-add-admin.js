// Temporary script to add admin user to Firestore
// Run this once then delete the file

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBH7TgkZqpIGthq7yQVZ8l5-7AA9ikYfQs",
  authDomain: "next-academey.firebaseapp.com",
  projectId: "next-academey",
  storageBucket: "next-academey.firebasestorage.app",
  messagingSenderId: "407582202778",
  appId: "1:407582202778:web:8806f8b861546dfd21f823"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function addAdminUser() {
  try {
    await addDoc(collection(db, 'team_users'), {
      name: 'Mekky',
      email: 'mekky@mekky.com',
      role: 'admin',
      permissions: ['manage_users', 'manage_content', 'manage_bookings', 'view_analytics', 'manage_settings'],
      createdAt: new Date(),
      status: 'active'
    });
    console.log('Admin user added successfully!');
  } catch (error) {
    console.error('Error adding admin user:', error);
  }
}

addAdminUser();
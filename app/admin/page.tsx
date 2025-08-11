'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Calendar, 
  GraduationCap,
  Settings,
  Users,
  BarChart3,
  Mail,
  Phone,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  DollarSign,
  User,
  CalendarDays,
  MessageCircle,
  CreditCard,
  UserPlus,
  Shield,
  Edit,
  Trash2,
  Key
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { createUserWithEmailAndPassword, deleteUser } from 'firebase/auth';
import { db } from '../../lib/firebase';
import { collection, getDocs, orderBy, query, updateDoc, doc, addDoc, onSnapshot } from 'firebase/firestore';
import { exportToCSV, exportToJSON } from '../../utils/exportData';
import { Download, Bell, X } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import { sanitizeInput, validateEmail, logSecurityEvent, checkRateLimit } from '../../utils/security';
import { downloadBackup, scheduleAutoBackup } from '../../utils/backup';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: string;
  createdAt: any;
}

interface Consultation {
  id: string;
  consultantId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string;
  time: string;
  questions: string;
  status: string;
  paymentMethod?: string;
  paymentReceiptUrl?: string;
  paymentStatus?: string;
  confirmationEmailSent?: boolean;
  paymentEmailSent?: boolean;
  teamNotes?: {
    id: string;
    message: string;
    author: string;
    role: string;
    timestamp: any;
  }[];
  progressSteps?: {
    registered: boolean;
    paymentReceived: boolean;
    paymentVerified: boolean;
    confirmed: boolean;
    completed: boolean;
  };
  createdAt: any;
}

interface WorkshopRegistration {
  id: string;
  workshopId: string;
  participantName: string;
  participantEmail: string;
  participantPhone: string;
  questions?: string;
  status: string;
  paymentMethod?: string;
  paymentReceiptUrl?: string;
  paymentStatus?: string;
  confirmationEmailSent?: boolean;
  paymentEmailSent?: boolean;
  teamNotes?: {
    id: string;
    message: string;
    author: string;
    role: string;
    timestamp: any;
  }[];
  progressSteps?: {
    registered: boolean;
    paymentReceived: boolean;
    paymentVerified: boolean;
    confirmed: boolean;
    attended: boolean;
  };
  registrationDate: any;
}

interface TeamUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  permissions: string[];
  customPermissions?: string[];
  createdAt: any;
  lastLogin?: any;
  status: 'active' | 'inactive';
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [workshops, setWorkshops] = useState<WorkshopRegistration[]>([]);
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [workshopStats, setWorkshopStats] = useState<{[key: string]: number}>({});
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [editingUser, setEditingUser] = useState<TeamUser | null>(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'editor' as 'admin' | 'editor' | 'viewer', customPermissions: [] as string[] });
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [newNoteInputs, setNewNoteInputs] = useState<{[key: string]: string}>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showAddWorkshop, setShowAddWorkshop] = useState(false);
  const [showAddConsultant, setShowAddConsultant] = useState(false);
  const [newWorkshop, setNewWorkshop] = useState({ title: '', description: '', price: '', duration: '', image: '' });
  const [newConsultant, setNewConsultant] = useState({ name: '', title: '', description: '', price: '', image: '', expertise: [] as string[] });
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const router = useRouter();

  const updateProgressStep = async (id: string, type: 'consultation' | 'workshop', step: string, value: boolean) => {
    try {
      const collection_name = type === 'consultation' ? 'consultations' : 'workshop_registrations';
      await updateDoc(doc(db, collection_name, id), {
        [`progressSteps.${step}`]: value
      });
      
      if (type === 'consultation') {
        setConsultations(prev => prev.map(item => 
          item.id === id ? {
            ...item, 
            progressSteps: { 
              registered: false,
              paymentReceived: false,
              paymentVerified: false,
              confirmed: false,
              completed: false,
              ...item.progressSteps, 
              [step]: value 
            }
          } : item
        ));
      } else {
        setWorkshops(prev => prev.map(item => 
          item.id === id ? {
            ...item, 
            progressSteps: { 
              registered: false,
              paymentReceived: false,
              paymentVerified: false,
              confirmed: false,
              attended: false,
              ...item.progressSteps, 
              [step]: value 
            }
          } : item
        ));
      }
    } catch (error) {
      console.error('Error updating progress step:', error);
    }
  };

  const addTeamNote = async (id: string, type: 'consultation' | 'workshop', message: string) => {
    if (!message.trim()) return;
    
    try {
      const collection_name = type === 'consultation' ? 'consultations' : 'workshop_registrations';
      const newNote = {
        id: Date.now().toString(),
        message: message.trim(),
        author: currentUser.name,
        role: currentUser.role,
        timestamp: new Date()
      };
      
      const currentItem = type === 'consultation' 
        ? consultations.find(c => c.id === id)
        : workshops.find(w => w.id === id);
      
      const existingNotes = currentItem?.teamNotes || [];
      const updatedNotes = [...existingNotes, newNote];
      
      await updateDoc(doc(db, collection_name, id), { teamNotes: updatedNotes });
      
      if (type === 'consultation') {
        setConsultations(prev => prev.map(item => 
          item.id === id ? { ...item, teamNotes: updatedNotes } : item
        ));
      } else {
        setWorkshops(prev => prev.map(item => 
          item.id === id ? { ...item, teamNotes: updatedNotes } : item
        ));
      }
    } catch (error) {
      console.error('Error adding team note:', error);
    }
  };

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'contacts'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const contactsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ContactMessage[];
      setContacts(contactsData);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealTimeListeners = () => {
    // Real-time contacts listener
    const contactsQuery = query(collection(db, 'contacts'), orderBy('createdAt', 'desc'));
    const unsubscribeContacts = onSnapshot(contactsQuery, (snapshot) => {
      const contactsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ContactMessage[];
      setContacts(contactsData);
    });

    // Real-time consultations listener
    const consultationsQuery = query(collection(db, 'consultations'), orderBy('createdAt', 'desc'));
    const unsubscribeConsultations = onSnapshot(consultationsQuery, (snapshot) => {
      const consultationsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Consultation[];
      setConsultations(consultationsData);
    });

    // Real-time workshops listener
    const workshopsQuery = query(collection(db, 'workshop_registrations'), orderBy('registrationDate', 'desc'));
    const unsubscribeWorkshops = onSnapshot(workshopsQuery, (snapshot) => {
      const workshopsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as WorkshopRegistration[];
      setWorkshops(workshopsData);
    });

    return () => {
      unsubscribeContacts();
      unsubscribeConsultations();
      unsubscribeWorkshops();
    };
  };

  const fetchConsultations = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'consultations'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const consultationsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Consultation[];
      setConsultations(consultationsData);
    } catch (error) {
      console.error('Error fetching consultations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkshops = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'workshop_registrations'), orderBy('registrationDate', 'desc'));
      const querySnapshot = await getDocs(q);
      const workshopsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as WorkshopRegistration[];
      setWorkshops(workshopsData);
      
      // Fetch workshop stats
      const statsQuery = query(collection(db, 'workshop_stats'));
      const statsSnapshot = await getDocs(statsQuery);
      const stats: {[key: string]: number} = {};
      statsSnapshot.docs.forEach(doc => {
        const data = doc.data();
        stats[data.workshopId] = data.attendedCount || 0;
      });
      setWorkshopStats(stats);
    } catch (error) {
      console.error('Error fetching workshops:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'team_users'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const usersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TeamUser[];
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateContactStatus = async (contactId: string, status: string) => {
    try {
      // Security check
      if (!checkRateLimit(currentUser?.uid || 'anonymous', 'update_contact')) {
        alert('Too many requests. Please wait a moment.');
        return;
      }
      
      // Log security event
      await logSecurityEvent('contact_status_update', {
        contactId,
        status,
        userId: currentUser?.uid,
        timestamp: new Date().toISOString()
      });
      
      await updateDoc(doc(db, 'contacts', contactId), { status });
      setContacts(prev => prev.map(contact => 
        contact.id === contactId ? { ...contact, status } : contact
      ));
    } catch (error) {
      console.error('Error updating status:', error);
      await logSecurityEvent('contact_status_update_failed', {
        contactId,
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: currentUser?.uid
      });
    }
  };

  const updateConsultationStatus = async (consultationId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'consultations', consultationId), { status });
      
      const consultation = consultations.find(c => c.id === consultationId);
      if (consultation && status === 'confirmed') {
        // Send confirmation email
        await fetch('/api/send-confirmation-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: consultation.clientEmail,
            name: consultation.clientName,
            type: 'consultation',
            date: consultation.date,
            time: consultation.time
          })
        });
        
        // Update confirmation email status
        await updateDoc(doc(db, 'consultations', consultationId), { confirmationEmailSent: true });
        alert(`Consultation confirmed and email sent to ${consultation.clientName}`);
      }
      
      setConsultations(prev => prev.map(consultation => 
        consultation.id === consultationId ? { ...consultation, status } : consultation
      ));
    } catch (error) {
      console.error('Error updating consultation status:', error);
    }
  };

  const updatePaymentStatus = async (consultationId: string, paymentStatus: string) => {
    try {
      await updateDoc(doc(db, 'consultations', consultationId), { paymentStatus });
      
      const consultation = consultations.find(c => c.id === consultationId);
      
      setConsultations(prev => prev.map(consultation => 
        consultation.id === consultationId ? { ...consultation, paymentStatus } : consultation
      ));
      
      if (consultation) {
        const response = await fetch('/api/send-email-gmail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: consultation.clientEmail,
            name: consultation.clientName,
            status: paymentStatus,
            type: 'consultation',
            date: consultation.date,
            time: consultation.time,
            paymentMethod: consultation.paymentMethod,
            amount: '500 EGP',
            action: 'payment'
          })
        });
        
        const emailResult = await response.json();
        console.log('Email API response:', emailResult);
        
        if (emailResult.success) {
          // Update payment email status
          await updateDoc(doc(db, 'consultations', consultationId), { paymentEmailSent: true });
          alert(`Payment ${paymentStatus} and email sent to ${consultation.clientName}`);
        } else {
          alert(`Payment ${paymentStatus} but email failed: ${emailResult.message}`);
        }
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
    }
  };

  const updateWorkshopStatus = async (workshopId: string, status: string) => {
    try {
      const workshop = workshops.find(w => w.id === workshopId);
      
      // Update workshop status
      await updateDoc(doc(db, 'workshop_registrations', workshopId), { status });
      
      if (workshop && status === 'confirmed') {
        // Send confirmation email
        await fetch('/api/send-confirmation-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: workshop.participantEmail,
            name: workshop.participantName,
            type: 'workshop',
            date: 'TBD',
            time: 'TBD',
            workshopName: `Workshop ${workshop.workshopId}`
          })
        });
        
        // Update confirmation email status
        await updateDoc(doc(db, 'workshop_registrations', workshopId), { confirmationEmailSent: true });
        alert(`Workshop confirmed and email sent to ${workshop.participantName}`);
      }
      
      if (workshop && status === 'attended') {
        // Update workshop attendance count
        const workshopStatsRef = doc(db, 'workshop_stats', workshop.workshopId);
        try {
          const statsDoc = await getDocs(query(collection(db, 'workshop_stats'), orderBy('createdAt', 'desc')));
          const existingStats = statsDoc.docs.find(doc => doc.data().workshopId === workshop.workshopId);
          
          if (existingStats) {
            await updateDoc(doc(db, 'workshop_stats', existingStats.id), {
              attendedCount: (existingStats.data().attendedCount || 0) + 1,
              lastUpdated: new Date()
            });
          } else {
            await addDoc(collection(db, 'workshop_stats'), {
              workshopId: workshop.workshopId,
              attendedCount: 1,
              createdAt: new Date(),
              lastUpdated: new Date()
            });
          }
        } catch (error) {
          console.error('Error updating workshop stats:', error);
        }
        
        alert(`${workshop.participantName} marked as attended! Attendance count updated.`);
      }
      
      setWorkshops(prev => prev.map(workshop => 
        workshop.id === workshopId ? { ...workshop, status } : workshop
      ));
    } catch (error) {
      console.error('Error updating workshop status:', error);
    }
  };

  const updateWorkshopPaymentStatus = async (workshopId: string, paymentStatus: string) => {
    try {
      await updateDoc(doc(db, 'workshop_registrations', workshopId), { paymentStatus });
      
      const workshop = workshops.find(w => w.id === workshopId);
      
      setWorkshops(prev => prev.map(workshop => 
        workshop.id === workshopId ? { ...workshop, paymentStatus } : workshop
      ));
      
      if (workshop) {
        const response = await fetch('/api/send-email-gmail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: workshop.participantEmail,
            name: workshop.participantName,
            status: paymentStatus,
            type: 'workshop',
            date: 'TBD',
            time: 'TBD',
            workshopName: `Workshop ${workshop.workshopId}`,
            paymentMethod: workshop.paymentMethod,
            amount: '300 EGP',
            action: 'payment'
          })
        });
        
        const emailResult = await response.json();
        console.log('Email API response:', emailResult);
        
        if (emailResult.success) {
          // Update payment email status
          await updateDoc(doc(db, 'workshop_registrations', workshopId), { paymentEmailSent: true });
          alert(`Payment ${paymentStatus} and email sent to ${workshop.participantName}`);
        } else {
          alert(`Payment ${paymentStatus} but email failed: ${emailResult.message}`);
        }
      }
    } catch (error) {
      console.error('Error updating workshop payment status:', error);
    }
  };

  const addWorkshop = async () => {
    if (!newWorkshop.title || !newWorkshop.description || !newWorkshop.price) {
      alert('Please fill required fields');
      return;
    }
    
    setLoading(true);
    try {
      await addDoc(collection(db, 'workshops'), {
        ...newWorkshop,
        price: parseInt(newWorkshop.price),
        createdAt: new Date(),
        createdBy: currentUser?.uid,
        status: 'active'
      });
      
      setNewWorkshop({ title: '', description: '', price: '', duration: '', image: '' });
      setShowAddWorkshop(false);
      alert('Workshop added successfully!');
    } catch (error) {
      console.error('Error adding workshop:', error);
      alert('Error adding workshop');
    } finally {
      setLoading(false);
    }
  };

  const addConsultant = async () => {
    if (!newConsultant.name || !newConsultant.title || !newConsultant.price) {
      alert('Please fill required fields');
      return;
    }
    
    setLoading(true);
    try {
      await addDoc(collection(db, 'consultants'), {
        ...newConsultant,
        price: parseInt(newConsultant.price),
        createdAt: new Date(),
        createdBy: currentUser?.uid,
        status: 'active'
      });
      
      setNewConsultant({ name: '', title: '', description: '', price: '', image: '', expertise: [] });
      setShowAddConsultant(false);
      alert('Consultant added successfully!');
    } catch (error) {
      console.error('Error adding consultant:', error);
      alert('Error adding consultant');
    } finally {
      setLoading(false);
    }
  };

  const addUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      alert('Please fill all fields');
      return;
    }
    
    // Security validations
    if (!validateEmail(newUser.email)) {
      alert('Please enter a valid email address');
      return;
    }
    
    if (newUser.password.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }
    
    // Sanitize inputs
    const sanitizedName = sanitizeInput(newUser.name);
    const sanitizedEmail = sanitizeInput(newUser.email);
    
    // Rate limiting
    if (!checkRateLimit(currentUser?.uid || 'anonymous', 'add_user')) {
      alert('Too many requests. Please wait a moment.');
      return;
    }

    setLoading(true);
    try {
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, newUser.email, newUser.password);
      
      // Define base permissions based on role
      const basePermissions = {
        admin: ['manage_users', 'manage_content', 'manage_bookings', 'view_analytics', 'manage_settings'],
        editor: ['manage_content', 'manage_bookings'],
        viewer: ['view_analytics']
      };
      
      // For editors, combine base permissions with custom permissions
      let finalPermissions: string[];
      if (newUser.role === 'editor') {
        finalPermissions = [...basePermissions.editor, ...newUser.customPermissions];
      } else {
        finalPermissions = basePermissions[newUser.role];
      }
      
      // Save user data to Firestore
      await addDoc(collection(db, 'team_users'), {
        uid: userCredential.user.uid,
        name: sanitizedName,
        email: sanitizedEmail,
        role: newUser.role,
        permissions: finalPermissions,
        customPermissions: newUser.role === 'editor' ? newUser.customPermissions : [],
        createdAt: new Date(),
        status: 'active',
        createdBy: currentUser?.uid
      });
      
      // Log security event
      await logSecurityEvent('user_created', {
        newUserId: userCredential.user.uid,
        role: newUser.role,
        createdBy: currentUser?.uid,
        timestamp: new Date().toISOString()
      });
      
      setNewUser({ name: '', email: '', password: '', role: 'editor', customPermissions: [] });
      setShowAddUser(false);
      fetchUsers();
      alert('User added successfully!');
    } catch (error: any) {
      console.error('Error adding user:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const updateUserStatus = async (userId: string, status: 'active' | 'inactive') => {
    try {
      await updateDoc(doc(db, 'team_users', userId), { status });
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, status } : user
      ));
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  const deleteTeamUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await updateDoc(doc(db, 'team_users', userId), { status: 'deleted' });
      setUsers(prev => prev.filter(user => user.id !== userId));
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const openEditUser = (user: TeamUser) => {
    setEditingUser({...user});
    setShowEditUser(true);
  };

  const updateUserRole = async () => {
    if (!editingUser) return;
    
    setLoading(true);
    try {
      const basePermissions = {
        admin: ['manage_users', 'manage_content', 'manage_bookings', 'view_analytics', 'manage_settings'],
        editor: ['manage_content', 'manage_bookings'],
        viewer: ['view_analytics']
      };
      
      // For editors, combine base permissions with custom permissions
      const finalPermissions = editingUser.role === 'editor' 
        ? [...basePermissions[editingUser.role], ...(editingUser.customPermissions || [])]
        : basePermissions[editingUser.role];
      
      await updateDoc(doc(db, 'team_users', editingUser.id), {
        name: editingUser.name,
        role: editingUser.role,
        permissions: finalPermissions,
        customPermissions: editingUser.role === 'editor' ? (editingUser.customPermissions || []) : []
      });
      
      setUsers(prev => prev.map(user => 
        user.id === editingUser.id ? editingUser : user
      ));
      
      setShowEditUser(false);
      setEditingUser(null);
      alert('User updated successfully!');
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Error updating user');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // Check if user data exists in localStorage
        const adminUser = localStorage.getItem('adminUser');
        if (adminUser) {
          setCurrentUser(JSON.parse(adminUser));
        } else {
          // If no admin data, redirect to login
          router.push('/admin/login');
        }
      } else {
        // No user signed in, redirect to login
        router.push('/admin/login');
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (activeTab === 'contacts') {
      fetchContacts();
    } else if (activeTab === 'consultations') {
      fetchConsultations();
    } else if (activeTab === 'workshops') {
      fetchWorkshops();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'detailed-stats') {
      fetchConsultations();
      fetchWorkshops();
    }
  }, [activeTab]);

  useEffect(() => {
    if (currentUser) {
      const unsubscribe = setupRealTimeListeners();
      const backupInterval = scheduleAutoBackup();
      
      return () => {
        unsubscribe();
        clearInterval(backupInterval);
      };
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('adminUser');
      router.push('/admin/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'content', label: 'Content Management', icon: Edit },
    { id: 'contacts', label: 'Contact Messages', icon: MessageSquare },
    { id: 'consultations', label: 'Consultations', icon: Calendar },
    { id: 'workshops', label: 'Workshops', icon: GraduationCap },
    { id: 'detailed-stats', label: 'Detailed Stats', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="flex">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-black/20 backdrop-blur-xl border border-white/10 rounded-lg text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        
        {/* Sidebar */}
        <div className={`w-64 bg-black/20 backdrop-blur-xl border-r border-white/10 min-h-screen transition-transform duration-300 ${
          showMobileMenu ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:relative z-40`}>
          <div className="p-6">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white font-lora">
                Next Academy
                <span className="block text-sm text-cyan-400 font-nunito">Admin Panel</span>
              </h1>
              <div className="mt-4 p-3 bg-white/5 rounded-lg">
                <p className="text-white text-sm font-medium">{currentUser.name}</p>
                <p className="text-gray-400 text-xs">{currentUser.email}</p>
                <span className="inline-block mt-1 px-2 py-1 bg-purple-500/20 text-purple-400 text-xs rounded capitalize">
                  {currentUser.role}
                </span>
              </div>
              
              {/* Notifications */}
              <div className="mt-3 relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-full px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Bell className="w-4 h-4" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                
                {showNotifications && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-black/90 backdrop-blur-xl border border-white/20 rounded-lg max-h-80 overflow-y-auto z-50">
                    <div className="p-3 border-b border-white/10 flex justify-between items-center">
                      <span className="text-white text-sm font-medium">Notifications</span>
                      <div className="flex gap-2">
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-cyan-400 hover:text-cyan-300"
                        >
                          Mark all read
                        </button>
                        <button
                          onClick={() => setShowNotifications(false)}
                          className="text-gray-400 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-gray-400 text-sm text-center">No notifications</p>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            onClick={() => markAsRead(notification.id)}
                            className={`p-3 border-b border-white/5 cursor-pointer hover:bg-white/5 ${
                              !notification.read ? 'bg-blue-500/10' : ''
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              <div className={`w-2 h-2 rounded-full mt-2 ${
                                !notification.read ? 'bg-blue-400' : 'bg-gray-600'
                              }`}></div>
                              <div className="flex-1">
                                <p className="text-white text-sm font-medium">{notification.title}</p>
                                <p className="text-gray-300 text-xs">{notification.message}</p>
                                <p className="text-gray-500 text-xs mt-1">
                                  {notification.timestamp?.toDate?.()?.toLocaleString('ar-EG')}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={handleLogout}
                className="mt-3 w-full px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition-colors"
              >
                Logout
              </button>
            </div>
            
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      activeTab === item.id
                        ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400/30 text-cyan-400'
                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Overlay for mobile */}
        {showMobileMenu && (
          <div 
            className="lg:hidden fixed inset-0 bg-black/50 z-30"
            onClick={() => setShowMobileMenu(false)}
          />
        )}
        
        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-8 ml-0 lg:ml-0">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-3xl font-bold text-white mb-8">Dashboard Overview</h2>
                
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                        <MessageSquare className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Contact Messages</p>
                        <p className="text-2xl font-bold text-white">24</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-green-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Consultations</p>
                        <p className="text-2xl font-bold text-white">12</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                        <GraduationCap className="w-6 h-6 text-purple-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Workshop Registrations</p>
                        <p className="text-2xl font-bold text-white">8</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                        <Users className="w-6 h-6 text-cyan-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Total Users</p>
                        <p className="text-2xl font-bold text-white">156</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-6">Recent Activity</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-white">New consultation booking from Ahmed Mohamed</p>
                        <p className="text-gray-400 text-sm">2 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-white">New contact message received</p>
                        <p className="text-gray-400 text-sm">15 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl">
                      <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-white">Workshop registration: Digital Marketing</p>
                        <p className="text-gray-400 text-sm">1 hour ago</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'content' && (
              <div>
                <h2 className="text-3xl font-bold text-white mb-8">Content Management</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Workshops Management */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-white">Workshops</h3>
                      <button
                        onClick={() => setShowAddWorkshop(true)}
                        className="px-4 py-2 bg-purple-500 hover:bg-purple-600 rounded-lg text-white transition-colors flex items-center gap-2"
                      >
                        <GraduationCap className="w-4 h-4" />
                        Add Workshop
                      </button>
                    </div>
                    <p className="text-gray-300 text-sm mb-4">Manage workshop offerings and content</p>
                    <div className="space-y-3">
                      <div className="p-4 bg-white/5 rounded-lg">
                        <h4 className="text-white font-medium">Digital Marketing Workshop</h4>
                        <p className="text-gray-400 text-sm">Learn modern digital marketing strategies</p>
                        <span className="text-cyan-400 text-sm">300 EGP</span>
                      </div>
                      <div className="p-4 bg-white/5 rounded-lg">
                        <h4 className="text-white font-medium">Web Development Bootcamp</h4>
                        <p className="text-gray-400 text-sm">Full-stack web development course</p>
                        <span className="text-cyan-400 text-sm">500 EGP</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Consultants Management */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-white">Consultants</h3>
                      <button
                        onClick={() => setShowAddConsultant(true)}
                        className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-white transition-colors flex items-center gap-2"
                      >
                        <User className="w-4 h-4" />
                        Add Consultant
                      </button>
                    </div>
                    <p className="text-gray-300 text-sm mb-4">Manage consultant profiles and services</p>
                    <div className="space-y-3">
                      <div className="p-4 bg-white/5 rounded-lg">
                        <h4 className="text-white font-medium">Ahmed Hassan</h4>
                        <p className="text-gray-400 text-sm">Business Strategy Consultant</p>
                        <span className="text-cyan-400 text-sm">500 EGP/session</span>
                      </div>
                      <div className="p-4 bg-white/5 rounded-lg">
                        <h4 className="text-white font-medium">Sara Mohamed</h4>
                        <p className="text-gray-400 text-sm">Marketing Expert</p>
                        <span className="text-cyan-400 text-sm">400 EGP/session</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Quick Actions */}
                <div className="mt-8 bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-6">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button className="p-4 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg text-blue-400 transition-colors">
                      <BarChart3 className="w-6 h-6 mx-auto mb-2" />
                      <span className="block text-sm">View Analytics</span>
                    </button>
                    <button className="p-4 bg-green-500/20 hover:bg-green-500/30 rounded-lg text-green-400 transition-colors">
                      <Download className="w-6 h-6 mx-auto mb-2" />
                      <span className="block text-sm">Export Data</span>
                    </button>
                    <button className="p-4 bg-purple-500/20 hover:bg-purple-500/30 rounded-lg text-purple-400 transition-colors">
                      <Settings className="w-6 h-6 mx-auto mb-2" />
                      <span className="block text-sm">Settings</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'contacts' && (
              <div>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-bold text-white">Contact Messages</h2>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Search messages..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="all" className="bg-gray-900">All Status</option>
                      <option value="new" className="bg-gray-900">New</option>
                      <option value="read" className="bg-gray-900">Read</option>
                      <option value="replied" className="bg-gray-900">Replied</option>
                    </select>
                    <button
                      onClick={fetchContacts}
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white transition-colors"
                    >
                      Refresh
                    </button>
                    <button
                      onClick={() => exportToCSV(contacts, 'contacts')}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-white transition-colors flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                  </div>
                </div>
                
                {/* Bulk Actions */}
                {selectedItems.length > 0 && (
                  <div className="mb-4 p-4 bg-blue-500/20 rounded-lg border border-blue-400/30">
                    <div className="flex items-center justify-between">
                      <span className="text-blue-400 font-medium">
                        {selectedItems.length} item(s) selected
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            selectedItems.forEach(id => updateContactStatus(id, 'read'));
                            setSelectedItems([]);
                          }}
                          className="px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded text-sm transition-colors"
                        >
                          Mark as Read
                        </button>
                        <button
                          onClick={() => {
                            selectedItems.forEach(id => updateContactStatus(id, 'replied'));
                            setSelectedItems([]);
                          }}
                          className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded text-sm transition-colors"
                        >
                          Mark as Replied
                        </button>
                        <button
                          onClick={() => setSelectedItems([])}
                          className="px-3 py-1 bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 rounded text-sm transition-colors"
                        >
                          Clear Selection
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {loading ? (
                  <div className="text-center py-20">
                    <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading messages...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {contacts.filter(contact => {
                      const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                          contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                          contact.message.toLowerCase().includes(searchTerm.toLowerCase());
                      const matchesStatus = statusFilter === 'all' || contact.status === statusFilter;
                      return matchesSearch && matchesStatus;
                    }).length === 0 ? (
                      <div className="text-center py-20">
                        <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No contact messages found</p>
                      </div>
                    ) : (
                      contacts.filter(contact => {
                        const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            contact.message.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesStatus = statusFilter === 'all' || contact.status === statusFilter;
                        return matchesSearch && matchesStatus;
                      }).map((contact) => (
                        <div key={contact.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                          <div className="flex justify-between items-start mb-4">
                            <input
                              type="checkbox"
                              checked={selectedItems.includes(contact.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedItems(prev => [...prev, contact.id]);
                                } else {
                                  setSelectedItems(prev => prev.filter(id => id !== contact.id));
                                }
                              }}
                              className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400 mr-4 mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-bold text-white">{contact.name}</h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  contact.status === 'replied' 
                                    ? 'bg-green-500/20 text-green-400' 
                                    : contact.status === 'read'
                                    ? 'bg-blue-500/20 text-blue-400'
                                    : 'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                  {contact.status === 'replied' ? 'Replied' : 
                                   contact.status === 'read' ? 'Read' : 'New'}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-6 text-gray-300 text-sm mb-4">
                                <div className="flex items-center gap-2">
                                  <Mail className="w-4 h-4" />
                                  <a href={`mailto:${contact.email}`} className="hover:text-cyan-400 transition-colors">
                                    {contact.email}
                                  </a>
                                </div>
                                {contact.phone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4" />
                                    <a href={`tel:${contact.phone}`} className="hover:text-cyan-400 transition-colors">
                                      {contact.phone}
                                    </a>
                                  </div>
                                )}
                                <div className="flex items-center gap-2">
                                  <Clock className="w-4 h-4" />
                                  <span>{contact.createdAt?.toDate?.()?.toLocaleDateString() || 'Unknown date'}</span>
                                </div>
                              </div>
                              
                              <div className="bg-white/5 rounded-lg p-4">
                                <p className="text-gray-300 leading-relaxed">{contact.message}</p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 mt-4">
                            <button
                              onClick={() => updateContactStatus(contact.id, 'read')}
                              className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors flex items-center gap-2"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Mark as Read
                            </button>
                            <button
                              onClick={() => updateContactStatus(contact.id, 'replied')}
                              className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-colors flex items-center gap-2"
                            >
                              <CheckCircle className="w-4 h-4" />
                              Mark as Replied
                            </button>
                            <a
                              href={`mailto:${contact.email}?subject=Re: Your message to Next Academy&body=Hi ${contact.name},%0D%0A%0D%0AThank you for contacting Next Academy.%0D%0A%0D%0A`}
                              className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors flex items-center gap-2"
                            >
                              <Mail className="w-4 h-4" />
                              Reply via Email
                            </a>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'consultations' && (
              <div>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-bold text-white">Consultations</h2>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Search consultations..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="all" className="bg-gray-900">All Status</option>
                      <option value="pending" className="bg-gray-900">Pending</option>
                      <option value="confirmed" className="bg-gray-900">Confirmed</option>
                      <option value="completed" className="bg-gray-900">Completed</option>
                    </select>
                    <select
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="all" className="bg-gray-900">All Payments</option>
                      <option value="pending" className="bg-gray-900">Pending</option>
                      <option value="verified" className="bg-gray-900">Verified</option>
                      <option value="rejected" className="bg-gray-900">Rejected</option>
                    </select>
                    <button
                      onClick={fetchConsultations}
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white transition-colors"
                    >
                      Refresh
                    </button>
                    <button
                      onClick={() => exportToCSV(consultations, 'consultations')}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-white transition-colors flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="text-center py-20">
                    <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading consultations...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {consultations.filter(consultation => {
                      const matchesSearch = consultation.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                          consultation.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                          consultation.clientPhone.includes(searchTerm);
                      const matchesStatus = statusFilter === 'all' || consultation.status === statusFilter;
                      const matchesPayment = paymentFilter === 'all' || consultation.paymentStatus === paymentFilter;
                      return matchesSearch && matchesStatus && matchesPayment;
                    }).length === 0 ? (
                      <div className="text-center py-20">
                        <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No consultations found</p>
                      </div>
                    ) : (
                      consultations.filter(consultation => {
                        const matchesSearch = consultation.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            consultation.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            consultation.clientPhone.includes(searchTerm);
                        const matchesStatus = statusFilter === 'all' || consultation.status === statusFilter;
                        const matchesPayment = paymentFilter === 'all' || consultation.paymentStatus === paymentFilter;
                        return matchesSearch && matchesStatus && matchesPayment;
                      }).map((consultation) => (
                        <div key={consultation.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Client Info */}
                            <div className="lg:col-span-2">
                              <div className="flex items-center gap-3 mb-4">
                                <h3 className="text-xl font-bold text-white">{consultation.clientName}</h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  consultation.status === 'confirmed' 
                                    ? 'bg-green-500/20 text-green-400' 
                                    : consultation.status === 'completed'
                                    ? 'bg-blue-500/20 text-blue-400'
                                    : 'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                  {consultation.status === 'confirmed' ? 'Confirmed' : 
                                   consultation.status === 'completed' ? 'Completed' : 'Pending'}
                                </span>
                                {consultation.confirmationEmailSent && (
                                  <span className="px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded text-xs font-medium">
                                    ✉️ Confirmed
                                  </span>
                                )}
                                {consultation.paymentEmailSent && (
                                  <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs font-medium">
                                    💳 Payment Sent
                                  </span>
                                )}
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className="flex items-center gap-2 text-gray-300">
                                  <Mail className="w-4 h-4" />
                                  <a href={`mailto:${consultation.clientEmail}`} className="hover:text-cyan-400 transition-colors">
                                    {consultation.clientEmail}
                                  </a>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                  <Phone className="w-4 h-4" />
                                  <a href={`tel:${consultation.clientPhone}`} className="hover:text-cyan-400 transition-colors">
                                    {consultation.clientPhone}
                                  </a>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                  <CalendarDays className="w-4 h-4" />
                                  <span>{consultation.date} at {consultation.time}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                  <Clock className="w-4 h-4" />
                                  <span>{consultation.createdAt?.toDate?.()?.toLocaleDateString() || 'Unknown date'}</span>
                                </div>
                              </div>
                              
                              {consultation.questions && (
                                <div className="bg-white/5 rounded-lg p-4 mb-4">
                                  <div className="flex items-center gap-2 mb-2">
                                    <MessageCircle className="w-4 h-4 text-cyan-400" />
                                    <span className="text-cyan-400 font-medium">Questions/Notes:</span>
                                  </div>
                                  <p className="text-gray-300">{consultation.questions}</p>
                                </div>
                              )}
                              
                              {/* Progress Tracking */}
                              <div className="bg-white/5 rounded-lg p-4 mb-4">
                                <h4 className="text-cyan-400 font-medium mb-3">Progress Tracking</h4>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                  {[
                                    { key: 'registered', label: 'Registered', icon: '📝' },
                                    { key: 'paymentReceived', label: 'Payment Received', icon: '💳' },
                                    { key: 'paymentVerified', label: 'Payment Verified', icon: '✅' },
                                    { key: 'confirmed', label: 'Confirmed', icon: '📞' },
                                    { key: 'completed', label: 'Completed', icon: '🎯' }
                                  ].map(step => (
                                    <label key={step.key} className="flex items-center gap-2 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={consultation.progressSteps?.[step.key as keyof typeof consultation.progressSteps] || false}
                                        onChange={(e) => updateProgressStep(consultation.id, 'consultation', step.key, e.target.checked)}
                                        className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400"
                                      />
                                      <span className="text-white text-sm">{step.icon} {step.label}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>
                              
                              {/* Team Notes */}
                              <div className="bg-white/5 rounded-lg p-4 mb-4">
                                <h4 className="text-purple-400 font-medium mb-3">Team Notes</h4>
                                
                                {/* Existing Notes */}
                                <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
                                  {consultation.teamNotes ? (
                                    Array.isArray(consultation.teamNotes) ? (
                                      consultation.teamNotes.length > 0 ? (
                                        consultation.teamNotes.map((note) => (
                                          <div key={note.id} className="bg-white/5 rounded-lg p-3 border-l-2 border-purple-400">
                                            <div className="flex items-center gap-2 mb-1">
                                              <span className="text-purple-400 font-medium text-sm">{note.author}</span>
                                              <span className="text-gray-500 text-xs">({note.role})</span>
                                              <span className="text-gray-400 text-xs">
                                                {note.timestamp instanceof Date 
                                                  ? note.timestamp.toLocaleString('ar-EG')
                                                  : note.timestamp?.toDate?.()?.toLocaleString('ar-EG') || new Date().toLocaleString('ar-EG')
                                                }
                                              </span>
                                            </div>
                                            <p className="text-gray-300 text-sm">{note.message}</p>
                                          </div>
                                        ))
                                      ) : (
                                        <p className="text-gray-500 text-sm italic">No team notes yet</p>
                                      )
                                    ) : (
                                      <div className="bg-white/5 rounded-lg p-3 border-l-2 border-yellow-400">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="text-yellow-400 font-medium text-sm">Legacy Note</span>
                                        </div>
                                        <p className="text-gray-300 text-sm">{consultation.teamNotes}</p>
                                      </div>
                                    )
                                  ) : (
                                    <p className="text-gray-500 text-sm italic">No team notes yet</p>
                                  )}
                                </div>
                                
                                {/* Add New Note */}
                                <div className="flex gap-2">
                                  <textarea
                                    value={newNoteInputs[consultation.id] || ''}
                                    onChange={(e) => setNewNoteInputs(prev => ({ ...prev, [consultation.id]: e.target.value }))}
                                    placeholder="Add a new note for the team..."
                                    className="flex-1 p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 resize-none"
                                    rows={2}
                                  />
                                  <button
                                    onClick={() => {
                                      addTeamNote(consultation.id, 'consultation', newNoteInputs[consultation.id] || '');
                                      setNewNoteInputs(prev => ({ ...prev, [consultation.id]: '' }));
                                    }}
                                    className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg transition-colors flex items-center gap-2 self-start"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                    Add
                                  </button>
                                </div>
                              </div>
                              
                              <div className="flex flex-wrap gap-2">
                                <button
                                  onClick={() => updateConsultationStatus(consultation.id, 'confirmed')}
                                  className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Confirm
                                </button>
                                <button
                                  onClick={() => updateConsultationStatus(consultation.id, 'completed')}
                                  className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Mark Complete
                                </button>
                                <a
                                  href={`mailto:${consultation.clientEmail}?subject=Your consultation with Next Academy&body=Hi ${consultation.clientName},%0D%0A%0D%0AThank you for booking a consultation with Next Academy.%0D%0A%0D%0A`}
                                  className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <Mail className="w-4 h-4" />
                                  Email Client
                                </a>
                                <a
                                  href={`https://wa.me/2${consultation.clientPhone.replace(/[^0-9]/g, '').replace(/^0/, '')}?text=Hi ${consultation.clientName}, this is Next Academy regarding your consultation booking on ${consultation.date} at ${consultation.time}.`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-4 py-2 bg-green-600/20 hover:bg-green-600/30 text-green-400 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <FaWhatsapp className="w-4 h-4" />
                                  WhatsApp
                                </a>
                              </div>
                            </div>
                            
                            {/* Payment Info */}
                            <div className="bg-white/5 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-4">
                                <CreditCard className="w-5 h-5 text-purple-400" />
                                <span className="text-purple-400 font-medium">Payment Info</span>
                              </div>
                              
                              {consultation.paymentMethod ? (
                                <div className="space-y-3">
                                  <div>
                                    <span className="text-gray-400 text-sm">Method:</span>
                                    <p className="text-white capitalize">{consultation.paymentMethod}</p>
                                  </div>
                                  
                                  <div>
                                    <span className="text-gray-400 text-sm">Status:</span>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                                        consultation.paymentStatus === 'verified' 
                                          ? 'bg-green-500/20 text-green-400' 
                                          : consultation.paymentStatus === 'rejected'
                                          ? 'bg-red-500/20 text-red-400'
                                          : 'bg-yellow-500/20 text-yellow-400'
                                      }`}>
                                        {consultation.paymentStatus === 'verified' ? 'Verified' : 
                                         consultation.paymentStatus === 'rejected' ? 'Rejected' : 'Pending'}
                                      </span>
                                    </div>
                                  </div>
                                  
                                  {consultation.paymentReceiptUrl && (
                                    <div>
                                      <span className="text-gray-400 text-sm">Receipt:</span>
                                      <div className="mt-2">
                                        <button
                                          onClick={() => setSelectedImage(consultation.paymentReceiptUrl!)}
                                          className="w-full h-32 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/50 transition-colors flex items-center justify-center group"
                                        >
                                          <Eye className="w-6 h-6 text-gray-400 group-hover:text-cyan-400" />
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                  
                                  <div className="flex gap-2 mt-4">
                                    <button
                                      onClick={() => updatePaymentStatus(consultation.id, 'verified')}
                                      className="flex-1 px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded text-xs transition-colors"
                                    >
                                      Verify
                                    </button>
                                    <button
                                      onClick={() => updatePaymentStatus(consultation.id, 'rejected')}
                                      className="flex-1 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-xs transition-colors"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-gray-400 text-sm">No payment info yet</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'workshops' && (
              <div>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-bold text-white">Workshop Registrations</h2>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Search workshops..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="all" className="bg-gray-900">All Status</option>
                      <option value="registered" className="bg-gray-900">Registered</option>
                      <option value="confirmed" className="bg-gray-900">Confirmed</option>
                      <option value="attended" className="bg-gray-900">Attended</option>
                    </select>
                    <select
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="all" className="bg-gray-900">All Payments</option>
                      <option value="pending" className="bg-gray-900">Pending</option>
                      <option value="verified" className="bg-gray-900">Verified</option>
                      <option value="rejected" className="bg-gray-900">Rejected</option>
                    </select>
                    <button
                      onClick={fetchWorkshops}
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white transition-colors"
                    >
                      Refresh
                    </button>
                    <button
                      onClick={() => exportToCSV(workshops, 'workshops')}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-white transition-colors flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="text-center py-20">
                    <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading workshop registrations...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {workshops.filter(workshop => {
                      const matchesSearch = workshop.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                          workshop.participantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                          workshop.workshopId.toLowerCase().includes(searchTerm.toLowerCase());
                      const matchesStatus = statusFilter === 'all' || workshop.status === statusFilter;
                      const matchesPayment = paymentFilter === 'all' || workshop.paymentStatus === paymentFilter;
                      return matchesSearch && matchesStatus && matchesPayment;
                    }).length === 0 ? (
                      <div className="text-center py-20">
                        <GraduationCap className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No workshop registrations found</p>
                      </div>
                    ) : (
                      workshops.filter(workshop => {
                        const matchesSearch = workshop.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            workshop.participantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            workshop.workshopId.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesStatus = statusFilter === 'all' || workshop.status === statusFilter;
                        const matchesPayment = paymentFilter === 'all' || workshop.paymentStatus === paymentFilter;
                        return matchesSearch && matchesStatus && matchesPayment;
                      }).map((workshop) => (
                        <div key={workshop.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Participant Info */}
                            <div className="lg:col-span-2">
                              <div className="flex items-center gap-3 mb-4">
                                <h3 className="text-xl font-bold text-white">{workshop.participantName}</h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  workshop.status === 'confirmed' 
                                    ? 'bg-green-500/20 text-green-400' 
                                    : workshop.status === 'attended'
                                    ? 'bg-blue-500/20 text-blue-400'
                                    : 'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                  {workshop.status === 'confirmed' ? 'Confirmed' : 
                                   workshop.status === 'attended' ? 'Attended' : 'Registered'}
                                </span>
                                {workshop.confirmationEmailSent && (
                                  <span className="px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded text-xs font-medium">
                                    ✉️ Confirmed
                                  </span>
                                )}
                                {workshop.paymentEmailSent && (
                                  <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs font-medium">
                                    💳 Payment Sent
                                  </span>
                                )}
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className="flex items-center gap-2 text-gray-300">
                                  <Mail className="w-4 h-4" />
                                  <a href={`mailto:${workshop.participantEmail}`} className="hover:text-cyan-400 transition-colors">
                                    {workshop.participantEmail}
                                  </a>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                  <Phone className="w-4 h-4" />
                                  <a href={`tel:${workshop.participantPhone}`} className="hover:text-cyan-400 transition-colors">
                                    {workshop.participantPhone}
                                  </a>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                  <GraduationCap className="w-4 h-4" />
                                  <span>Workshop ID: {workshop.workshopId}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                  <Users className="w-4 h-4" />
                                  <span>Attended: {workshopStats[workshop.workshopId] || 0} participants</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-300">
                                  <Clock className="w-4 h-4" />
                                  <span>{workshop.registrationDate?.toDate?.()?.toLocaleDateString() || 'Unknown date'}</span>
                                </div>
                              </div>
                              
                              {workshop.questions && (
                                <div className="bg-white/5 rounded-lg p-4 mb-4">
                                  <div className="flex items-center gap-2 mb-2">
                                    <MessageCircle className="w-4 h-4 text-cyan-400" />
                                    <span className="text-cyan-400 font-medium">Questions/Notes:</span>
                                  </div>
                                  <p className="text-gray-300">{workshop.questions}</p>
                                </div>
                              )}
                              
                              {/* Progress Tracking */}
                              <div className="bg-white/5 rounded-lg p-4 mb-4">
                                <h4 className="text-cyan-400 font-medium mb-3">Progress Tracking</h4>
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                  {[
                                    { key: 'registered', label: 'Registered', icon: '📝' },
                                    { key: 'paymentReceived', label: 'Payment Received', icon: '💳' },
                                    { key: 'paymentVerified', label: 'Payment Verified', icon: '✅' },
                                    { key: 'confirmed', label: 'Confirmed', icon: '📞' },
                                    { key: 'attended', label: 'Attended', icon: '🎯' }
                                  ].map(step => (
                                    <label key={step.key} className="flex items-center gap-2 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={workshop.progressSteps?.[step.key as keyof typeof workshop.progressSteps] || false}
                                        onChange={(e) => updateProgressStep(workshop.id, 'workshop', step.key, e.target.checked)}
                                        className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400"
                                      />
                                      <span className="text-white text-sm">{step.icon} {step.label}</span>
                                    </label>
                                  ))}
                                </div>
                              </div>
                              
                              {/* Team Notes */}
                              <div className="bg-white/5 rounded-lg p-4 mb-4">
                                <h4 className="text-purple-400 font-medium mb-3">Team Notes</h4>
                                
                                {/* Existing Notes */}
                                <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
                                  {workshop.teamNotes ? (
                                    Array.isArray(workshop.teamNotes) ? (
                                      workshop.teamNotes.length > 0 ? (
                                        workshop.teamNotes.map((note) => (
                                          <div key={note.id} className="bg-white/5 rounded-lg p-3 border-l-2 border-purple-400">
                                            <div className="flex items-center gap-2 mb-1">
                                              <span className="text-purple-400 font-medium text-sm">{note.author}</span>
                                              <span className="text-gray-500 text-xs">({note.role})</span>
                                              <span className="text-gray-400 text-xs">
                                                {note.timestamp instanceof Date 
                                                  ? note.timestamp.toLocaleString('ar-EG')
                                                  : note.timestamp?.toDate?.()?.toLocaleString('ar-EG') || new Date().toLocaleString('ar-EG')
                                                }
                                              </span>
                                            </div>
                                            <p className="text-gray-300 text-sm">{note.message}</p>
                                          </div>
                                        ))
                                      ) : (
                                        <p className="text-gray-500 text-sm italic">No team notes yet</p>
                                      )
                                    ) : (
                                      <div className="bg-white/5 rounded-lg p-3 border-l-2 border-yellow-400">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="text-yellow-400 font-medium text-sm">Legacy Note</span>
                                        </div>
                                        <p className="text-gray-300 text-sm">{workshop.teamNotes}</p>
                                      </div>
                                    )
                                  ) : (
                                    <p className="text-gray-500 text-sm italic">No team notes yet</p>
                                  )}
                                </div>
                                
                                {/* Add New Note */}
                                <div className="flex gap-2">
                                  <textarea
                                    value={newNoteInputs[workshop.id] || ''}
                                    onChange={(e) => setNewNoteInputs(prev => ({ ...prev, [workshop.id]: e.target.value }))}
                                    placeholder="Add a new note for the team..."
                                    className="flex-1 p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 resize-none"
                                    rows={2}
                                  />
                                  <button
                                    onClick={() => {
                                      addTeamNote(workshop.id, 'workshop', newNoteInputs[workshop.id] || '');
                                      setNewNoteInputs(prev => ({ ...prev, [workshop.id]: '' }));
                                    }}
                                    className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg transition-colors flex items-center gap-2 self-start"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                    Add
                                  </button>
                                </div>
                              </div>
                              
                              <div className="flex flex-wrap gap-2">
                                <button
                                  onClick={() => updateWorkshopStatus(workshop.id, 'confirmed')}
                                  className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Confirm
                                </button>
                                <button
                                  onClick={() => updateWorkshopStatus(workshop.id, 'attended')}
                                  className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Mark Attended
                                </button>
                                <a
                                  href={`mailto:${workshop.participantEmail}?subject=Workshop Details - ${workshop.workshopId}&body=Hi ${workshop.participantName},%0D%0A%0D%0AThank you for registering for our workshop: ${workshop.workshopId}%0D%0A%0D%0A📅 Workshop Details:%0D%0A- Date: TBD%0D%0A- Time: TBD%0D%0A- Location: Next Academy%0D%0A%0D%0A📱 Join our WhatsApp group for updates:%0D%0Ahttps://chat.whatsapp.com/workshop-group%0D%0A%0D%0AIf you have any questions, feel free to contact us:%0D%0AWhatsApp: https://wa.me/+201234567890%0D%0A%0D%0ABest regards,%0D%0ANext Academy Team`}
                                  className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <Mail className="w-4 h-4" />
                                  Email Participant
                                </a>
                                <a
                                  href={`https://wa.me/2${workshop.participantPhone.replace(/[^0-9]/g, '').replace(/^0/, '')}?text=Hi ${workshop.participantName}, this is Next Academy regarding your workshop registration for: ${workshop.workshopId}. Here's the WhatsApp group link: https://chat.whatsapp.com/workshop-group`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-4 py-2 bg-green-600/20 hover:bg-green-600/30 text-green-400 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <FaWhatsapp className="w-4 h-4" />
                                  WhatsApp
                                </a>
                              </div>
                            </div>
                            
                            {/* Payment Info */}
                            <div className="bg-white/5 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-4">
                                <CreditCard className="w-5 h-5 text-purple-400" />
                                <span className="text-purple-400 font-medium">Payment Info</span>
                              </div>
                              
                              {workshop.paymentMethod ? (
                                <div className="space-y-3">
                                  <div>
                                    <span className="text-gray-400 text-sm">Method:</span>
                                    <p className="text-white capitalize">{workshop.paymentMethod}</p>
                                  </div>
                                  
                                  <div>
                                    <span className="text-gray-400 text-sm">Status:</span>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                                        workshop.paymentStatus === 'verified' 
                                          ? 'bg-green-500/20 text-green-400' 
                                          : workshop.paymentStatus === 'rejected'
                                          ? 'bg-red-500/20 text-red-400'
                                          : 'bg-yellow-500/20 text-yellow-400'
                                      }`}>
                                        {workshop.paymentStatus === 'verified' ? 'Verified' : 
                                         workshop.paymentStatus === 'rejected' ? 'Rejected' : 'Pending'}
                                      </span>
                                    </div>
                                  </div>
                                  
                                  {workshop.paymentReceiptUrl && (
                                    <div>
                                      <span className="text-gray-400 text-sm">Receipt:</span>
                                      <div className="mt-2">
                                        <button
                                          onClick={() => setSelectedImage(workshop.paymentReceiptUrl!)}
                                          className="w-full h-32 bg-white/5 rounded-lg border border-white/10 hover:border-cyan-400/50 transition-colors flex items-center justify-center group"
                                        >
                                          <Eye className="w-6 h-6 text-gray-400 group-hover:text-cyan-400" />
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                  
                                  <div className="flex gap-2 mt-4">
                                    <button
                                      onClick={() => updateWorkshopPaymentStatus(workshop.id, 'verified')}
                                      className="flex-1 px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded text-xs transition-colors"
                                    >
                                      Verify
                                    </button>
                                    <button
                                      onClick={() => updateWorkshopPaymentStatus(workshop.id, 'rejected')}
                                      className="flex-1 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded text-xs transition-colors"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-gray-400 text-sm">No payment info yet</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'users' && (
              <div>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-bold text-white">Team Management</h2>
                  <div className="flex gap-3">
                    <button
                      onClick={fetchUsers}
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white transition-colors"
                    >
                      Refresh
                    </button>
                    <button
                      onClick={() => setShowAddUser(true)}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-white transition-colors flex items-center gap-2"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add User
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="text-center py-20">
                    <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading team members...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {users.length === 0 ? (
                      <div className="col-span-full text-center py-20">
                        <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No team members yet</p>
                      </div>
                    ) : (
                      users.map((user) => (
                        <div key={user.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full flex items-center justify-center">
                              <User className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-bold text-white">{user.name}</h3>
                              <p className="text-gray-400 text-sm">{user.email}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                user.status === 'active' 
                                  ? 'bg-green-500/20 text-green-400' 
                                  : 'bg-red-500/20 text-red-400'
                              }`}>
                                {user.status}
                              </span>
                            </div>
                          </div>
                          
                          <div className="mb-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Shield className="w-4 h-4 text-purple-400" />
                              <span className="text-purple-400 font-medium capitalize">{user.role}</span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {user.permissions?.map((permission) => (
                                <span key={permission} className="px-2 py-1 bg-white/5 rounded text-xs text-gray-300">
                                  {permission.replace('_', ' ')}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <div className="text-xs text-gray-400 mb-4">
                            <p>Created: {user.createdAt?.toDate?.()?.toLocaleDateString() || 'Unknown'}</p>
                            {user.lastLogin && (
                              <p>Last login: {user.lastLogin?.toDate?.()?.toLocaleDateString()}</p>
                            )}
                          </div>
                          
                          <div className="flex gap-2">
                            <button
                              onClick={() => openEditUser(user)}
                              className="flex-1 px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-xs transition-colors flex items-center justify-center gap-1"
                            >
                              <Edit className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              onClick={() => updateUserStatus(user.id, user.status === 'active' ? 'inactive' : 'active')}
                              className={`px-3 py-2 rounded-lg text-xs transition-colors ${
                                user.status === 'active'
                                  ? 'bg-red-500/20 hover:bg-red-500/30 text-red-400'
                                  : 'bg-green-500/20 hover:bg-green-500/30 text-green-400'
                              }`}
                            >
                              {user.status === 'active' ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => deleteTeamUser(user.id)}
                              className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'detailed-stats' && (
              <div>
                <h2 className="text-3xl font-bold text-white mb-8">Detailed Statistics</h2>
                
                {/* Consultations Stats */}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-cyan-400 mb-6">Consultations Overview</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-400">
                          {consultations.length}
                        </div>
                        <div className="text-gray-400 text-sm">Total Registered</div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-400">
                          {consultations.filter(c => c.paymentStatus === 'verified').length}
                        </div>
                        <div className="text-gray-400 text-sm">Payment Verified</div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-400">
                          {consultations.filter(c => c.paymentStatus === 'pending' || !c.paymentStatus).length}
                        </div>
                        <div className="text-gray-400 text-sm">Pending Payment</div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-400">
                          {consultations.filter(c => c.status === 'confirmed').length}
                        </div>
                        <div className="text-gray-400 text-sm">Confirmed</div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-cyan-400">
                          {consultations.filter(c => c.status === 'completed').length}
                        </div>
                        <div className="text-gray-400 text-sm">Completed</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Workshops Stats */}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-purple-400 mb-6">Workshops Overview</h3>
                  
                  {/* Overall Workshop Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-400">
                          {workshops.length}
                        </div>
                        <div className="text-gray-400 text-sm">Total Registered</div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-400">
                          {workshops.filter(w => w.paymentStatus === 'verified').length}
                        </div>
                        <div className="text-gray-400 text-sm">Payment Verified</div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-400">
                          {workshops.filter(w => w.paymentStatus === 'pending' || !w.paymentStatus).length}
                        </div>
                        <div className="text-gray-400 text-sm">Pending Payment</div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-400">
                          {workshops.filter(w => w.status === 'confirmed').length}
                        </div>
                        <div className="text-gray-400 text-sm">Confirmed</div>
                      </div>
                    </div>
                    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-cyan-400">
                          {workshops.filter(w => w.status === 'attended').length}
                        </div>
                        <div className="text-gray-400 text-sm">Attended</div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Individual Workshop Stats */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h4 className="text-xl font-bold text-white mb-4">Individual Workshop Statistics</h4>
                    <div className="space-y-4">
                      {Array.from(new Set(workshops.map(w => w.workshopId))).map(workshopId => {
                        const workshopRegistrations = workshops.filter(w => w.workshopId === workshopId);
                        return (
                          <div key={workshopId} className="bg-white/5 rounded-lg p-4">
                            <h5 className="text-lg font-bold text-purple-400 mb-3">Workshop: {workshopId}</h5>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                              <div className="text-center">
                                <div className="text-xl font-bold text-blue-400">{workshopRegistrations.length}</div>
                                <div className="text-gray-400 text-xs">Registered</div>
                              </div>
                              <div className="text-center">
                                <div className="text-xl font-bold text-green-400">
                                  {workshopRegistrations.filter(w => w.paymentStatus === 'verified').length}
                                </div>
                                <div className="text-gray-400 text-xs">Paid</div>
                              </div>
                              <div className="text-center">
                                <div className="text-xl font-bold text-yellow-400">
                                  {workshopRegistrations.filter(w => w.paymentStatus === 'pending' || !w.paymentStatus).length}
                                </div>
                                <div className="text-gray-400 text-xs">Pending Payment</div>
                              </div>
                              <div className="text-center">
                                <div className="text-xl font-bold text-purple-400">
                                  {workshopRegistrations.filter(w => w.status === 'confirmed').length}
                                </div>
                                <div className="text-gray-400 text-xs">Confirmed</div>
                              </div>
                              <div className="text-center">
                                <div className="text-xl font-bold text-cyan-400">
                                  {workshopRegistrations.filter(w => w.status === 'attended').length}
                                </div>
                                <div className="text-gray-400 text-xs">Attended</div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div>
                <h2 className="text-3xl font-bold text-white mb-8">Analytics Dashboard</h2>
                
                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                        <MessageSquare className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Total Contacts</p>
                        <p className="text-2xl font-bold text-white">{contacts.length}</p>
                        <p className="text-green-400 text-xs">+{contacts.filter(c => {
                          const today = new Date();
                          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                          return c.createdAt?.toDate?.() > weekAgo;
                        }).length} this week</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-green-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Total Consultations</p>
                        <p className="text-2xl font-bold text-white">{consultations.length}</p>
                        <p className="text-green-400 text-xs">+{consultations.filter(c => {
                          const today = new Date();
                          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                          return c.createdAt?.toDate?.() > weekAgo;
                        }).length} this week</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                        <GraduationCap className="w-6 h-6 text-purple-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Workshop Registrations</p>
                        <p className="text-2xl font-bold text-white">{workshops.length}</p>
                        <p className="text-green-400 text-xs">+{workshops.filter(w => {
                          const today = new Date();
                          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                          return w.registrationDate?.toDate?.() > weekAgo;
                        }).length} this week</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                        <DollarSign className="w-6 h-6 text-cyan-400" />
                      </div>
                      <div>
                        <p className="text-gray-400 text-sm">Revenue (Est.)</p>
                        <p className="text-2xl font-bold text-white">
                          {(consultations.filter(c => c.paymentStatus === 'verified').length * 500) + 
                           (workshops.filter(w => w.paymentStatus === 'verified').length * 300)} EGP
                        </p>
                        <p className="text-green-400 text-xs">Verified payments</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Status Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                  {/* Consultation Status */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-4">Consultation Status</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Pending</span>
                        <span className="text-yellow-400 font-bold">
                          {consultations.filter(c => c.status === 'pending' || !c.status).length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Confirmed</span>
                        <span className="text-green-400 font-bold">
                          {consultations.filter(c => c.status === 'confirmed').length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Completed</span>
                        <span className="text-blue-400 font-bold">
                          {consultations.filter(c => c.status === 'completed').length}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Payment Status */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-4">Payment Status</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Pending Verification</span>
                        <span className="text-yellow-400 font-bold">
                          {[...consultations, ...workshops].filter(item => 
                            item.paymentStatus === 'pending' || !item.paymentStatus
                          ).length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Verified</span>
                        <span className="text-green-400 font-bold">
                          {[...consultations, ...workshops].filter(item => 
                            item.paymentStatus === 'verified'
                          ).length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300">Rejected</span>
                        <span className="text-red-400 font-bold">
                          {[...consultations, ...workshops].filter(item => 
                            item.paymentStatus === 'rejected'
                          ).length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Recent Activity */}
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-6">Recent Activity (Last 7 Days)</h3>
                  <div className="space-y-4">
                    {[...consultations, ...workshops, ...contacts]
                      .filter(item => {
                        const itemDate = ('createdAt' in item ? item.createdAt?.toDate?.() : null) || 
                                        ('registrationDate' in item ? item.registrationDate?.toDate?.() : null);
                        if (!itemDate) return false;
                        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                        return itemDate > weekAgo;
                      })
                      .sort((a, b) => {
                        const dateA = ('createdAt' in a ? a.createdAt?.toDate?.() : null) || 
                                      ('registrationDate' in a ? a.registrationDate?.toDate?.() : null) || new Date(0);
                        const dateB = ('createdAt' in b ? b.createdAt?.toDate?.() : null) || 
                                      ('registrationDate' in b ? b.registrationDate?.toDate?.() : null) || new Date(0);
                        return dateB.getTime() - dateA.getTime();
                      })
                      .slice(0, 10)
                      .map((item, index) => {
                        const isConsultation = 'clientName' in item;
                        const isWorkshop = 'participantName' in item;
                        const isContact = 'message' in item;
                        
                        return (
                          <div key={index} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg">
                            <div className={`w-2 h-2 rounded-full ${
                              isConsultation ? 'bg-green-400' : 
                              isWorkshop ? 'bg-purple-400' : 'bg-blue-400'
                            }`}></div>
                            <div className="flex-1">
                              <p className="text-white text-sm">
                                {isConsultation && `New consultation: ${(item as any).clientName}`}
                                {isWorkshop && `Workshop registration: ${(item as any).participantName} - ${(item as any).workshopId}`}
                                {isContact && `New contact: ${(item as any).name}`}
                              </p>
                              <p className="text-gray-400 text-xs">
                                {(('createdAt' in item ? item.createdAt?.toDate?.() : null) || 
                                  ('registrationDate' in item ? item.registrationDate?.toDate?.() : null))?.toLocaleString('ar-EG')}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h2 className="text-3xl font-bold text-white mb-8">System Settings</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* General Settings */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-6">General Settings</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Academy Name</label>
                        <input
                          type="text"
                          defaultValue="Next Academy"
                          className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Contact Email</label>
                        <input
                          type="email"
                          defaultValue="nextacademyedu@gmail.com"
                          className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Phone Number</label>
                        <input
                          type="tel"
                          defaultValue="+20 100 000 0000"
                          className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Pricing Settings */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-6">Pricing Settings</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Consultation Price (EGP)</label>
                        <input
                          type="number"
                          defaultValue="500"
                          className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Workshop Price (EGP)</label>
                        <input
                          type="number"
                          defaultValue="300"
                          className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Currency</label>
                        <select className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400">
                          <option value="EGP" className="bg-gray-900">Egyptian Pound (EGP)</option>
                          <option value="USD" className="bg-gray-900">US Dollar (USD)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  
                  {/* Email Settings */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-6">Email Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Auto-send confirmation emails</span>
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Auto-send payment notifications</span>
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Send daily reports</span>
                        <input type="checkbox" className="w-5 h-5 text-cyan-400" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Security Settings */}
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="text-xl font-bold text-white mb-6">Security Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Two-factor authentication</span>
                        <input type="checkbox" className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">Login notifications</span>
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm font-medium mb-2">Session timeout (minutes)</label>
                        <input
                          type="number"
                          defaultValue="60"
                          className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Backup Section */}
                <div className="mt-8 bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Data Backup
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={async () => {
                        const success = await downloadBackup();
                        if (success) {
                          alert('Backup downloaded successfully!');
                        } else {
                          alert('Backup failed. Please try again.');
                        }
                      }}
                      className="px-6 py-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download Backup
                    </button>
                    <div className="text-center">
                      <p className="text-gray-300 text-sm mb-2">Auto Backup: Enabled</p>
                      <p className="text-gray-400 text-xs">Last backup: {new Date().toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
                
                {/* Save Button */}
                <div className="mt-8 text-center">
                  <button className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg text-white font-semibold hover:scale-105 transition-transform">
                    Save Settings
                  </button>
                </div>
              </div>
            )}

            {activeTab !== 'overview' && activeTab !== 'content' && activeTab !== 'contacts' && activeTab !== 'consultations' && activeTab !== 'workshops' && activeTab !== 'users' && activeTab !== 'detailed-stats' && activeTab !== 'analytics' && activeTab !== 'settings' && (
              <div className="text-center py-20">
                <h2 className="text-3xl font-bold text-white mb-4">
                  {menuItems.find(item => item.id === activeTab)?.label}
                </h2>
                <p className="text-gray-400">This section is under development...</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
      
      {/* Edit User Modal */}
      {showEditUser && editingUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/20 backdrop-blur-xl border border-white/20 rounded-3xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-white mb-6">Edit Team Member</h3>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={editingUser.name}
                onChange={(e) => setEditingUser({...editingUser, name: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <input
                type="email"
                placeholder="Email Address"
                value={editingUser.email}
                disabled
                className="w-full p-3 bg-white/5 border border-white/10 rounded-lg text-gray-400 cursor-not-allowed"
              />
              
              <div className="space-y-3">
                <label className="text-white font-medium">Role:</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="radio"
                      name="role"
                      value="viewer"
                      checked={editingUser.role === 'viewer'}
                      onChange={(e) => setEditingUser({...editingUser, role: e.target.value as 'admin' | 'editor' | 'viewer', customPermissions: []})}
                      className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 focus:ring-cyan-400 focus:ring-2"
                    />
                    <div>
                      <div className="text-white font-medium">Viewer</div>
                      <div className="text-gray-400 text-sm">View analytics only</div>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-3 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="radio"
                      name="role"
                      value="editor"
                      checked={editingUser.role === 'editor'}
                      onChange={(e) => setEditingUser({...editingUser, role: e.target.value as 'admin' | 'editor' | 'viewer'})}
                      className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 focus:ring-cyan-400 focus:ring-2"
                    />
                    <div>
                      <div className="text-white font-medium">Editor</div>
                      <div className="text-gray-400 text-sm">Manage content & bookings + custom permissions</div>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-3 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="radio"
                      name="role"
                      value="admin"
                      checked={editingUser.role === 'admin'}
                      onChange={(e) => setEditingUser({...editingUser, role: e.target.value as 'admin' | 'editor' | 'viewer', customPermissions: []})}
                      className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 focus:ring-cyan-400 focus:ring-2"
                    />
                    <div>
                      <div className="text-white font-medium">Admin</div>
                      <div className="text-gray-400 text-sm">Full access to everything</div>
                    </div>
                  </label>
                </div>
              </div>
              
              {editingUser.role === 'editor' && (
                <div className="space-y-3">
                  <label className="text-white font-medium">Additional Permissions for Editor:</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-2 bg-white/5 rounded cursor-pointer hover:bg-white/10 transition-colors">
                      <input
                        type="checkbox"
                        checked={(editingUser.customPermissions || []).includes('view_analytics')}
                        onChange={(e) => {
                          const permissions = editingUser.customPermissions || [];
                          if (e.target.checked) {
                            setEditingUser({...editingUser, customPermissions: [...permissions, 'view_analytics']});
                          } else {
                            setEditingUser({...editingUser, customPermissions: permissions.filter(p => p !== 'view_analytics')});
                          }
                        }}
                        className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400 focus:ring-2"
                      />
                      <span className="text-white text-sm">View Analytics</span>
                    </label>
                    
                    <label className="flex items-center gap-3 p-2 bg-white/5 rounded cursor-pointer hover:bg-white/10 transition-colors">
                      <input
                        type="checkbox"
                        checked={(editingUser.customPermissions || []).includes('manage_users')}
                        onChange={(e) => {
                          const permissions = editingUser.customPermissions || [];
                          if (e.target.checked) {
                            setEditingUser({...editingUser, customPermissions: [...permissions, 'manage_users']});
                          } else {
                            setEditingUser({...editingUser, customPermissions: permissions.filter(p => p !== 'manage_users')});
                          }
                        }}
                        className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400 focus:ring-2"
                      />
                      <span className="text-white text-sm">Manage Users</span>
                    </label>
                    
                    <label className="flex items-center gap-3 p-2 bg-white/5 rounded cursor-pointer hover:bg-white/10 transition-colors">
                      <input
                        type="checkbox"
                        checked={(editingUser.customPermissions || []).includes('manage_settings')}
                        onChange={(e) => {
                          const permissions = editingUser.customPermissions || [];
                          if (e.target.checked) {
                            setEditingUser({...editingUser, customPermissions: [...permissions, 'manage_settings']});
                          } else {
                            setEditingUser({...editingUser, customPermissions: permissions.filter(p => p !== 'manage_settings')});
                          }
                        }}
                        className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400 focus:ring-2"
                      />
                      <span className="text-white text-sm">Manage Settings</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowEditUser(false)}
                className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={updateUserRole}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-white transition-colors disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update User'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/20 backdrop-blur-xl border border-white/20 rounded-3xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-white mb-6">Add Team Member</h3>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={newUser.name}
                onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <input
                type="email"
                placeholder="Email Address"
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <input
                type="password"
                placeholder="Password"
                value={newUser.password}
                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <div className="space-y-3">
                <label className="text-white font-medium">Role:</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="radio"
                      name="newUserRole"
                      value="viewer"
                      checked={newUser.role === 'viewer'}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value as 'admin' | 'editor' | 'viewer', customPermissions: []})}
                      className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 focus:ring-cyan-400 focus:ring-2"
                    />
                    <div>
                      <div className="text-white font-medium">Viewer</div>
                      <div className="text-gray-400 text-sm">View analytics only</div>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-3 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="radio"
                      name="newUserRole"
                      value="editor"
                      checked={newUser.role === 'editor'}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value as 'admin' | 'editor' | 'viewer'})}
                      className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 focus:ring-cyan-400 focus:ring-2"
                    />
                    <div>
                      <div className="text-white font-medium">Editor</div>
                      <div className="text-gray-400 text-sm">Manage content & bookings + custom permissions</div>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 p-3 bg-white/5 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="radio"
                      name="newUserRole"
                      value="admin"
                      checked={newUser.role === 'admin'}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value as 'admin' | 'editor' | 'viewer', customPermissions: []})}
                      className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 focus:ring-cyan-400 focus:ring-2"
                    />
                    <div>
                      <div className="text-white font-medium">Admin</div>
                      <div className="text-gray-400 text-sm">Full access to everything</div>
                    </div>
                  </label>
                </div>
              </div>
              
              {newUser.role === 'editor' && (
                <div className="space-y-3">
                  <label className="text-white font-medium">Additional Permissions for Editor:</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-2 bg-white/5 rounded cursor-pointer hover:bg-white/10 transition-colors">
                      <input
                        type="checkbox"
                        checked={newUser.customPermissions.includes('view_analytics')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewUser({...newUser, customPermissions: [...newUser.customPermissions, 'view_analytics']});
                          } else {
                            setNewUser({...newUser, customPermissions: newUser.customPermissions.filter(p => p !== 'view_analytics')});
                          }
                        }}
                        className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400 focus:ring-2"
                      />
                      <span className="text-white text-sm">View Analytics</span>
                    </label>
                    
                    <label className="flex items-center gap-3 p-2 bg-white/5 rounded cursor-pointer hover:bg-white/10 transition-colors">
                      <input
                        type="checkbox"
                        checked={newUser.customPermissions.includes('manage_users')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewUser({...newUser, customPermissions: [...newUser.customPermissions, 'manage_users']});
                          } else {
                            setNewUser({...newUser, customPermissions: newUser.customPermissions.filter(p => p !== 'manage_users')});
                          }
                        }}
                        className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400 focus:ring-2"
                      />
                      <span className="text-white text-sm">Manage Users</span>
                    </label>
                    
                    <label className="flex items-center gap-3 p-2 bg-white/5 rounded cursor-pointer hover:bg-white/10 transition-colors">
                      <input
                        type="checkbox"
                        checked={newUser.customPermissions.includes('manage_settings')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewUser({...newUser, customPermissions: [...newUser.customPermissions, 'manage_settings']});
                          } else {
                            setNewUser({...newUser, customPermissions: newUser.customPermissions.filter(p => p !== 'manage_settings')});
                          }
                        }}
                        className="w-4 h-4 text-cyan-400 bg-transparent border-2 border-white/30 rounded focus:ring-cyan-400 focus:ring-2"
                      />
                      <span className="text-white text-sm">Manage Settings</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddUser(false)}
                className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addUser}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-white transition-colors disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add User'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Add Workshop Modal */}
      {showAddWorkshop && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/20 backdrop-blur-xl border border-white/20 rounded-3xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-white mb-6">Add New Workshop</h3>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Workshop Title *"
                value={newWorkshop.title}
                onChange={(e) => setNewWorkshop({...newWorkshop, title: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <textarea
                placeholder="Description *"
                value={newWorkshop.description}
                onChange={(e) => setNewWorkshop({...newWorkshop, description: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 resize-none"
                rows={3}
              />
              
              <input
                type="number"
                placeholder="Price (EGP) *"
                value={newWorkshop.price}
                onChange={(e) => setNewWorkshop({...newWorkshop, price: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <input
                type="text"
                placeholder="Duration (e.g., 2 hours)"
                value={newWorkshop.duration}
                onChange={(e) => setNewWorkshop({...newWorkshop, duration: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <input
                type="url"
                placeholder="Image URL"
                value={newWorkshop.image}
                onChange={(e) => setNewWorkshop({...newWorkshop, image: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddWorkshop(false)}
                className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addWorkshop}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-purple-500 hover:bg-purple-600 rounded-lg text-white transition-colors disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add Workshop'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Add Consultant Modal */}
      {showAddConsultant && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/20 backdrop-blur-xl border border-white/20 rounded-3xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold text-white mb-6">Add New Consultant</h3>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Consultant Name *"
                value={newConsultant.name}
                onChange={(e) => setNewConsultant({...newConsultant, name: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <input
                type="text"
                placeholder="Job Title *"
                value={newConsultant.title}
                onChange={(e) => setNewConsultant({...newConsultant, title: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <textarea
                placeholder="Description"
                value={newConsultant.description}
                onChange={(e) => setNewConsultant({...newConsultant, description: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 resize-none"
                rows={3}
              />
              
              <input
                type="number"
                placeholder="Price per session (EGP) *"
                value={newConsultant.price}
                onChange={(e) => setNewConsultant({...newConsultant, price: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
              
              <input
                type="url"
                placeholder="Profile Image URL"
                value={newConsultant.image}
                onChange={(e) => setNewConsultant({...newConsultant, image: e.target.value})}
                className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddConsultant(false)}
                className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addConsultant}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-white transition-colors disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add Consultant'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl">
            <img 
              src={selectedImage} 
              alt="Payment Receipt" 
              className="w-full h-full object-contain"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
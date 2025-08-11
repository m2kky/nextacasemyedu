# Next Academy

A modern educational platform built with Next.js, Firebase, and Three.js.

## Features

- 🎓 **Consultation Booking System** - Book one-on-one consultations with experts
- 🏫 **Workshop Registration** - Register for educational workshops
- 📧 **Contact System** - Get in touch with the academy
- 🔐 **Admin Dashboard** - Comprehensive admin panel for managing bookings
- 🎨 **3D Interactive UI** - Immersive 3D experience with Three.js
- 📱 **Responsive Design** - Works perfectly on all devices
- 🔥 **Firebase Integration** - Real-time database and authentication

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **3D Graphics**: Three.js, React Three Fiber
- **Backend**: Firebase (Firestore, Auth, Storage)
- **Deployment**: Firebase Hosting

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Firebase account

### Installation

1. Clone the repository:
```bash
git clone https://github.com/m2kky/nextacasemyedu.git
cd nextacasemyedu
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory and add your Firebase configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Firebase Setup

1. Create a new Firebase project
2. Enable Firestore Database
3. Enable Authentication
4. Set up Firestore security rules (see `firestore.rules`)
5. Deploy rules: `firebase deploy --only firestore:rules`

## Deployment

### Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Build and deploy:
```bash
npm run build
firebase deploy
```

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── admin/             # Admin dashboard
│   ├── api/               # API routes (legacy - replaced with client-side Firebase)
│   ├── consultation/      # Consultation booking page
│   ├── workshops/         # Workshops page
│   └── contact/           # Contact page
├── components/            # React components
├── lib/                   # Utility libraries
│   ├── firebase.ts        # Firebase configuration
│   └── bookingService.ts  # Client-side booking services
├── hooks/                 # Custom React hooks
├── utils/                 # Utility functions
├── data/                  # Static data
└── public/                # Static assets
```

## Key Features

### Client-Side Firebase Integration
The application uses client-side Firebase calls instead of API routes for better compatibility with static hosting:

- **Consultation Booking**: Direct Firestore integration
- **Workshop Registration**: Real-time updates
- **Contact Forms**: Instant message storage
- **Admin Dashboard**: Live data management

### 3D Interactive Experience
- Immersive 3D hero section with Three.js
- Interactive energy core animation
- Smooth transitions and effects
- Mobile-optimized 3D rendering

### Admin Dashboard
- Real-time data monitoring
- Booking management system
- Payment verification
- Team collaboration tools
- Analytics and reporting

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email nextacademyedu@gmail.com or create an issue in this repository.

## Acknowledgments

- Three.js community for amazing 3D capabilities
- Firebase team for excellent backend services
- Next.js team for the fantastic framework
- Tailwind CSS for beautiful styling utilities
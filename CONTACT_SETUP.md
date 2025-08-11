# Contact Page Setup Guide

## Google Maps Integration

To enable the Google Maps functionality on the contact page, you need to:

1. **Get a Google Maps API Key:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the "Maps JavaScript API"
   - Create credentials (API Key)
   - Restrict the API key to your domain for security

2. **Add the API Key:**
   - Open `components/ContactMap.tsx`
   - Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual API key
   - Or create an environment variable `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`

3. **Environment Variable Method (Recommended):**
   ```bash
   # Add to your .env.local file
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
   ```
   
   Then update the ContactMap.tsx:
   ```typescript
   script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&callback=initMap`;
   ```

## Contact Information Updates

Update the following information in `app/contact/page.tsx`:

- **Address**: Currently set to "Next Academy HQ, 10 El Batal Ahmed Abdel Aziz St, Dokki, Giza, Egypt"
- **Phone**: Currently set to "+20 150 582 2735"
- **Emails**: Currently set to "nextacademyedu@gmail.com" and "info@nextacademy.com"
- **Social Media Links**: Update the href attributes in the social media section
- **Office Hours**: Currently set to "Sunday – Thursday: 10:00 AM – 6:00 PM"

## Form Submission

The contact form currently shows a success message after submission. To integrate with a real backend:

1. Replace the simulation in `components/ContactForm.tsx`
2. Add your API endpoint
3. Handle form validation and error states
4. Consider using services like Formspree, Netlify Forms, or your own backend

## Features Included

✅ Responsive design with glassmorphism effects
✅ Contact form with validation
✅ Google Maps integration with fallback
✅ Contact information display
✅ Social media links
✅ Quick contact buttons (WhatsApp & Email)
✅ Office hours display
✅ Smooth animations with Framer Motion

## Fallback Behavior

If Google Maps fails to load, the component will show a fallback interface with a button to open Google Maps in a new tab.
export interface Consultant {
  id: string;
  name: string;
  specialization: string;
  bio: string;
  image: string;
  duration: string;
  price: string;
  expertise: string[];
}

export const consultantsData: Consultant[] = [
  {
    id: "1",
    name: "Eng. Mostafa Khaled",
    specialization: "Branding & Business Strategy",
    bio: "Helps entrepreneurs and businesses build lovable brands that stand out and grow.",
    image: "/instructors/mostafa_khaled.png",
    duration: "45 min",
    price: "1200 EGP",
    expertise: ["Brand Strategy", "Market Research", "Brand Personality", "Business Growth"]
  },
  {
    id: "2",
    name: "Eng. Omar El Shahry",
    specialization: "Digital Marketing",
    bio: "Expert in paid advertising and digital marketing strategies for maximum ROI.",
    image: "/instructors/omar_shahry.png",
    duration: "45 min",
    price: "1000 EGP",
    expertise: ["Social Media Ads", "Digital Strategy", "Campaign Optimization", "Marketing Analytics"]
  },
  {
    id: "3",
    name: "Dr. Abdelrahman Kandil",
    specialization: "Sales & Entrepreneurship",
    bio: "Specializes in sales strategies, offer creation, and business idea validation.",
    image: "/instructors/abdelrahman_kandil.png",
    duration: "45 min",
    price: "1200 EGP",
    expertise: ["Sales Strategy", "Offer Creation", "Business Validation", "Entrepreneurship"]
  },
  {
    id: "4",
    name: "Ahmed Zeina",
    specialization: "Leadership & Customer Service",
    bio: "Transforms teams and customer experiences to drive business growth.",
    image: "/instructors/ahmed_zeina.png",
    duration: "45 min",
    price: "1000 EGP",
    expertise: ["Team Leadership", "Customer Experience", "Service Excellence", "Team Management"]
  },
  {
    id: "5",
    name: "Mohamed Mekky",
    specialization: "AI & Automation",
    bio: "Helps businesses leverage AI and automation for productivity and growth.",
    image: "/instructors/mohamed_mekky.png",
    duration: "45 min",
    price: "1000 EGP",
    expertise: ["AI Implementation", "Process Automation", "Productivity Tools", "Prompt Engineering"]
  }
];
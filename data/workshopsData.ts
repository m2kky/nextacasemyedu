export interface Workshop {
  id: string;
  title: string;
  instructor: string;
  image: string;
  tag: string;
  mode: string;
  date_time: string;
  seats: number;
  duration: string;
  price: string;
  description: string;
  audience: string[];
  outcomes: string[];
  cta: string;
}

export const workshopsData: Workshop[] = [
  {
    id: "1",
    title: "Characters Create Love",
    instructor: "Eng. Mostafa Khaled",
    image: "/instructors/mostafa_khaled.png",
    tag: "Branding",
    mode: "Online",
    date_time: "Sunday - 6:00 PM",
    seats: 800,
    duration: "4 hours",
    price: "999 EGP",
    description: "A practical, hands-on roadmap to transform your brand from just a name and logo into a real, lovable personality that customers emotionally connect with and keep buying from. This is not just theory; you'll get a step-by-step guide to building a living, breathing brand.",
    audience: ["Brand strategists", "Marketing professionals", "Business owners", "Entrepreneurs"],
    outcomes: [
      "Conduct in-depth market research to find your unique edge",
      "Build a complete buyer persona for your ideal customer",
      "Understand the psychology behind why people connect with brands",
      "Define and craft your brand persona—voice, tone, values",
      "Practical steps for creating your brand personality from scratch",
      "Apply your brand personality across content, ads, design, and customer interactions"
    ],
    cta: "Build a Lovable Brand"
  },
  {
    id: "2",
    title: "ADS AUDITION",
    instructor: "Eng. Omar El Shahry",
    image: "/instructors/omar_shahry.png",
    tag: "Marketing",
    mode: "Online",
    date_time: "Monday - 6:00 PM",
    seats: 500,
    duration: "3 hours",
    price: "999 EGP",
    description: "A step-by-step journey through planning, launching, and managing high-performing paid campaigns on social media. Learn how to maximize every pound spent and get the results you want, moving from guesswork to professional ad execution.",
    audience: ["Junior marketers", "Business owners", "Social media managers", "Anyone eager to master paid advertising"],
    outcomes: [
      "Set clear campaign objectives (Awareness, Leads, Sales)",
      "Build a real, targeted audience",
      "Choose the right platforms (Facebook, Instagram, TikTok, Google)",
      "Create compelling ad creatives (images, video, carousel)",
      "Write persuasive ad copy (Hook, Offer, CTA)",
      "Set and manage your advertising budget effectively",
      "Analyze and optimize your campaign results (CTR, CPM, ROAS)"
    ],
    cta: "Master Paid Advertising"
  },
  {
    id: "3",
    title: "How to Make Offers",
    instructor: "Dr. Abdelrahman Kandil",
    image: "/instructors/abdelrahman_kandil.png",
    tag: "Sales",
    mode: "Offline",
    date_time: "Tuesday - 5:00 PM",
    seats: 600,
    duration: "3 hours",
    price: "1200 EGP",
    description: "Unlock the secrets to crafting irresistible offers. Discover what truly drives your customers, master persuasion, and learn to tailor the perfect offer for every customer segment to boost your sales instantly.",
    audience: ["Business owners", "Sales managers", "Marketers", "Anyone selling products or services"],
    outcomes: [
      "Understand your customer's psychology and real needs",
      "Map the buyer's journey and influence each stage",
      "Master advanced persuasion strategies",
      "Price your products or services smartly",
      "Design customized offers for different customer segments",
      "Boost sales with proven, actionable strategies"
    ],
    cta: "Boost Your Sales"
  },
  {
    id: "4",
    title: "Customer Love = More Sales",
    instructor: "Ahmed Zeina",
    image: "/instructors/ahmed_zeina.png",
    tag: "Customer Service",
    mode: "Online",
    date_time: "Wednesday - 8:30 PM",
    seats: 600,
    duration: "3 hours",
    price: "999 EGP",
    description: "Learn how exceptional customer service drives loyalty and sales. This workshop reveals how to turn every interaction—even complaints—into opportunities for deeper brand relationships and increased revenue.",
    audience: ["Customer service teams", "Sales teams", "Business owners dealing with customers", "Anyone who wants to master client experience"],
    outcomes: [
      "Professional customer service fundamentals",
      "Deep understanding of customer types and psychology",
      "Turning complaints into sales opportunities",
      "Master upselling and cross-selling techniques",
      "Design unforgettable customer journeys",
      "Train your team to deliver consistently excellent service"
    ],
    cta: "Transform Customer Experience"
  },
  {
    id: "5",
    title: "Automation Basics",
    instructor: "Mohamed Mekky",
    image: "/instructors/mohamed_mekky.png",
    tag: "AI / Automation",
    mode: "Online",
    date_time: "Thursday - 7:00 PM",
    seats: 400,
    duration: "3 hours",
    price: "600 EGP",
    description: "Discover how to work smarter, not harder. Learn practical AI and automation skills to save time, increase your output, and leap ahead of your competition. Real tools, real workflows, real impact.",
    audience: ["Entrepreneurs", "Marketers", "Content creators", "Professionals aiming for higher productivity"],
    outcomes: [
      "Understand the basics of AI and automation",
      "Discover easy-to-use AI tools for daily work",
      "Automate repetitive tasks",
      "Generate creative ideas with AI",
      "Build a productivity plan using AI for real results"
    ],
    cta: "Master AI Automation"
  },
  {
    id: "6",
    title: "BRANDING SYMPHONY 0.1",
    instructor: "Eng. Mostafa Khaled",
    image: "/instructors/mostafa_khaled.png",
    tag: "Branding",
    mode: "Offline",
    date_time: "Sunday - 6:00 PM",
    seats: 700,
    duration: "4 hours",
    price: "999 EGP",
    description: "Branding is like composing a symphony—every element contributes to an unforgettable experience. Learn to build a powerful brand that lives on in the minds and hearts of your audience.",
    audience: ["Entrepreneurs building a new brand", "Brand specialists", "Marketing professionals", "Anyone aiming to master brand strategy"],
    outcomes: [
      "The psychology behind why people buy",
      "Effective market research methods",
      "Create detailed buyer personas",
      "Build lasting customer relationships (emotions, stories, memories, behaviors, values)",
      "Transform your brand into a living personality"
    ],
    cta: "Create Brand Symphony"
  },
  {
    id: "7",
    title: "Digital Marketing for CEOs",
    instructor: "Eng. Omar El Shahry",
    image: "/instructors/omar_shahry.png",
    tag: "Marketing",
    mode: "Online",
    date_time: "Monday - 6:00 PM",
    seats: 500,
    duration: "3 hours",
    price: "999 EGP",
    description: "A simplified, complete introduction to the digital marketing world. Get an overview of every key field, a personal roadmap, learning resources, and inspiring real-life case studies.",
    audience: ["CEOs and founders", "Business owners", "Professionals seeking digital marketing knowledge"],
    outcomes: [
      "Core areas of digital marketing (Social, SEO, Email, Content, Media Buying)",
      "How to map your digital strategy",
      "Top tools and learning resources",
      "Real-world success stories"
    ],
    cta: "Lead Digital Transformation"
  },
  {
    id: "8",
    title: "Idea Validation Mastery",
    instructor: "Dr. Abdelrahman Kandil",
    image: "/instructors/abdelrahman_kandil.png",
    tag: "Entrepreneurship",
    mode: "Offline",
    date_time: "Tuesday - 5:00 PM",
    seats: 600,
    duration: "3 hours",
    price: "1200 EGP",
    description: "Before you invest time and money, learn how to validate your business idea. From choosing and analyzing your idea to MVP launch, this workshop gives you the tools for smarter entrepreneurship.",
    audience: ["Aspiring entrepreneurs", "Business owners launching new products/services", "Students and startups"],
    outcomes: [
      "How to pick the right business idea",
      "Analyze if your idea fits the current market",
      "Market research to find real problems and solutions",
      "Build a flexible, resilient entrepreneurial mindset",
      "Test and validate your idea step by step",
      "Launch your MVP with minimal risk"
    ],
    cta: "Validate Your Idea"
  },
  {
    id: "9",
    title: "Leadership Journey",
    instructor: "Ahmed Zeina",
    image: "/instructors/ahmed_zeina.png",
    tag: "Leadership",
    mode: "Online",
    date_time: "Wednesday - 8:30 PM",
    seats: 600,
    duration: "3 hours",
    price: "999 EGP",
    description: "Learn how to create a motivated, high-performing team without stress. Practical management and delegation techniques that help you build smart systems, run effective meetings, and lead by inspiration.",
    audience: ["Team leaders", "Managers", "Business owners", "Anyone seeking to enhance leadership skills"],
    outcomes: [
      "Building a positive, productive team environment",
      "Smart delegation and task management",
      "Conducting effective one-on-ones",
      "Improving team performance without micromanagement",
      "Creating systems that work independently"
    ],
    cta: "Transform Your Leadership"
  },
  {
    id: "10",
    title: "Power of Prompt 2.1",
    instructor: "Mohamed Mekky",
    image: "/instructors/mohamed_mekky.png",
    tag: "AI / Prompt Engineering",
    mode: "Online",
    date_time: "Thursday - 7:00 PM",
    seats: 400,
    duration: "4 hours",
    price: "600 EGP",
    description: "Turn AI into your executive assistant! Master prompt engineering, understand AI model types, and apply frameworks to write effective prompts for business and marketing tasks.",
    audience: ["Executives and team leaders", "Entrepreneurs", "Marketers and analysts", "Beginners keen to master AI prompts"],
    outcomes: [
      "Prompt engineering fundamentals and why it matters",
      "Different types of AI models and when to use each",
      "Essential frameworks for writing powerful prompts (TAG, CARE, etc.)",
      "Hands-on exercises for immediate results"
    ],
    cta: "Unlock AI Power"
  }
];
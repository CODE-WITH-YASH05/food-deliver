


// Hero Slides
export const heroSlides = [
  {
    id: 1,
    title: 'The Future of Gastronomy',
    subtitle: 'New Era of Delivery',
    description: 'Experience hyper-realistic 3D-curated flavors delivered with surgical precision.',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&h=600&fit=crop',
    cta: 'Explore Now',
  },
  {
    id: 2,
    title: 'Premium Steaks',
    subtitle: 'A5 Wagyu Experience',
    description: 'Sourced from the finest Japanese cattle, cooked to perfection.',
    image: 'https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=1200&h=600&fit=crop',
    cta: 'Order Now',
  },
  {
    id: 3,
    title: 'Artisanal Sushi',
    subtitle: 'Master Chef Selection',
    description: 'Hand-crafted sushi using hyper-fresh seasonal imports.',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200&h=600&fit=crop',
    cta: 'Discover More',
  },
]

// Offers
export const featuredOffers = [
  { id: 1, title: '50% OFF TRUFFLE SEASON', description: 'Unlock premium truffle-infused menus', code: 'TRUFFLE50', expiry: 'Limited Time' },
  { id: 2, title: 'FREE DELIVERY', description: 'On orders above $30', code: 'FREESHIP', expiry: 'First Order' },
  { id: 3, title: 'BUY 1 GET 1 FREE', description: 'On selected pizzas', code: 'PIZZA2X', expiry: 'Weekend Only' },
]

// User Profile
export const userProfile = {
  name: 'Alex Sterling',
  email: 'alex.sterling@grafix.com',
  phone: '+1 (555) 123-4567',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  memberSince: '2023',
  points: 12500,
  tier: 'Diamond',
  addresses: [
    { id: 1, label: 'Home', address: '123 Cyber Street, Digital City 90210', isDefault: true },
    { id: 2, label: 'Office', address: '456 Tech Tower, Business District', isDefault: false }
  ],
  paymentMethods: [
    { id: 1, type: 'card', last4: '8829', brand: 'Mastercard', isDefault: true },
    { id: 2, type: 'card', last4: '4451', brand: 'Visa', isDefault: false }
  ]
}
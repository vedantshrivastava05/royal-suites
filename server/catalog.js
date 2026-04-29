// =============================================
// ROYAL SUITES - Menu & Services Catalog
// =============================================

const MENU = {
  food: [
    { id: 'f1', name: 'Club Sandwich', price: 320, emoji: '🥪', category: 'food' },
    { id: 'f2', name: 'Paneer Butter Masala', price: 280, emoji: '🍛', category: 'food' },
    { id: 'f3', name: 'Caesar Salad', price: 240, emoji: '🥗', category: 'food' },
    { id: 'f4', name: 'Margherita Pizza', price: 450, emoji: '🍕', category: 'food' },
    { id: 'f5', name: 'Grilled Chicken', price: 520, emoji: '🍗', category: 'food' },
    { id: 'f6', name: 'Pasta Arrabbiata', price: 380, emoji: '🍝', category: 'food' },
    { id: 'f7', name: 'Veg Biryani', price: 300, emoji: '🍚', category: 'food' },
    { id: 'f8', name: 'Dal Makhani', price: 220, emoji: '🫕', category: 'food' }
  ],
  beverages: [
    { id: 'b1', name: 'Fresh Lime Soda', price: 80, emoji: '🍋', category: 'beverages' },
    { id: 'b2', name: 'Cold Coffee', price: 120, emoji: '☕', category: 'beverages' },
    { id: 'b3', name: 'Mango Lassi', price: 100, emoji: '🥭', category: 'beverages' },
    { id: 'b4', name: 'Mineral Water', price: 40, emoji: '💧', category: 'beverages' },
    { id: 'b5', name: 'Fresh Orange Juice', price: 140, emoji: '🍊', category: 'beverages' },
    { id: 'b6', name: 'Masala Chai', price: 60, emoji: '🍵', category: 'beverages' }
  ],
  desserts: [
    { id: 'd1', name: 'Gulab Jamun', price: 120, emoji: '🍮', category: 'desserts' },
    { id: 'd2', name: 'Chocolate Brownie', price: 180, emoji: '🍫', category: 'desserts' },
    { id: 'd3', name: 'Kulfi', price: 100, emoji: '🍦', category: 'desserts' },
    { id: 'd4', name: 'Fruit Platter', price: 200, emoji: '🍓', category: 'desserts' }
  ]
};

const SERVICES = [
  { id: 's1', name: 'Laundry', price: 200, emoji: '👕', description: 'Same day laundry service' },
  { id: 's2', name: 'Room Cleaning', price: 0, emoji: '🧹', description: 'Request housekeeping now' },
  { id: 's3', name: 'Extra Towels', price: 0, emoji: '🛁', description: 'Fresh towels delivered' },
  { id: 's4', name: 'Wake-up Call', price: 0, emoji: '⏰', description: 'Schedule a wake-up call' },
  { id: 's5', name: 'Spa Booking', price: 800, emoji: '💆', description: 'In-room spa treatment' },
  { id: 's6', name: 'Airport Transfer', price: 600, emoji: '🚗', description: 'Car to/from airport' },
  { id: 's7', name: 'Iron & Press', price: 80, emoji: '👔', description: 'Per garment ironing' },
  { id: 's8', name: 'Doctor on Call', price: 0, emoji: '🏥', description: 'Medical assistance' }
];

const ISSUE_TYPES = [
  'AC not working', 'Plumbing issue', 'Electrical problem', 'WiFi not connecting',
  'TV issue', 'Noise complaint', 'Room supplies needed', 'Minibar restock', 'Other'
];

const ROOM_NUMBERS = [101, 102, 103, 104, 201, 202, 203, 204, 301, 302, 303, 304];

module.exports = { MENU, SERVICES, ISSUE_TYPES, ROOM_NUMBERS };

export const CLOCK_MISSIONS = [
  { id: 'clk-1', label: 'Wake Up Time!', hour: 7, minute: 0, emoji: '🌅' },
  { id: 'clk-2', label: 'Lunchtime!', hour: 12, minute: 0, emoji: '🥪' },
  { id: 'clk-3', label: 'Story Time!', hour: 3, minute: 30, emoji: '📖' },
  { id: 'clk-4', label: 'Dinner Time!', hour: 6, minute: 15, emoji: '🍽️' },
  { id: 'clk-5', label: 'Bedtime!', hour: 8, minute: 0, emoji: '🌙' },
]

export const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const SEASONS = [
  { id: 'spring', name: 'Spring', emoji: '🌸', color: '#86efac', months: 'Mar, Apr, May', tip: 'Flowers bloom and baby animals are born!' },
  { id: 'summer', name: 'Summer', emoji: '☀️', color: '#fde047', months: 'Jun, Jul, Aug', tip: 'Warmest season with long sunny days!' },
  { id: 'autumn', name: 'Autumn', emoji: '🍂', color: '#fdba74', months: 'Sep, Oct, Nov', tip: 'Leaves turn red, orange, and gold!' },
  { id: 'winter', name: 'Winter', emoji: '❄️', color: '#bae6fd', months: 'Dec, Jan, Feb', tip: 'Coldest season with cozy sweaters and snow!' },
]

export const WEATHER_SCENARIOS = [
  { id: 'rain', label: 'Rainy Day', emoji: '🌧️', needed: ['raincoat', 'boots', 'umbrella'] },
  { id: 'snow', label: 'Snowy Day', emoji: '❄️', needed: ['coat', 'scarf', 'mittens'] },
  { id: 'sun', label: 'Sunny Beach', emoji: '☀️', needed: ['hat', 'sunglasses', 'tshirt'] },
]

export const CLOTHING_ITEMS = [
  { id: 'raincoat', label: 'Raincoat', emoji: '🧥' },
  { id: 'boots', label: 'Boots', emoji: '🥾' },
  { id: 'umbrella', label: 'Umbrella', emoji: '☂️' },
  { id: 'coat', label: 'Winter Coat', emoji: '🧣' },
  { id: 'scarf', label: 'Scarf', emoji: '🧣' },
  { id: 'mittens', label: 'Mittens', emoji: '🧤' },
  { id: 'hat', label: 'Sun Hat', emoji: '👒' },
  { id: 'sunglasses', label: 'Shades', emoji: '🕶️' },
  { id: 'tshirt', label: 'T-Shirt', emoji: '👕' },
]
// Use unique emoji for winter coat
CLOTHING_ITEMS[3].emoji = '🧥'

export const STORE_ITEMS = [
  { id: 'apple', name: 'Apple', price: 25, emoji: '🍎' },
  { id: 'juice', name: 'Juice Box', price: 50, emoji: '🧃' },
  { id: 'cookie', name: 'Cookie', price: 35, emoji: '🍪' },
  { id: 'book', name: 'Mini Book', price: 100, emoji: '📘' },
  { id: 'balloon', name: 'Balloon', price: 15, emoji: '🎈' },
]

export const MONEY_BUTTONS = [
  { label: '1¢', value: 1 },
  { label: '5¢', value: 5 },
  { label: '10¢', value: 10 },
  { label: '25¢', value: 25 },
  { label: '$1', value: 100 },
]

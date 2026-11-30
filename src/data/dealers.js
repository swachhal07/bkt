/* Authorized BKT dealers, client-supplied (name, town, phone).

   Coordinates are town-level: the list gives a town or municipality, not a
   street address, so each pin sits on that town's centre. Where two dealers
   share a town their pins are nudged a few hundred metres apart so both stay
   clickable. To correct a pin, change its lat/lng here, or add the dealer in
   /admin → Dealers with an exact location (API dealers with the same name
   replace the entry here). */

export const PROVINCES = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']

export const DEALERS = [
  // ── Koshi
  { name: 'B.R.S. Enterprises', place: 'Biratchowk, Morang', province: 'Koshi', phone: '9842181734', lat: 26.645, lng: 87.393 },
  { name: 'Caliber Ventures Pvt. Ltd.', place: 'Damak-9, Jhapa', province: 'Koshi', phone: '9852676411', lat: 26.66, lng: 87.7 },
  { name: 'Ganga Traders', place: 'Ilam', province: 'Koshi', phone: '9852052207', lat: 26.91, lng: 87.926 },
  { name: 'Jayaram Tyre & Energy', place: 'Itahari, Sunsari', province: 'Koshi', phone: '9852063388', lat: 26.663, lng: 87.274 },
  { name: 'Kankai Trade Link', place: 'Birtamode-6, Jhapa', province: 'Koshi', phone: '9817960623', lat: 26.643, lng: 87.99 },
  { name: 'Kankai Tyre & Trade', place: 'Arjundhara Municipality, Jhapa', province: 'Koshi', phone: '9806012174', lat: 26.7, lng: 87.96 },
  { name: 'Krish Enterprises', place: 'Indrachowk Municipality-3, Morang', province: 'Koshi', phone: '9842200657', lat: 26.6, lng: 87.42 },
  { name: 'Malbase Auto Park', place: 'Urlabari Municipality, Morang', province: 'Koshi', phone: '9814383577', lat: 26.66, lng: 87.62 },
  { name: 'R.N. Engineering Construction Pvt. Ltd.', place: 'Solududhkunda, Solukhumbu', province: 'Koshi', phone: '9860063209', lat: 27.504, lng: 86.588 },
  { name: 'Shiv Shakti Engineering & Motor Parts', place: 'Sundarharaicha, Morang', province: 'Koshi', phone: '9802701046', lat: 26.66, lng: 87.34 },

  // ── Madhesh
  { name: 'Abhishek Enterprises', place: 'Rajbiraj, Saptari', province: 'Madhesh', phone: '9852820232', lat: 26.54, lng: 86.747 },
  { name: 'Deepak Traders', place: 'Bardibas, Mahottari', province: 'Madhesh', phone: '9814840487', lat: 26.993, lng: 85.899 },
  { name: 'Narayani Tyre House', place: 'Link Road, Birgunj, Parsa', province: 'Madhesh', phone: '9821134666', lat: 27.012, lng: 84.877 },
  { name: 'Nav Durga Hardware & Traders', place: 'Jitpur Simara, Bara', province: 'Madhesh', phone: '9700021000', lat: 27.17, lng: 84.98 },
  { name: 'Payal Trading Concern', place: 'Janakpur, Dhanusha', province: 'Madhesh', phone: '9844038003', lat: 26.729, lng: 85.925 },
  { name: 'Prinsy Enterprises', place: 'Harion, Sarlahi', province: 'Madhesh', phone: '9849135717', lat: 26.9, lng: 85.62 },
  { name: 'S.K.M. Auto Pvt. Ltd.', place: 'Dhangadhimai Municipality-11, Siraha', province: 'Madhesh', phone: '9852831160', lat: 26.71, lng: 86.33 },
  { name: 'S.N. Traders – BKT Tyre', place: 'Lahan, Siraha', province: 'Madhesh', phone: '9801532777', lat: 26.72, lng: 86.48 },
  { name: 'S.S. Traders & Suppliers', place: 'Mirchaiya, Siraha', province: 'Madhesh', phone: '9852834329', lat: 26.882, lng: 86.25 },
  { name: 'Unique General Suppliers', place: 'Lahan, Siraha', province: 'Madhesh', phone: '9842840501', lat: 26.724, lng: 86.485 },
  { name: 'National Spare & General Stores', place: 'Gaur, Rautahat', province: 'Madhesh', phone: '9842898646', lat: 26.766, lng: 85.278 },

  // ── Bagmati
  { name: 'Kabir Tyre Center', place: 'Bharatpur, Chitwan', province: 'Bagmati', phone: '9857050928', lat: 27.683, lng: 84.433 },
  { name: 'Mavi International Pvt. Ltd.', place: 'Thulo Bharyang, Kathmandu', province: 'Bagmati', phone: '9855035921', lat: 27.719, lng: 85.288 },
  { name: 'National Suppliers', place: 'Hetauda, Makwanpur', province: 'Bagmati', phone: '9855067657', lat: 27.428, lng: 85.032 },
  { name: 'Nikhil Tyre Centre', place: 'Kalimati, Kathmandu', province: 'Bagmati', phone: '9851032863', lat: 27.698, lng: 85.297 },
  { name: 'Pranam Trade Center', place: 'Kathmandu', province: 'Bagmati', phone: '9851075324', lat: 27.717, lng: 85.324 },
  { name: 'Ranjit Enterprises', place: 'Banepa, Kavrepalanchok', province: 'Bagmati', phone: '9851194899', lat: 27.632, lng: 85.521 },
  { name: 'S.K. Chitwan Trading Pvt. Ltd.', place: 'Bharatpur, Chitwan', province: 'Bagmati', phone: '9855052208', lat: 27.688, lng: 84.427 },
  { name: 'Siddhagadhi Suppliers', place: 'Kamalamai-6, Sindhuli', province: 'Bagmati', phone: '9854041248', lat: 27.208, lng: 85.914 },
  { name: 'Shuvarambha Traders', place: 'Dhading', province: 'Bagmati', phone: '9843050045', lat: 27.912, lng: 84.899 },

  // ── Gandaki
  { name: 'Damouli Tyre & Trade', place: 'Damauli, Tanahun', province: 'Gandaki', phone: '9846040430', lat: 27.98, lng: 84.27 },
  { name: 'Monika Suppliers', place: 'Pokhara-9, Kaski', province: 'Gandaki', phone: '9856020317', lat: 28.21, lng: 83.986 },
  { name: 'Shital Traders', place: 'Baglung', province: 'Gandaki', phone: '9857624166', lat: 28.27, lng: 83.59 },
  { name: 'Simkhada Construction & Suppliers', place: 'Bhimsen Thapa Rural Municipality, Gorkha', province: 'Gandaki', phone: '9846628111', lat: 27.93, lng: 84.53 },
  { name: 'Om Shree Suppliers', place: 'Kawasoti, Nawalpur', province: 'Gandaki', phone: '9857077189', lat: 27.639, lng: 84.125 },

  // ── Lumbini
  { name: 'B. & B. Multi Suppliers Pvt. Ltd.', place: 'Tulsipur, Dang', province: 'Lumbini', phone: '9857821531', lat: 28.131, lng: 82.297 },
  { name: 'Bhairabsthan Construction & Suppliers Pvt. Ltd.', place: 'Sardi-4, Nawalparasi', province: 'Lumbini', phone: '9857041211', lat: 27.55, lng: 83.8 },
  { name: 'Jaya Mata Laxmi Enterprises', place: 'Sunwal-1, Nawalparasi', province: 'Lumbini', phone: '9857028309', lat: 27.615, lng: 83.647 },
  { name: 'JBR Tyre House', place: 'Ghorahi, Dang', province: 'Lumbini', phone: '9847841801', lat: 28.04, lng: 82.486 },
  { name: 'Kabir Automobiles', place: 'Butwal, Rupandehi', province: 'Lumbini', phone: '9857050728', lat: 27.7, lng: 83.448 },
  { name: 'Pashupati Suppliers', place: 'Ghorahi, Dang', province: 'Lumbini', phone: '9847856702', lat: 28.044, lng: 82.491 },
  { name: 'Prasiddha Auto Business Pvt. Ltd.', place: 'Nepalgunj, Banke', province: 'Lumbini', phone: '9858021469', lat: 28.05, lng: 81.617 },
  { name: 'Shakti Circle', place: 'Bhairahawa, Rupandehi', province: 'Lumbini', phone: '9857037525', lat: 27.505, lng: 83.45 },
  { name: 'Shree Radheshyam Traders', place: 'Chandrauta, Kapilvastu', province: 'Lumbini', phone: '9802500818', lat: 27.63, lng: 82.96 },

  // ── Karnali
  { name: 'New Koteshwor Tyre Resoling Udhyog', place: 'Birendranagar, Surkhet', province: 'Karnali', phone: '9844870201', lat: 28.6, lng: 81.617 },

  // ── Sudurpashchim
  { name: 'Himani Motors', place: 'Bhimdatta Municipality, Mahendranagar, Kanchanpur', province: 'Sudurpashchim', phone: '9858753445', lat: 28.963, lng: 80.178 },
  { name: 'New Shikhar Enterprises', place: 'Dhangadhi, Kailali', province: 'Sudurpashchim', phone: '9858420673', lat: 28.694, lng: 80.593 },
  { name: 'Shreemata Gauri Trade & Suppliers', place: 'Attariya, Kailali', province: 'Sudurpashchim', phone: '9858422831', lat: 28.813, lng: 80.556 },
].map((d, i) => ({ ...d, id: `d${i + 1}` }))

/**
 * Ten sample cinemas per supported city. Utility functions resolve unique theatre IDs and movie-to-theatre assignments.
 */
const entries = {
  Hyderabad: [
    ["PVR: Nexus Mall", "Kukatpally"],
    ["Sai Ranga 70MM", "Miyapur"],
    ["Ranga Theatre 70MM", "Jeedimetla"],
    ["Bhujanga 70MM", "Shapur Nagar, Jeedimetla"],
    ["Arjun 70MM", "Kukatpally"],
    ["Bhramaramba 70MM", "Kukatpally"],
    ["Mallikarjuna 70MM", "Hyder Nagar, Kukatpally"],
    ["PVR: Atrium", "Gachibowli"],
    ["Cinépolis: Lulu Mall", "Kukatpally"],
    ["INOX: GSM Mall", "Madinaguda"],
  ],
  Bengaluru: [
    ["INOX: Megaplex Mall of Asia", "Byatarayanapura"],
    ["PVR: Orion Mall", "Rajkumar Road"],
    ["PVR: Superplex Forum Mall", "Kanakapura Road"],
    ["AMB Cinemas Kapali", "Gandhinagar"],
    ["PVR: Nexus Forum", "Koramangala"],
    ["Cinépolis: Nexus Shantiniketan", "Whitefield"],
    ["PVR: Vega City", "Bannerghatta Road"],
    ["PVR: VR Bengaluru", "Mahadevapura"],
    ["INOX: Mantri Square", "Malleshwaram"],
    ["Cinépolis: Lulu Mall", "Rajajinagar"],
  ],
  Chennai: [
    ["PVR: Sathyam", "Royapettah"],
    ["PVR: Palazzo, Nexus Vijaya Mall", "Vadapalani"],
    ["INOX: LUXE Phoenix Market City", "Velachery"],
    ["PVR: VR Chennai", "Anna Nagar"],
    ["PVR: Escape, Express Avenue", "Whites Road"],
    ["MAYAJAAL Multiplex", "ECR, Kanathur"],
    ["Devi Cineplex", "Anna Salai"],
    ["AGS Cinemas", "T. Nagar"],
    ["AGS Cinemas", "Villivakkam"],
    ["Sangam Multiplex", "Kilpauk"],
  ],
  Mumbai: [
    ["INOX: Megaplex, Inorbit Mall", "Malad"],
    ["INOX: Megaplex, Oberoi Sky City Mall", "Borivali"],
    ["INOX: R City", "Ghatkopar West"],
    ["PVR: Market City", "Kurla West"],
    ["Metro INOX Cinema", "M.G. Road"],
    ["PVR ICON: Phoenix Palladium", "Lower Parel"],
    ["Maison PVR: Jio World Drive", "Bandra Kurla Complex"],
    ["PVR ICON: Infiniti", "Andheri West"],
    ["Miraj Cinemas: IMAX", "Wadala"],
    ["PVR: Dynamix", "Juhu"],
  ],
  Delhi: [
    ["PVR: Vegas", "Dwarka"],
    ["PVR: Select City Walk", "Saket"],
    ["PVR: Promenade", "Vasant Kunj"],
    ["PVR: Pacific", "Subhash Nagar"],
    ["INOX: Pacific Mall", "Jasola"],
    ["INOX: Vishal Mall", "Rajouri Garden"],
    ["PVR IMAX: Priya", "Vasant Vihar"],
    ["PVR: Plaza", "Connaught Place"],
    ["Cinépolis: DLF Avenue", "Saket"],
    ["Delite Cinema", "Darya Ganj"],
  ],
};
export const cities = Object.keys(entries);
export const initialTheatres = Object.entries(entries).flatMap(([city, rows]) =>
  rows.map(([name, area], i) => ({
    id: city.slice(0, 3).toLowerCase() + String(i + 1).padStart(2, "0"),
    city,
    name,
    area,
  })),
);
export const theatreLabel = (t) => t.name + " — " + t.area;
export function defaultTheatreIds(movie, city, theatres) {
  if (movie.theatreIds && Array.isArray(movie.theatreIds[city]))
    return movie.theatreIds[city];
  const list = theatres.filter((t) => t.city === city);
  // A featured movie has all cinemas; other films have different demo subsets.
  const featured = [101, 111, 121, 131].includes(movie.id);
  if (featured || list.length <= 8 || movie.id > 1000000)
    return list.slice(0, 10).map((t) => t.id);
  const count = 8 + (movie.id % 3),
    offset = movie.id % list.length;
  return Array.from(
    { length: Math.min(count, list.length) },
    (_, i) => list[(offset + i) % list.length].id,
  );
}
export function movieTheatres(movie, city, theatres) {
  const ids = defaultTheatreIds(movie, city, theatres);
  return ids
    .map((id) => theatres.find((t) => t.id === id && t.city === city))
    .filter(Boolean);
}

import './globals.css';

export const metadata = {
  title: 'AirDosa — AI-Powered Instant Dosa Delivery Drones',
  description: 'Get hot, crispy, buttery dosas delivered to your window in under 5 minutes by autonomous hypersonic drones. Tailor your batter, crispiness, and fillings today.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}

import './globals.css';

export const metadata = { title: 'ClinicFlow', description: 'Appointments, live queues and lab reports' };

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}

import { useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileDrawer from './MobileDrawer';

const Layout = ({ children }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-charcoal-900 text-ivory-100 flex flex-col">
      <Navbar onMenuClick={() => setDrawerOpen(true)} />
      <MobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;

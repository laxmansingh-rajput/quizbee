import React from 'react';
import Nav from './Nav';
import SideBar from './sideBar';
import { useAppearance } from '../context/AppearanceContext';

const Layout = ({ children, curr, flexCenter = false, ptClass = 'pt-20' }) => {
  const { show } = useAppearance();

  return (
    <div className="h-[100vh] w-[100vw] fixed left-0 bg-background text-xl text-foreground transition-colors duration-280 overflow-hidden">
      <Nav />
      <SideBar curr={curr} />
      <div className={`h-full bg-background text-xl text-foreground transition-all duration-280 ease-in-out fixed right-0 overflow-y-auto ${ptClass} ` +
        (show !== 'show' ? 'w-full' : 'max-[650px]:w-3/4 max-[750px]:w-1/2 max-[950px]:w-3/4 w-8/10') +
        (flexCenter ? ' flex flex-col items-center justify-center' : '')
      }>
        {children}
      </div>
    </div>
  );
};

export default Layout;

import React from 'react';
import { useNavigate } from 'react-router';
import { useAppearance } from '../context/AppearanceContext.jsx';
import SidebarNavItem from './SidebarNavItem';
import {
  HomeIcon,
  CreateIcon,
  JoinIcon,
  PracticeIcon,
  CompeteIcon,
  CreationsIcon,
  FaqIcon,
} from './icons/sidebar';

const SideBar = ({ curr }) => {
  const navigate = useNavigate();
  const { show } = useAppearance();

  const navItems = [
    { id: 'home', label: 'Home', icon: HomeIcon, path: '/', key: 'home' },
    { id: 'create', label: 'Create', icon: CreateIcon, path: '/create', key: 'create' },
    { id: 'join', label: 'Join', icon: JoinIcon, path: '/join', key: 'join' },
    { id: 'practice', label: 'Practice', icon: PracticeIcon, path: '/practice', key: 'practice' },
    { id: 'compete', label: 'Compete', icon: CompeteIcon, path: '/compete', key: 'compete' },
    { id: 'creation', label: 'My Creation', icon: CreationsIcon, path: '/creation', key: 'creation' },
    { id: 'faq', label: 'FAQ', icon: FaqIcon, path: '/faq', key: 'faq' },
  ];

  return (
    <div
      className={
        'h-full max-[650px]:w-3/4 max-[750px]:w-1/2 max-[950px]:w-1/4 w-2/10 fixed left-0 pt-16 pl-3 pr-3 flex flex-col gap-1 bg-card border-r border-border text-xl text-foreground transition-all duration-280 ease-in-out z-45 shadow-soft' +
        (show !== 'show' ? ' w-0 hidden ' : '')
      }
    >
      {navItems.map(({ id, label, icon, path, key }) => (
        <SidebarNavItem
          key={id}
          icon={icon}
          label={label}
          active={curr === key}
          onClick={() => navigate(path)}
        />
      ))}
    </div>
  );
};

export default SideBar;

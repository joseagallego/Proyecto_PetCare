import { NavLink } from 'react-router-dom';

export interface ServiceTab {
  to: string;
  label: string;
}

export interface ServiceTabsProps {
  tabs: readonly ServiceTab[];
}

/** Barra de 4 pestañas del prototipo (figma-tabs-row). */
export function ServiceTabs({ tabs }: ServiceTabsProps) {
  return (
    <nav className="figma-tabs-row" aria-label="Servicios">
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end className={({ isActive }) => `figma-tab-btn${isActive ? ' active' : ''}`}>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}

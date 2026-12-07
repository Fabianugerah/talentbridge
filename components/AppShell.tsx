import Sidebar from './Sidebar';
import { Bell, Search } from 'lucide-react';
import AuthControls from './AuthControls';
export default function AppShell({children}:{children:React.ReactNode}){return <div className="app-shell"><Sidebar/><main className="main-area"><header className="topbar"><div className="crumb">Workspace <span>/</span> <b>Career development</b></div><div className="top-actions"><button className="icon-button" aria-label="Search"><Search size={18}/></button><button className="icon-button notification" aria-label="Notifications"><Bell size={18}/><i/></button><AuthControls/></div></header><div className="page-content">{children}</div></main></div>}

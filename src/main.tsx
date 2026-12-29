import {createRoot} from 'react-dom/client';
import Cardapio from './public/Cardapio';
import Admin from './admin/Admin';
import './styles.css';
createRoot(document.getElementById('root')!).render(location.pathname.startsWith('/admin')?<Admin/>:<Cardapio/>);

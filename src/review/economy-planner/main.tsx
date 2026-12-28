import { createRoot } from 'react-dom/client';
import '../../ui/styles/tokens.css';
import './planner.css';
import './planner-map.css';
import './planner-day.css';
import { PlannerApp } from './PlannerApp';

createRoot(document.getElementById('economy-planner')!).render(<PlannerApp />);

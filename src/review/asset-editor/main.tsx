import { createRoot } from 'react-dom/client';
import { AssetEditor } from './AssetEditor';
import './asset-editor.css';
import './asset-editor-panels.css';
import './asset-editor-header.css';

createRoot(document.querySelector('#asset-editor')!).render(<AssetEditor />);

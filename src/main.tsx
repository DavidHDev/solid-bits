import './css/main.css';
import './utils/motionPreference';
import { render } from '@solidjs/web';
import { preventFocusZoom } from './utils/inputMode';
import App from './App';

preventFocusZoom();

render(() => <App />, document.getElementById('app')!);

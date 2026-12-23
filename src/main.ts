import '@fontsource-variable/anek-latin/standard.css';
import '@fontsource-variable/anek-bangla/standard.css';
import './styles/main.css';
import { startLanguage } from './lib/language';
import { finishLoading } from './lib/loading';
import { startQuality } from './lib/quality';
import { startScroll } from './lib/scroll';
import { startSound } from './lib/sound';
import { startChapters } from './scenes/chapters';
import { startFall } from './scenes/fall';
import { startFinale } from './scenes/finale';
import { startHarvest } from './scenes/harvest';
import { startSeasons } from './scenes/seasons';
import { startSprout } from './scenes/sprout';
import { startSunrise } from './scenes/sunrise';
import { startWords } from './scenes/words';

setTimeout(finishLoading, 12000); // never keep a slow connection waiting behind the opening screen
startScroll();
startQuality();
void startSunrise();
startFall();
startSprout();
startHarvest();
startWords();
startSeasons();
startFinale();
startChapters();
startSound();
startLanguage(); // last, so every scene hears which language is set

import { DemonscanAutomation } from './browser.js';
export declare class MangaNavigator {
    private automation;
    constructor(automation: DemonscanAutomation);
    navigateToManga(mangaUrl: string): Promise<void>;
    goToNextChapter(): Promise<boolean>;
    getCurrentChapterInfo(): Promise<{
        title: string;
        number: string;
    } | null>;
    isChapterLoaded(): Promise<boolean>;
}
//# sourceMappingURL=manga-navigator.d.ts.map
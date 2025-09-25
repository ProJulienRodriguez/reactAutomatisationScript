import { Page } from 'puppeteer';
export interface DemonscanConfig {
    headless: boolean;
    delay: number;
}
export declare class DemonscanAutomation {
    private browser;
    private page;
    private config;
    constructor(config: DemonscanConfig);
    initialize(): Promise<void>;
    navigateTo(url: string): Promise<void>;
    getPageTitle(): Promise<string>;
    waitForElement(selector: string, timeout?: number): Promise<void>;
    clickElement(selector: string): Promise<void>;
    getElementText(selector: string): Promise<string>;
    isElementVisible(selector: string): Promise<boolean>;
    takeScreenshot(filename: string): Promise<void>;
    closePopups(): Promise<void>;
    handleNewTabs(): Promise<void>;
    close(): Promise<void>;
    getPage(): Page | null;
}
//# sourceMappingURL=browser.d.ts.map
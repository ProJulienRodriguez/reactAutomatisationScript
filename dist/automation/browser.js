import puppeteer from 'puppeteer';
import chalk from 'chalk';
export class DemonscanAutomation {
    browser = null;
    page = null;
    config;
    constructor(config) {
        this.config = config;
    }
    async initialize() {
        try {
            console.log(chalk.blue('🌐 Initialisation du navigateur...'));
            const launchOptions = {
                headless: this.config.headless,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu',
                    // Utiliser un profil temporaire (sans conflit)
                    '--user-data-dir=./chrome-profile'
                ]
            };
            this.browser = await puppeteer.launch(launchOptions);
            this.page = await this.browser.newPage();
            // Configuration de la page
            await this.page.setViewport({ width: 1920, height: 1080 });
            await this.page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
            // Gestion des popups et redirections
            this.page.on('dialog', async (dialog) => {
                console.log(chalk.yellow(`⚠️  Dialog détecté: ${dialog.message()}`));
                await dialog.dismiss();
            });
            // Gestion des popups JavaScript
            await this.page.evaluateOnNewDocument(() => {
                // Désactiver les alertes et confirmations
                window.alert = () => { };
                window.confirm = () => true;
                window.prompt = () => '';
            });
            console.log(chalk.green('✅ Navigateur initialisé avec succès'));
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de l\'initialisation du navigateur:'), error);
            throw error;
        }
    }
    async navigateTo(url) {
        if (!this.page) {
            throw new Error('Page non initialisée');
        }
        try {
            console.log(chalk.blue(`🔗 Navigation vers: ${url}`));
            await this.page.goto(url, {
                waitUntil: 'networkidle2',
                timeout: 60000
            });
            // Attendre que la page soit complètement chargée
            await new Promise(resolve => setTimeout(resolve, 2000));
            // Fermer les popups éventuels (désactivé temporairement)
            // await this.closePopups();
        }
        catch (error) {
            console.error(chalk.red(`❌ Erreur lors de la navigation vers ${url}:`), error);
            throw error;
        }
    }
    async getPageTitle() {
        if (!this.page) {
            throw new Error('Page non initialisée');
        }
        return await this.page.title();
    }
    async waitForElement(selector, timeout = 10000) {
        if (!this.page) {
            throw new Error('Page non initialisée');
        }
        try {
            await this.page.waitForSelector(selector, { timeout });
        }
        catch (error) {
            console.error(chalk.red(`❌ Élément non trouvé: ${selector}`));
            throw error;
        }
    }
    async clickElement(selector) {
        if (!this.page) {
            throw new Error('Page non initialisée');
        }
        try {
            await this.waitForElement(selector);
            await this.page.click(selector);
            await new Promise(resolve => setTimeout(resolve, this.config.delay));
        }
        catch (error) {
            console.error(chalk.red(`❌ Erreur lors du clic sur ${selector}:`), error);
            throw error;
        }
    }
    async getElementText(selector) {
        if (!this.page) {
            throw new Error('Page non initialisée');
        }
        try {
            await this.waitForElement(selector);
            const element = await this.page.$(selector);
            if (!element) {
                throw new Error(`Élément non trouvé: ${selector}`);
            }
            return await this.page.evaluate(el => el.textContent, element);
        }
        catch (error) {
            console.error(chalk.red(`❌ Erreur lors de la récupération du texte de ${selector}:`), error);
            throw error;
        }
    }
    async isElementVisible(selector) {
        if (!this.page) {
            throw new Error('Page non initialisée');
        }
        try {
            const element = await this.page.$(selector);
            if (!element)
                return false;
            const isVisible = await this.page.evaluate(el => {
                const style = window.getComputedStyle(el);
                return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
            }, element);
            return isVisible;
        }
        catch (error) {
            return false;
        }
    }
    async takeScreenshot(filename) {
        if (!this.page) {
            throw new Error('Page non initialisée');
        }
        try {
            await this.page.screenshot({ path: filename, fullPage: true });
            console.log(chalk.green(`📸 Capture d'écran sauvegardée: ${filename}`));
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la capture d\'écran:'), error);
        }
    }
    async closePopups() {
        if (!this.page)
            return;
        try {
            console.log(chalk.blue('🔍 Recherche de popups...'));
            // Sélecteurs communs pour les popups
            const popupSelectors = [
                // Popup spécifique demonicscans.org - PRIORITÉ HAUTE
                '#login-container div[onclick="closesub()"]',
                'div[onclick="closesub()"]',
                // Popups génériques
                '[class*="popup"]',
                '[class*="modal"]',
                '[class*="overlay"]',
                '[class*="dialog"]',
                '[class*="alert"]',
                '[class*="notification"]',
                '[id*="popup"]',
                '[id*="modal"]',
                '[id*="overlay"]',
                '[id*="dialog"]',
                '[id*="alert"]',
                '[id*="notification"]',
                // Boutons de fermeture
                '.close',
                '.close-btn',
                '.popup-close',
                '.modal-close',
                '[class*="close"]',
                '[class*="dismiss"]',
                '[aria-label*="close"]',
                '[aria-label*="fermer"]',
                '[title*="close"]',
                '[title*="fermer"]',
                // Rôles ARIA
                '[role="dialog"]',
                '[role="alertdialog"]',
                '[aria-modal="true"]',
                // Éléments spécifiques à demonicscans
                '.advertisement',
                '.ads',
                '.promo',
                '.banner',
                '.cookie-banner',
                '.gdpr-banner',
                '.consent-banner',
                // Boutons de fermeture spécifiques
                'button[class*="close"]',
                'button[class*="dismiss"]',
                'button[class*="cancel"]',
                '[role="button"][class*="close"]',
                // Éléments avec z-index élevé
                '[style*="z-index"]'
            ];
            let popupsClosed = 0;
            for (const selector of popupSelectors) {
                try {
                    const elements = await this.page.$$(selector);
                    for (const element of elements) {
                        const isVisible = await this.page.evaluate(el => {
                            const style = window.getComputedStyle(el);
                            return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
                        }, element);
                        if (isVisible) {
                            await element.click();
                            popupsClosed++;
                            console.log(chalk.green(`✅ Popup fermé avec le sélecteur: ${selector}`));
                            await new Promise(resolve => setTimeout(resolve, 100));
                        }
                    }
                }
                catch (error) {
                    // Continuer avec le sélecteur suivant
                    continue;
                }
            }
            // Essayer de fermer avec Escape (plusieurs fois)
            for (let i = 0; i < 3; i++) {
                try {
                    await this.page.keyboard.press('Escape');
                    await new Promise(resolve => setTimeout(resolve, 200));
                }
                catch (error) {
                    // Ignorer les erreurs
                }
            }
            console.log(chalk.blue('⌨️  Touches Escape pressées'));
            // Essayer de fermer la popup de souscription spécifiquement
            try {
                const subscriptionPopup = await this.page.$('#login-container div[onclick="closesub()"]');
                if (subscriptionPopup) {
                    await subscriptionPopup.click();
                    console.log(chalk.green('✅ Popup de souscription fermée !'));
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
            }
            catch (error) {
                // Ignorer les erreurs
            }
            // Essayer de cliquer sur les zones vides pour fermer les overlays
            try {
                await this.page.click('body', { offset: { x: 10, y: 10 } });
                await new Promise(resolve => setTimeout(resolve, 200));
                await this.page.click('body', { offset: { x: 100, y: 100 } });
                await new Promise(resolve => setTimeout(resolve, 200));
                console.log(chalk.blue('🖱️  Clics sur le body pour fermer les overlays'));
            }
            catch (error) {
                // Ignorer les erreurs de clic
            }
            if (popupsClosed > 0) {
                console.log(chalk.green(`✅ ${popupsClosed} popup(s) fermé(s)`));
            }
            else {
                console.log(chalk.cyan('ℹ️  Aucun popup détecté'));
            }
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la fermeture des popups:'), error);
        }
    }
    async handleNewTabs() {
        if (!this.browser)
            return;
        try {
            const pages = await this.browser.pages();
            // Si on a plus d'une page, fermer les onglets de pub
            if (pages.length > 1) {
                console.log(chalk.blue(`🔍 Détection de ${pages.length} onglets, vérification des pubs...`));
                for (let i = 1; i < pages.length; i++) {
                    const page = pages[i];
                    const url = page.url();
                    // Fermer SEULEMENT les onglets de pub (pas notre manga)
                    if (url.includes('alibaba') ||
                        url.includes('amazon') ||
                        url.includes('ads') ||
                        url.includes('advertisement') ||
                        url.includes('promo') ||
                        url.includes('buy') ||
                        url.includes('shop') ||
                        !url.includes('demonicscans.org')) {
                        await page.close();
                        console.log(chalk.yellow(`🗑️ Onglet de pub fermé: ${url}`));
                    }
                }
            }
            // NE PAS changer l'onglet principal - garder celui sur lequel on travaille
            console.log(chalk.green(`✅ Onglets de pub nettoyés, onglet principal conservé`));
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la gestion des onglets:'), error);
        }
    }
    async close() {
        try {
            if (this.browser) {
                await this.browser.close();
                console.log(chalk.blue('🔒 Navigateur fermé'));
            }
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la fermeture du navigateur:'), error);
        }
    }
    getPage() {
        return this.page;
    }
}
//# sourceMappingURL=browser.js.map
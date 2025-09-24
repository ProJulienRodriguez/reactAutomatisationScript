import puppeteer from 'puppeteer';
import chalk from 'chalk';
async function simpleNavigationTest() {
    console.log(chalk.blue('🔍 Test simple de navigation'));
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        args: ['--start-maximized', '--disable-popup-blocking']
    });
    const page = await browser.newPage();
    try {
        console.log(chalk.green('✅ Navigateur initialisé'));
        // Configuration pour gérer les popups
        await page.evaluateOnNewDocument(() => {
            window.alert = () => { };
            window.confirm = () => true;
            window.prompt = () => '';
        });
        // Aller sur la page
        console.log(chalk.blue('🔗 Navigation vers la page...'));
        try {
            await page.goto('https://demonicscans.org/title/Martial-Peak/chapter/1/1', {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            });
            console.log(chalk.green('✅ Page chargée'));
            // Attendre un peu
            await new Promise(resolve => setTimeout(resolve, 3000));
            const title = await page.title();
            const url = page.url();
            console.log(chalk.cyan(`Titre: ${title}`));
            console.log(chalk.cyan(`URL: ${url}`));
            // Chercher des popups
            console.log(chalk.blue('🔍 Recherche de popups...'));
            const popups = await page.evaluate(() => {
                const popupSelectors = [
                    '[class*="popup"]',
                    '[class*="modal"]',
                    '[class*="overlay"]',
                    '[id*="popup"]',
                    '[id*="modal"]',
                    '.close',
                    '.close-btn'
                ];
                const foundPopups = [];
                for (const selector of popupSelectors) {
                    const elements = document.querySelectorAll(selector);
                    elements.forEach(el => {
                        const style = window.getComputedStyle(el);
                        if (style.display !== 'none' && style.visibility !== 'hidden') {
                            foundPopups.push({
                                selector,
                                text: el.textContent?.trim(),
                                className: el.className,
                                tagName: el.tagName
                            });
                        }
                    });
                }
                return foundPopups;
            });
            console.log(chalk.cyan('Popups trouvés:'));
            popups.forEach((popup, i) => {
                console.log(`${i + 1}. [${popup.tagName}] "${popup.text}" (class: ${popup.className})`);
            });
            // Essayer de fermer les popups
            if (popups.length > 0) {
                console.log(chalk.blue('🔧 Tentative de fermeture des popups...'));
                for (const popup of popups) {
                    try {
                        await page.click(popup.selector);
                        console.log(chalk.green(`✅ Popup fermé: ${popup.selector}`));
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                    catch (error) {
                        console.log(chalk.yellow(`⚠️  Impossible de fermer: ${popup.selector}`));
                    }
                }
            }
            // Essayer Escape
            await page.keyboard.press('Escape');
            console.log(chalk.blue('⌨️  Touche Escape pressée'));
            // Attendre encore
            await new Promise(resolve => setTimeout(resolve, 2000));
            // Vérifier l'état final
            const finalTitle = await page.title();
            const finalUrl = page.url();
            console.log(chalk.cyan(`\nÉtat final:`));
            console.log(`Titre: ${finalTitle}`);
            console.log(`URL: ${finalUrl}`);
            // Prendre une capture d'écran
            await page.screenshot({ path: 'navigation-test.png', fullPage: true });
            console.log(chalk.green('📸 Capture d\'écran sauvegardée: navigation-test.png'));
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la navigation:'), error);
        }
        console.log(chalk.green('\n✅ Test terminé !'));
        console.log(chalk.yellow('\n⏸️  Appuyez sur Entrée pour fermer le navigateur...'));
        await new Promise(resolve => {
            process.stdin.once('data', () => resolve(undefined));
        });
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors du test:'), error);
    }
    finally {
        await browser.close();
    }
}
simpleNavigationTest().catch(console.error);
//# sourceMappingURL=simple-navigation-test.js.map
import puppeteer from 'puppeteer';
import chalk from 'chalk';
async function simpleDebug() {
    console.log(chalk.blue('🔍 Debug simple des réactions...'));
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        args: ['--start-maximized']
    });
    const page = await browser.newPage();
    try {
        console.log(chalk.blue('🌐 Navigation vers la page...'));
        await page.goto('https://demonicscans.org/title/Martial-Peak/chapter/1/1', {
            waitUntil: 'networkidle2',
            timeout: 60000
        });
        console.log(chalk.blue('⏳ Attente de 3 secondes...'));
        await new Promise(resolve => setTimeout(resolve, 3000));
        // Fermer les popups
        try {
            const subscriptionPopup = await page.$('#login-container div[onclick="closesub()"]');
            if (subscriptionPopup) {
                await subscriptionPopup.click();
                console.log(chalk.green('✅ Popup fermée !'));
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        catch (error) {
            console.log(chalk.yellow('⚠️  Aucune popup trouvée'));
        }
        // Tester chaque sélecteur un par un
        const selectors = [
            '.chapter-reactions .reaction[data-reaction="1"]',
            '.comments-section .reaction[data-reaction="1"]',
            '.chapter-reactions [data-reaction="1"]',
            '.comments-section [data-reaction="1"]',
            '[data-reaction="1"]'
        ];
        console.log(chalk.blue('🔍 Test des sélecteurs...'));
        for (let i = 0; i < selectors.length; i++) {
            const selector = selectors[i];
            console.log(chalk.cyan(`\n${i + 1}. Test du sélecteur: ${selector}`));
            try {
                const element = await page.$(selector);
                if (element) {
                    console.log(chalk.green(`✅ Élément trouvé !`));
                    // Vérifier la visibilité
                    const isVisible = await page.evaluate((sel) => {
                        const el = document.querySelector(sel);
                        if (el) {
                            const style = window.getComputedStyle(el);
                            const rect = el.getBoundingClientRect();
                            return style.display !== 'none' &&
                                style.visibility !== 'hidden' &&
                                rect.width > 0 &&
                                rect.height > 0;
                        }
                        return false;
                    }, selector);
                    if (isVisible) {
                        console.log(chalk.green(`✅ Élément visible !`));
                        // Vérifier le contenu
                        const content = await page.evaluate((sel) => {
                            const el = document.querySelector(sel);
                            return el ? el.textContent?.trim() : null;
                        }, selector);
                        console.log(chalk.blue(`📝 Contenu: "${content}"`));
                        // Essayer de cliquer
                        try {
                            await page.click(selector);
                            console.log(chalk.green(`✅ Clic effectué !`));
                            await new Promise(resolve => setTimeout(resolve, 1000));
                            // Vérifier le nouveau compte
                            const newCount = await page.evaluate((sel) => {
                                const el = document.querySelector(sel);
                                if (el) {
                                    const countSpan = el.querySelector('.reaction-count');
                                    return countSpan ? countSpan.textContent : null;
                                }
                                return null;
                            }, selector);
                            console.log(chalk.green(`📊 Nouveau compte: ${newCount}`));
                        }
                        catch (clickError) {
                            console.log(chalk.red(`❌ Erreur de clic: ${clickError}`));
                        }
                    }
                    else {
                        console.log(chalk.yellow(`⚠️  Élément non visible`));
                    }
                }
                else {
                    console.log(chalk.red(`❌ Élément non trouvé`));
                }
            }
            catch (error) {
                console.log(chalk.red(`❌ Erreur: ${error}`));
            }
        }
        // Prendre une capture d'écran
        await page.screenshot({ path: 'simple-debug.png', fullPage: true });
        console.log(chalk.blue('📸 Capture d\'écran sauvegardée: simple-debug.png'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur:'), error);
    }
    finally {
        await browser.close();
    }
}
simpleDebug().catch(console.error);

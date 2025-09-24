import { DemonscanAutomation } from './automation/browser.js';
import chalk from 'chalk';
async function debugNavigation() {
    const automation = new DemonscanAutomation({
        headless: false,
        delay: 2000
    });
    try {
        await automation.initialize();
        // Aller sur le chapitre
        const chapterUrl = 'https://demonicscans.org/title/Martial-Peak/chapter/1/1';
        console.log(chalk.blue(`🔍 Analyse de la navigation sur: ${chapterUrl}`));
        await automation.navigateTo(chapterUrl);
        await new Promise(resolve => setTimeout(resolve, 3000));
        // Analyser tous les liens de navigation
        const page = automation.getPage();
        if (page) {
            const navigationInfo = await page.evaluate(() => {
                const links = Array.from(document.querySelectorAll('a'));
                const navigationLinks = links.filter(link => {
                    const text = link.textContent?.toLowerCase() || '';
                    const href = link.href || '';
                    const title = link.getAttribute('title') || '';
                    return text.includes('chapter') ||
                        text.includes('chapitre') ||
                        text.includes('next') ||
                        text.includes('suivant') ||
                        href.includes('chapter') ||
                        title.includes('chapter') ||
                        title.includes('next');
                });
                return navigationLinks.map(link => ({
                    text: link.textContent?.trim(),
                    href: link.href,
                    title: link.getAttribute('title'),
                    className: link.className,
                    id: link.id
                }));
            });
            console.log(chalk.cyan('🔍 Liens de navigation trouvés:'));
            navigationInfo.forEach((link, index) => {
                console.log(`${index + 1}. "${link.text}" -> ${link.href}`);
                console.log(`   Title: ${link.title || 'N/A'}`);
                console.log(`   Class: ${link.className || 'N/A'}`);
                console.log(`   ID: ${link.id || 'N/A'}`);
                console.log('');
            });
            // Chercher spécifiquement les boutons "Next" ou "Suivant"
            const nextButtons = await page.evaluate(() => {
                const buttons = Array.from(document.querySelectorAll('button, a, div[onclick]'));
                return buttons.filter(btn => {
                    const text = btn.textContent?.toLowerCase() || '';
                    const title = btn.getAttribute('title')?.toLowerCase() || '';
                    return text.includes('next') || text.includes('suivant') ||
                        title.includes('next') || title.includes('suivant');
                }).map(btn => ({
                    tagName: btn.tagName,
                    text: btn.textContent?.trim(),
                    title: btn.getAttribute('title'),
                    className: btn.className,
                    id: btn.id,
                    onclick: btn.getAttribute('onclick')
                }));
            });
            console.log(chalk.cyan('🔍 Boutons "Next" trouvés:'));
            nextButtons.forEach((btn, index) => {
                console.log(`${index + 1}. [${btn.tagName}] "${btn.text}"`);
                console.log(`   Title: ${btn.title || 'N/A'}`);
                console.log(`   Class: ${btn.className || 'N/A'}`);
                console.log(`   ID: ${btn.id || 'N/A'}`);
                console.log(`   OnClick: ${btn.onclick || 'N/A'}`);
                console.log('');
            });
            // Chercher les éléments avec des sélecteurs CSS spécifiques
            const specificSelectors = [
                '.next-chapter',
                '.chapter-next',
                '.btn-next',
                '.next-btn',
                '[data-action="next"]',
                'a[title*="Next"]',
                'a[title*="next"]',
                'a[title*="Suivant"]',
                'a[title*="suivant"]'
            ];
            console.log(chalk.cyan('🔍 Vérification des sélecteurs spécifiques:'));
            for (const selector of specificSelectors) {
                try {
                    const element = await page.$(selector);
                    if (element) {
                        const isVisible = await page.evaluate(el => {
                            const style = window.getComputedStyle(el);
                            return style.display !== 'none' && style.visibility !== 'hidden';
                        }, element);
                        console.log(chalk.green(`✅ ${selector} trouvé (visible: ${isVisible})`));
                    }
                    else {
                        console.log(chalk.red(`❌ ${selector} non trouvé`));
                    }
                }
                catch (error) {
                    console.log(chalk.yellow(`⚠️  Erreur avec ${selector}: ${error}`));
                }
            }
        }
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors du debug:'), error);
    }
    finally {
        console.log(chalk.blue('🔍 Navigateur laissé ouvert pour inspection...'));
        await new Promise(() => { }); // Garder ouvert
    }
}
debugNavigation();
//# sourceMappingURL=debug-navigation.js.map
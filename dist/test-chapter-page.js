import { DemonscanAutomation } from './automation/browser.js';
import chalk from 'chalk';
async function testChapterPage() {
    console.log(chalk.blue('🔍 Test de la page de chapitre spécifique'));
    const automation = new DemonscanAutomation({
        headless: false, // Mode visible
        delay: 2000
    });
    try {
        await automation.initialize();
        console.log(chalk.green('✅ Navigateur initialisé'));
        // Aller sur la page de chapitre
        console.log(chalk.blue('🔗 Navigation vers la page de chapitre...'));
        await automation.navigateTo('https://demonicscans.org/title/Martial-Peak/chapter/1/1');
        await new Promise(resolve => setTimeout(resolve, 5000));
        const pageTitle = await automation.getPageTitle();
        const currentUrl = await automation.getPage()?.url();
        console.log(chalk.cyan(`Titre: ${pageTitle}`));
        console.log(chalk.cyan(`URL: ${currentUrl}`));
        // Analyser la page
        console.log(chalk.blue('\n📝 Analyse de la page...'));
        const pageAnalysis = await automation.getPage()?.evaluate(() => {
            // Chercher des boutons de réaction
            const reactionButtons = Array.from(document.querySelectorAll('button, a, [role="button"], [class*="like"], [class*="heart"], [class*="thumbs"]')).filter(btn => {
                const text = btn.textContent?.toLowerCase() || '';
                const className = btn.className?.toLowerCase() || '';
                return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                    className.includes('like') || className.includes('heart') || className.includes('thumbs') ||
                    text.includes('❤️') || text.includes('👍') || text.includes('👎');
            });
            // Chercher des boutons de navigation
            const navButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(btn => {
                const text = btn.textContent?.toLowerCase() || '';
                const href = btn.getAttribute('href')?.toLowerCase() || '';
                return text.includes('next') || text.includes('suivant') || text.includes('chapitre') ||
                    href.includes('chapter') || href.includes('chapitre');
            });
            // Chercher des liens de chapitres
            const chapterLinks = Array.from(document.querySelectorAll('a')).filter(link => {
                const href = link.getAttribute('href')?.toLowerCase() || '';
                const text = link.textContent?.toLowerCase() || '';
                return href.includes('chapter') || href.includes('chapitre') ||
                    text.includes('chapter') || text.includes('chapitre');
            });
            // Chercher des éléments avec des cœurs/émojis
            const heartElements = Array.from(document.querySelectorAll('*')).filter(el => {
                const text = el.textContent || '';
                return text.includes('❤️') || text.includes('👍') || text.includes('👎');
            });
            return {
                reactionButtons: reactionButtons.slice(0, 10).map(btn => ({
                    text: btn.textContent?.trim(),
                    className: btn.className,
                    tagName: btn.tagName,
                    id: btn.id,
                    href: btn.getAttribute('href')
                })),
                navButtons: navButtons.slice(0, 10).map(btn => ({
                    text: btn.textContent?.trim(),
                    className: btn.className,
                    tagName: btn.tagName,
                    href: btn.getAttribute('href')
                })),
                chapterLinks: chapterLinks.slice(0, 10).map(link => ({
                    text: link.textContent?.trim(),
                    href: link.getAttribute('href')
                })),
                heartElements: heartElements.slice(0, 5).map(el => ({
                    text: el.textContent?.trim(),
                    tagName: el.tagName,
                    className: el.className
                })),
                allButtons: Array.from(document.querySelectorAll('button, a, [role="button"]')).slice(0, 15).map(btn => ({
                    text: btn.textContent?.trim(),
                    className: btn.className,
                    tagName: btn.tagName,
                    id: btn.id
                }))
            };
        });
        console.log(chalk.cyan('\n👍 Boutons de réaction trouvés:'));
        pageAnalysis?.reactionButtons.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (class: ${btn.className}, id: ${btn.id})`);
        });
        console.log(chalk.cyan('\n➡️ Boutons de navigation trouvés:'));
        pageAnalysis?.navButtons.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (href: ${btn.href})`);
        });
        console.log(chalk.cyan('\n📑 Liens de chapitres trouvés:'));
        pageAnalysis?.chapterLinks.forEach((link, i) => {
            console.log(`${i + 1}. "${link.text}" -> ${link.href}`);
        });
        console.log(chalk.cyan('\n❤️ Éléments avec cœurs trouvés:'));
        pageAnalysis?.heartElements.forEach((el, i) => {
            console.log(`${i + 1}. [${el.tagName}] "${el.text}" (class: ${el.className})`);
        });
        console.log(chalk.cyan('\n🔘 Tous les boutons (échantillon):'));
        pageAnalysis?.allButtons.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (class: ${btn.className}, id: ${btn.id})`);
        });
        // Prendre une capture d'écran
        await automation.takeScreenshot('chapter-page-analysis.png');
        console.log(chalk.green('\n📸 Capture d\'écran sauvegardée: chapter-page-analysis.png'));
        console.log(chalk.green('\n✅ Analyse terminée !'));
        console.log(chalk.yellow('\n⏸️  Appuyez sur Entrée pour fermer le navigateur...'));
        await new Promise(resolve => {
            process.stdin.once('data', () => resolve(undefined));
        });
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors du test:'), error);
    }
    finally {
        await automation.close();
    }
}
testChapterPage().catch(console.error);
//# sourceMappingURL=test-chapter-page.js.map
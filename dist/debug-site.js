import puppeteer from 'puppeteer';
import chalk from 'chalk';
async function debugSite() {
    const browser = await puppeteer.launch({
        headless: false, // Mode visible pour voir ce qui se passe
        defaultViewport: null,
        args: ['--start-maximized']
    });
    const page = await browser.newPage();
    try {
        console.log(chalk.blue('🔍 Analyse de la structure du site demonicscans.org...'));
        // Aller sur la page d'accueil
        await page.goto('https://demonicscans.org/', { waitUntil: 'networkidle2' });
        await new Promise(resolve => setTimeout(resolve, 3000));
        console.log(chalk.green('✅ Page d\'accueil chargée'));
        // Analyser les éléments disponibles
        const pageInfo = await page.evaluate(() => {
            // Chercher tous les liens de manga
            const mangaLinks = Array.from(document.querySelectorAll('a[href*="/manga/"]'));
            // Chercher des boutons de réaction
            const reactionButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                const text = el.textContent?.toLowerCase() || '';
                const title = el.getAttribute('title')?.toLowerCase() || '';
                return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                    text.includes('j\'aime') || text.includes('aimer') || text.includes('👍') || text.includes('❤️');
            });
            // Chercher des boutons de navigation
            const navButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                const text = el.textContent?.toLowerCase() || '';
                const title = el.getAttribute('title')?.toLowerCase() || '';
                return text.includes('next') || text.includes('suivant') || text.includes('chapitre') ||
                    text.includes('chapter') || title.includes('next') || title.includes('suivant');
            });
            return {
                title: document.title,
                url: window.location.href,
                mangaLinks: mangaLinks.slice(0, 5).map(link => ({
                    text: link.textContent?.trim(),
                    href: link.getAttribute('href')
                })),
                reactionButtons: reactionButtons.slice(0, 5).map(btn => ({
                    text: btn.textContent?.trim(),
                    title: btn.getAttribute('title'),
                    className: btn.className,
                    tagName: btn.tagName
                })),
                navButtons: navButtons.slice(0, 5).map(btn => ({
                    text: btn.textContent?.trim(),
                    title: btn.getAttribute('title'),
                    className: btn.className,
                    tagName: btn.tagName
                })),
                allButtons: Array.from(document.querySelectorAll('button, a, [role="button"]')).slice(0, 10).map(btn => ({
                    text: btn.textContent?.trim(),
                    title: btn.getAttribute('title'),
                    className: btn.className,
                    tagName: btn.tagName
                }))
            };
        });
        console.log(chalk.cyan('\n📊 Informations de la page:'));
        console.log(`Titre: ${pageInfo.title}`);
        console.log(`URL: ${pageInfo.url}`);
        console.log(chalk.cyan('\n📚 Liens de manga trouvés:'));
        pageInfo.mangaLinks.forEach((link, i) => {
            console.log(`${i + 1}. ${link.text} -> ${link.href}`);
        });
        console.log(chalk.cyan('\n👍 Boutons de réaction trouvés:'));
        pageInfo.reactionButtons.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (title: ${btn.title}) (class: ${btn.className})`);
        });
        console.log(chalk.cyan('\n➡️ Boutons de navigation trouvés:'));
        pageInfo.navButtons.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (title: ${btn.title}) (class: ${btn.className})`);
        });
        console.log(chalk.cyan('\n🔘 Tous les boutons (échantillon):'));
        pageInfo.allButtons.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (title: ${btn.title}) (class: ${btn.className})`);
        });
        // Maintenant, essayons d'aller sur un manga spécifique
        if (pageInfo.mangaLinks.length > 0) {
            const firstManga = pageInfo.mangaLinks[0];
            console.log(chalk.yellow(`\n🔍 Analyse du manga: ${firstManga.text}`));
            // Construire l'URL complète
            const fullUrl = firstManga.href.startsWith('http') ? firstManga.href : `https://demonicscans.org${firstManga.href}`;
            console.log(chalk.blue(`URL complète: ${fullUrl}`));
            await page.goto(fullUrl, { waitUntil: 'networkidle2' });
            await new Promise(resolve => setTimeout(resolve, 3000));
            const mangaPageInfo = await page.evaluate(() => {
                // Chercher des chapitres
                const chapters = Array.from(document.querySelectorAll('a[href*="chapter"], a[href*="chapitre"], [class*="chapter"]'));
                // Chercher des boutons de réaction sur la page du manga
                const reactionButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                    const text = el.textContent?.toLowerCase() || '';
                    const title = el.getAttribute('title')?.toLowerCase() || '';
                    return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                        text.includes('j\'aime') || text.includes('aimer') || text.includes('👍') || text.includes('❤️');
                });
                return {
                    title: document.title,
                    url: window.location.href,
                    chapters: chapters.slice(0, 5).map(ch => ({
                        text: ch.textContent?.trim(),
                        href: ch.getAttribute('href')
                    })),
                    reactionButtons: reactionButtons.slice(0, 5).map(btn => ({
                        text: btn.textContent?.trim(),
                        title: btn.getAttribute('title'),
                        className: btn.className,
                        tagName: btn.tagName
                    }))
                };
            });
            console.log(chalk.green(`\n📖 Page du manga: ${mangaPageInfo.title}`));
            console.log(chalk.cyan('\n📑 Chapitres trouvés:'));
            mangaPageInfo.chapters.forEach((ch, i) => {
                console.log(`${i + 1}. ${ch.text} -> ${ch.href}`);
            });
            console.log(chalk.cyan('\n👍 Boutons de réaction sur la page du manga:'));
            mangaPageInfo.reactionButtons.forEach((btn, i) => {
                console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (title: ${btn.title}) (class: ${btn.className})`);
            });
        }
        console.log(chalk.green('\n✅ Analyse terminée !'));
        console.log(chalk.yellow('\n⏸️  Appuyez sur Entrée pour fermer le navigateur...'));
        // Attendre que l'utilisateur appuie sur Entrée
        await new Promise(resolve => {
            process.stdin.once('data', () => resolve(undefined));
        });
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur lors de l\'analyse:'), error);
    }
    finally {
        await browser.close();
    }
}
debugSite().catch(console.error);
//# sourceMappingURL=debug-site.js.map
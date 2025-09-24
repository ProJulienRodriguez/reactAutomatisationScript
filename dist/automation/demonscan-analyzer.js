import puppeteer from 'puppeteer';
import chalk from 'chalk';
export class DemonscanAnalyzer {
    browser = null;
    page = null;
    async initialize() {
        this.browser = await puppeteer.launch({
            headless: false,
            defaultViewport: null,
            args: ['--start-maximized']
        });
        this.page = await this.browser.newPage();
    }
    async analyzeMangaPage(mangaUrl) {
        try {
            console.log(chalk.blue(`🔍 Analyse de la page manga: ${mangaUrl}`));
            await this.page.goto(mangaUrl, { waitUntil: 'networkidle2' });
            await new Promise(resolve => setTimeout(resolve, 3000));
            const pageInfo = await this.page.evaluate(() => {
                // Chercher tous les liens de chapitres
                const chapterLinks = Array.from(document.querySelectorAll('a')).filter(link => {
                    const href = link.getAttribute('href') || '';
                    const text = link.textContent?.toLowerCase() || '';
                    return href.includes('chapter') || href.includes('chapitre') ||
                        text.includes('chapter') || text.includes('chapitre');
                });
                // Chercher des boutons de réaction
                const reactionButtons = Array.from(document.querySelectorAll('button, a, [role="button"], [class*="like"], [class*="heart"], [class*="thumbs"]')).filter(el => {
                    const text = el.textContent?.toLowerCase() || '';
                    const title = el.getAttribute('title')?.toLowerCase() || '';
                    const className = el.className?.toLowerCase() || '';
                    return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                        text.includes('j\'aime') || text.includes('aimer') || text.includes('👍') || text.includes('❤️') ||
                        className.includes('like') || className.includes('heart') || className.includes('thumbs');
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
                    chapterLinks: chapterLinks.slice(0, 10).map(link => ({
                        text: link.textContent?.trim(),
                        href: link.getAttribute('href'),
                        className: link.className
                    })),
                    reactionButtons: reactionButtons.slice(0, 10).map(btn => ({
                        text: btn.textContent?.trim(),
                        title: btn.getAttribute('title'),
                        className: btn.className,
                        tagName: btn.tagName,
                        id: btn.id
                    })),
                    navButtons: navButtons.slice(0, 10).map(btn => ({
                        text: btn.textContent?.trim(),
                        title: btn.getAttribute('title'),
                        className: btn.className,
                        tagName: btn.tagName,
                        id: btn.id
                    })),
                    allClickableElements: Array.from(document.querySelectorAll('button, a, [role="button"], [onclick], [class*="btn"], [class*="button"]')).slice(0, 20).map(el => ({
                        text: el.textContent?.trim(),
                        title: el.getAttribute('title'),
                        className: el.className,
                        tagName: el.tagName,
                        id: el.id,
                        href: el.getAttribute('href')
                    }))
                };
            });
            console.log(chalk.green(`\n📖 Page analysée: ${pageInfo.title}`));
            console.log(chalk.cyan(`URL: ${pageInfo.url}`));
            console.log(chalk.cyan('\n📑 Liens de chapitres trouvés:'));
            pageInfo.chapterLinks.forEach((link, i) => {
                console.log(`${i + 1}. "${link.text}" -> ${link.href} (class: ${link.className})`);
            });
            console.log(chalk.cyan('\n👍 Boutons de réaction trouvés:'));
            pageInfo.reactionButtons.forEach((btn, i) => {
                console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (title: ${btn.title}) (class: ${btn.className}) (id: ${btn.id})`);
            });
            console.log(chalk.cyan('\n➡️ Boutons de navigation trouvés:'));
            pageInfo.navButtons.forEach((btn, i) => {
                console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (title: ${btn.title}) (class: ${btn.className}) (id: ${btn.id})`);
            });
            console.log(chalk.cyan('\n🔘 Tous les éléments cliquables (échantillon):'));
            pageInfo.allClickableElements.forEach((el, i) => {
                console.log(`${i + 1}. [${el.tagName}] "${el.text}" (title: ${el.title}) (class: ${el.className}) (id: ${el.id}) (href: ${el.href})`);
            });
            return pageInfo;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de l\'analyse:'), error);
            throw error;
        }
    }
    async analyzeChapterPage(chapterUrl) {
        try {
            console.log(chalk.blue(`🔍 Analyse de la page chapitre: ${chapterUrl}`));
            await this.page.goto(chapterUrl, { waitUntil: 'networkidle2' });
            await new Promise(resolve => setTimeout(resolve, 3000));
            const chapterInfo = await this.page.evaluate(() => {
                // Chercher des boutons de réaction sur la page du chapitre
                const reactionButtons = Array.from(document.querySelectorAll('button, a, [role="button"], [class*="like"], [class*="heart"], [class*="thumbs"], [class*="reaction"]')).filter(el => {
                    const text = el.textContent?.toLowerCase() || '';
                    const title = el.getAttribute('title')?.toLowerCase() || '';
                    const className = el.className?.toLowerCase() || '';
                    return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                        text.includes('j\'aime') || text.includes('aimer') || text.includes('👍') || text.includes('❤️') ||
                        className.includes('like') || className.includes('heart') || className.includes('thumbs') ||
                        className.includes('reaction');
                });
                // Chercher des boutons de navigation entre chapitres
                const navButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                    const text = el.textContent?.toLowerCase() || '';
                    const title = el.getAttribute('title')?.toLowerCase() || '';
                    const href = el.getAttribute('href')?.toLowerCase() || '';
                    return text.includes('next') || text.includes('suivant') || text.includes('chapitre') ||
                        text.includes('chapter') || title.includes('next') || title.includes('suivant') ||
                        href.includes('chapter') || href.includes('chapitre');
                });
                // Chercher des images de manga (pour vérifier qu'on est sur un chapitre)
                const mangaImages = Array.from(document.querySelectorAll('img')).filter(img => {
                    const src = img.getAttribute('src') || '';
                    return src.includes('chapter') || src.includes('chapitre') || src.includes('manga') ||
                        img.alt?.toLowerCase().includes('chapter') || img.alt?.toLowerCase().includes('chapitre');
                });
                return {
                    title: document.title,
                    url: window.location.href,
                    reactionButtons: reactionButtons.slice(0, 10).map(btn => ({
                        text: btn.textContent?.trim(),
                        title: btn.getAttribute('title'),
                        className: btn.className,
                        tagName: btn.tagName,
                        id: btn.id
                    })),
                    navButtons: navButtons.slice(0, 10).map(btn => ({
                        text: btn.textContent?.trim(),
                        title: btn.getAttribute('title'),
                        className: btn.className,
                        tagName: btn.tagName,
                        id: btn.id,
                        href: btn.getAttribute('href')
                    })),
                    mangaImages: mangaImages.slice(0, 5).map(img => ({
                        src: img.getAttribute('src'),
                        alt: img.getAttribute('alt'),
                        className: img.className
                    })),
                    allClickableElements: Array.from(document.querySelectorAll('button, a, [role="button"], [onclick], [class*="btn"], [class*="button"]')).slice(0, 15).map(el => ({
                        text: el.textContent?.trim(),
                        title: el.getAttribute('title'),
                        className: el.className,
                        tagName: el.tagName,
                        id: el.id,
                        href: el.getAttribute('href')
                    }))
                };
            });
            console.log(chalk.green(`\n📖 Chapitre analysé: ${chapterInfo.title}`));
            console.log(chalk.cyan(`URL: ${chapterInfo.url}`));
            console.log(chalk.cyan('\n👍 Boutons de réaction sur le chapitre:'));
            chapterInfo.reactionButtons.forEach((btn, i) => {
                console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (title: ${btn.title}) (class: ${btn.className}) (id: ${btn.id})`);
            });
            console.log(chalk.cyan('\n➡️ Boutons de navigation sur le chapitre:'));
            chapterInfo.navButtons.forEach((btn, i) => {
                console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (title: ${btn.title}) (class: ${btn.className}) (id: ${btn.id}) (href: ${btn.href})`);
            });
            console.log(chalk.cyan('\n🖼️ Images de manga trouvées:'));
            chapterInfo.mangaImages.forEach((img, i) => {
                console.log(`${i + 1}. src: ${img.src} (alt: ${img.alt}) (class: ${img.className})`);
            });
            console.log(chalk.cyan('\n🔘 Éléments cliquables sur le chapitre:'));
            chapterInfo.allClickableElements.forEach((el, i) => {
                console.log(`${i + 1}. [${el.tagName}] "${el.text}" (title: ${el.title}) (class: ${el.className}) (id: ${el.id}) (href: ${el.href})`);
            });
            return chapterInfo;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de l\'analyse du chapitre:'), error);
            throw error;
        }
    }
    async close() {
        if (this.browser) {
            await this.browser.close();
        }
    }
}
//# sourceMappingURL=demonscan-analyzer.js.map
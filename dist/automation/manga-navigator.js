import chalk from 'chalk';
export class MangaNavigator {
    automation;
    constructor(automation) {
        this.automation = automation;
    }
    async navigateToManga(mangaUrl) {
        try {
            console.log(chalk.blue(`📖 Navigation vers le manga: ${mangaUrl}`));
            await this.automation.navigateTo(mangaUrl);
            // Vérifier que nous sommes bien sur une page de manga
            await this.automation.waitForElement('body', 10000);
            // Attendre que la page soit complètement chargée
            await new Promise(resolve => setTimeout(resolve, 3000));
            console.log(chalk.green('✅ Navigation vers le manga réussie'));
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la navigation vers le manga:'), error);
            throw error;
        }
    }
    async goToNextChapter() {
        try {
            console.log(chalk.blue('➡️  Recherche du chapitre suivant...'));
            // Sélecteurs possibles pour le bouton "chapitre suivant"
            const nextChapterSelectors = [
                // Sélecteur spécifique demonicscans.org
                'a.nextchap',
                'a.nextchap span',
                // Sélecteurs génériques
                'a[title*="Next"]',
                'a[title*="next"]',
                'a[title*="Suivant"]',
                'a[title*="suivant"]',
                '.next-chapter',
                '.chapter-next',
                '[data-action="next"]',
                '.btn-next',
                '.next-btn'
            ];
            let nextChapterFound = false;
            for (const selector of nextChapterSelectors) {
                try {
                    const isVisible = await this.automation.isElementVisible(selector);
                    if (isVisible) {
                        console.log(chalk.green(`✅ Bouton chapitre suivant trouvé: ${selector}`));
                        await this.automation.clickElement(selector);
                        nextChapterFound = true;
                        break;
                    }
                }
                catch (error) {
                    // Continuer avec le sélecteur suivant
                    continue;
                }
            }
            if (!nextChapterFound) {
                // Essayer de trouver un lien avec du texte contenant "next" ou "suivant"
                const page = this.automation.getPage();
                if (page) {
                    try {
                        const nextLink = await page.evaluate(() => {
                            const links = Array.from(document.querySelectorAll('a'));
                            return links.find(link => {
                                const text = link.textContent?.toLowerCase() || '';
                                const title = link.getAttribute('title')?.toLowerCase() || '';
                                return text.includes('next') || text.includes('suivant') ||
                                    title.includes('next') || title.includes('suivant');
                            });
                        });
                        if (nextLink) {
                            console.log(chalk.green('✅ Lien chapitre suivant trouvé par analyse du texte'));
                            await page.click('a');
                            nextChapterFound = true;
                        }
                    }
                    catch (error) {
                        console.log(chalk.yellow('⚠️  Aucun lien chapitre suivant trouvé par analyse du texte'));
                    }
                }
            }
            if (nextChapterFound) {
                // Attendre que le nouveau chapitre se charge (délai minimum)
                await new Promise(resolve => setTimeout(resolve, 800));
                console.log(chalk.green('✅ Navigation vers le chapitre suivant réussie'));
            }
            else {
                console.log(chalk.yellow('⚠️  Aucun chapitre suivant trouvé'));
            }
            return nextChapterFound;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la navigation vers le chapitre suivant:'), error);
            return false;
        }
    }
    async getCurrentChapterInfo() {
        try {
            const page = this.automation.getPage();
            if (!page)
                return null;
            const chapterInfo = await page.evaluate(() => {
                // Essayer de trouver le titre du chapitre
                const titleSelectors = [
                    'h1',
                    '.chapter-title',
                    '.title',
                    '[class*="chapter"]',
                    '[class*="title"]'
                ];
                let title = '';
                for (const selector of titleSelectors) {
                    const element = document.querySelector(selector);
                    if (element && element.textContent) {
                        title = element.textContent.trim();
                        break;
                    }
                }
                // Essayer d'extraire le numéro du chapitre
                const chapterNumber = title.match(/chapter\s*(\d+)/i)?.[1] ||
                    title.match(/chapitre\s*(\d+)/i)?.[1] ||
                    title.match(/(\d+)/)?.[1] || '';
                return { title, number: chapterNumber };
            });
            return chapterInfo;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la récupération des informations du chapitre:'), error);
            return null;
        }
    }
    async isChapterLoaded() {
        try {
            // Vérifier que la page est chargée en cherchant des éléments typiques d'un chapitre
            const chapterIndicators = [
                'img[src*="chapter"]',
                '.chapter-content',
                '.manga-reader',
                '.reader-content',
                '[class*="chapter"]',
                '[class*="reader"]'
            ];
            for (const selector of chapterIndicators) {
                const isVisible = await this.automation.isElementVisible(selector);
                if (isVisible) {
                    return true;
                }
            }
            return false;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la vérification du chargement du chapitre:'), error);
            return false;
        }
    }
}
//# sourceMappingURL=manga-navigator.js.map
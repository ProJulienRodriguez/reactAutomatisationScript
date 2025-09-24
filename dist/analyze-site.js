import puppeteer from 'puppeteer';
import chalk from 'chalk';
async function analyzeSite() {
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        args: ['--start-maximized']
    });
    const page = await browser.newPage();
    try {
        console.log(chalk.blue('🔍 Analyse complète de demonicscans.org...'));
        // 1. Analyser la page d'accueil
        console.log(chalk.yellow('\n📖 1. Analyse de la page d\'accueil'));
        await page.goto('https://demonicscans.org/', { waitUntil: 'networkidle2' });
        await new Promise(resolve => setTimeout(resolve, 3000));
        const homePageInfo = await page.evaluate(() => {
            // Chercher des liens de connexion
            const loginLinks = Array.from(document.querySelectorAll('a')).filter(link => {
                const text = link.textContent?.toLowerCase() || '';
                const href = link.getAttribute('href')?.toLowerCase() || '';
                return text.includes('login') || text.includes('sign in') || text.includes('se connecter') ||
                    href.includes('login') || href.includes('signin');
            });
            // Chercher des boutons de réaction
            const reactionButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                const text = el.textContent?.toLowerCase() || '';
                const className = el.className?.toLowerCase() || '';
                return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                    className.includes('like') || className.includes('heart') || className.includes('thumbs');
            });
            return {
                title: document.title,
                url: window.location.href,
                loginLinks: loginLinks.slice(0, 5).map(link => ({
                    text: link.textContent?.trim(),
                    href: link.getAttribute('href')
                })),
                reactionButtons: reactionButtons.slice(0, 5).map(btn => ({
                    text: btn.textContent?.trim(),
                    className: btn.className,
                    tagName: btn.tagName
                }))
            };
        });
        console.log(chalk.green(`✅ Page d'accueil: ${homePageInfo.title}`));
        console.log(chalk.cyan('🔗 Liens de connexion trouvés:'));
        homePageInfo.loginLinks.forEach((link, i) => {
            console.log(`${i + 1}. "${link.text}" -> ${link.href}`);
        });
        console.log(chalk.cyan('👍 Boutons de réaction sur la page d\'accueil:'));
        homePageInfo.reactionButtons.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (class: ${btn.className})`);
        });
        // 2. Tester une page de connexion
        if (homePageInfo.loginLinks.length > 0) {
            console.log(chalk.yellow('\n🔐 2. Analyse de la page de connexion'));
            const loginUrl = homePageInfo.loginLinks[0].href;
            const fullLoginUrl = loginUrl?.startsWith('http') ? loginUrl : `https://demonicscans.org${loginUrl}`;
            await page.goto(fullLoginUrl, { waitUntil: 'networkidle2' });
            await new Promise(resolve => setTimeout(resolve, 3000));
            const loginPageInfo = await page.evaluate(() => {
                // Chercher des formulaires de connexion
                const forms = Array.from(document.querySelectorAll('form'));
                const inputs = Array.from(document.querySelectorAll('input'));
                const buttons = Array.from(document.querySelectorAll('button, input[type="submit"]'));
                return {
                    title: document.title,
                    url: window.location.href,
                    forms: forms.map(form => ({
                        action: form.getAttribute('action'),
                        method: form.getAttribute('method'),
                        className: form.className
                    })),
                    inputs: inputs.map(input => ({
                        type: input.getAttribute('type'),
                        name: input.getAttribute('name'),
                        placeholder: input.getAttribute('placeholder'),
                        className: input.className
                    })),
                    buttons: buttons.map(btn => ({
                        text: btn.textContent?.trim(),
                        type: btn.getAttribute('type'),
                        className: btn.className
                    }))
                };
            });
            console.log(chalk.green(`✅ Page de connexion: ${loginPageInfo.title}`));
            console.log(chalk.cyan('📝 Formulaires trouvés:'));
            loginPageInfo.forms.forEach((form, i) => {
                console.log(`${i + 1}. action: ${form.action}, method: ${form.method}, class: ${form.className}`);
            });
            console.log(chalk.cyan('📝 Champs d\'entrée trouvés:'));
            loginPageInfo.inputs.forEach((input, i) => {
                console.log(`${i + 1}. type: ${input.type}, name: ${input.name}, placeholder: ${input.placeholder}, class: ${input.className}`);
            });
            console.log(chalk.cyan('🔘 Boutons trouvés:'));
            loginPageInfo.buttons.forEach((btn, i) => {
                console.log(`${i + 1}. "${btn.text}" (type: ${btn.type}, class: ${btn.className})`);
            });
        }
        // 3. Analyser une page de manga
        console.log(chalk.yellow('\n📚 3. Analyse d\'une page de manga'));
        await page.goto('https://demonicscans.org/manga/martial-peak', { waitUntil: 'networkidle2' });
        await new Promise(resolve => setTimeout(resolve, 3000));
        const mangaPageInfo = await page.evaluate(() => {
            // Chercher des chapitres
            const chapters = Array.from(document.querySelectorAll('a')).filter(link => {
                const href = link.getAttribute('href')?.toLowerCase() || '';
                const text = link.textContent?.toLowerCase() || '';
                return href.includes('chapter') || href.includes('chapitre') ||
                    text.includes('chapter') || text.includes('chapitre');
            });
            // Chercher des boutons de réaction
            const reactionButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                const text = el.textContent?.toLowerCase() || '';
                const className = el.className?.toLowerCase() || '';
                return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                    className.includes('like') || className.includes('heart') || className.includes('thumbs');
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
                    className: btn.className,
                    tagName: btn.tagName
                }))
            };
        });
        console.log(chalk.green(`✅ Page du manga: ${mangaPageInfo.title}`));
        console.log(chalk.cyan('📑 Chapitres trouvés:'));
        mangaPageInfo.chapters.forEach((ch, i) => {
            console.log(`${i + 1}. "${ch.text}" -> ${ch.href}`);
        });
        console.log(chalk.cyan('👍 Boutons de réaction sur la page du manga:'));
        mangaPageInfo.reactionButtons.forEach((btn, i) => {
            console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (class: ${btn.className})`);
        });
        // 4. Tester un chapitre spécifique
        if (mangaPageInfo.chapters.length > 0) {
            console.log(chalk.yellow('\n📖 4. Analyse d\'un chapitre spécifique'));
            const chapterUrl = mangaPageInfo.chapters[0].href;
            const fullChapterUrl = chapterUrl?.startsWith('http') ? chapterUrl : `https://demonicscans.org${chapterUrl}`;
            await page.goto(fullChapterUrl, { waitUntil: 'networkidle2' });
            await new Promise(resolve => setTimeout(resolve, 3000));
            const chapterInfo = await page.evaluate(() => {
                // Chercher des boutons de réaction sur le chapitre
                const reactionButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                    const text = el.textContent?.toLowerCase() || '';
                    const className = el.className?.toLowerCase() || '';
                    return text.includes('like') || text.includes('dislike') || text.includes('heart') ||
                        className.includes('like') || className.includes('heart') || className.includes('thumbs');
                });
                // Chercher des boutons de navigation
                const navButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                    const text = el.textContent?.toLowerCase() || '';
                    const href = el.getAttribute('href')?.toLowerCase() || '';
                    return text.includes('next') || text.includes('suivant') || text.includes('chapitre') ||
                        href.includes('chapter') || href.includes('chapitre');
                });
                return {
                    title: document.title,
                    url: window.location.href,
                    reactionButtons: reactionButtons.slice(0, 10).map(btn => ({
                        text: btn.textContent?.trim(),
                        className: btn.className,
                        tagName: btn.tagName,
                        id: btn.id
                    })),
                    navButtons: navButtons.slice(0, 10).map(btn => ({
                        text: btn.textContent?.trim(),
                        className: btn.className,
                        tagName: btn.tagName,
                        href: btn.getAttribute('href')
                    }))
                };
            });
            console.log(chalk.green(`✅ Chapitre: ${chapterInfo.title}`));
            console.log(chalk.cyan('👍 Boutons de réaction sur le chapitre:'));
            chapterInfo.reactionButtons.forEach((btn, i) => {
                console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (class: ${btn.className}, id: ${btn.id})`);
            });
            console.log(chalk.cyan('➡️ Boutons de navigation sur le chapitre:'));
            chapterInfo.navButtons.forEach((btn, i) => {
                console.log(`${i + 1}. [${btn.tagName}] "${btn.text}" (class: ${btn.className}, href: ${btn.href})`);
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
analyzeSite().catch(console.error);
//# sourceMappingURL=analyze-site.js.map
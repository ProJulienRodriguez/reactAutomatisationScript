import puppeteer from 'puppeteer';
import chalk from 'chalk';
async function debugReactions() {
    console.log(chalk.blue('🔍 Débogage des réactions sur demonicscans.org...'));
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        args: ['--start-maximized']
    });
    const page = await browser.newPage();
    // Désactiver les alertes
    await page.evaluateOnNewDocument(() => {
        window.alert = () => { };
        window.confirm = () => true;
        window.prompt = () => '';
    });
    try {
        console.log(chalk.blue('🌐 Navigation vers la page...'));
        await page.goto('https://demonicscans.org/title/Martial-Peak/chapter/1/1', {
            waitUntil: 'networkidle2',
            timeout: 60000
        });
        console.log(chalk.blue('⏳ Attente de 5 secondes...'));
        await new Promise(resolve => setTimeout(resolve, 5000));
        // Analyser la structure des réactions
        console.log(chalk.blue('🔍 Analyse de la structure des réactions...'));
        const reactionInfo = await page.evaluate(() => {
            const reactions = [];
            // Chercher dans .chapter-reactions
            const chapterReactions = document.querySelector('.chapter-reactions');
            if (chapterReactions) {
                console.log('Trouvé .chapter-reactions');
                const reactionElements = chapterReactions.querySelectorAll('[data-reaction]');
                reactionElements.forEach((el, index) => {
                    reactions.push({
                        selector: '.chapter-reactions [data-reaction="' + el.getAttribute('data-reaction') + '"]',
                        dataReaction: el.getAttribute('data-reaction'),
                        text: el.textContent?.trim() || '',
                        className: el.className,
                        tagName: el.tagName,
                        isVisible: window.getComputedStyle(el).display !== 'none'
                    });
                });
            }
            // Chercher dans .comments-section
            const commentsSection = document.querySelector('.comments-section');
            if (commentsSection) {
                console.log('Trouvé .comments-section');
                const reactionElements = commentsSection.querySelectorAll('[data-reaction]');
                reactionElements.forEach((el, index) => {
                    reactions.push({
                        selector: '.comments-section [data-reaction="' + el.getAttribute('data-reaction') + '"]',
                        dataReaction: el.getAttribute('data-reaction'),
                        text: el.textContent?.trim() || '',
                        className: el.className,
                        tagName: el.tagName,
                        isVisible: window.getComputedStyle(el).display !== 'none'
                    });
                });
            }
            // Chercher tous les éléments avec data-reaction
            const allReactions = document.querySelectorAll('[data-reaction]');
            allReactions.forEach((el, index) => {
                const rect = el.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    reactions.push({
                        selector: `[data-reaction="${el.getAttribute('data-reaction')}"]`,
                        dataReaction: el.getAttribute('data-reaction'),
                        text: el.textContent?.trim() || '',
                        className: el.className,
                        tagName: el.tagName,
                        isVisible: window.getComputedStyle(el).display !== 'none',
                        position: { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
                    });
                }
            });
            return reactions;
        });
        console.log(chalk.green(`📊 ${reactionInfo.length} réaction(s) trouvée(s)`));
        // Afficher les réactions trouvées
        for (let i = 0; i < reactionInfo.length; i++) {
            const reaction = reactionInfo[i];
            console.log(chalk.cyan(`\n${i + 1}. Réaction ${reaction.dataReaction}:`));
            console.log(`   Sélecteur: ${reaction.selector}`);
            console.log(`   Texte: "${reaction.text}"`);
            console.log(`   Classe: ${reaction.className}`);
            console.log(`   Visible: ${reaction.isVisible}`);
            if (reaction.position) {
                console.log(`   Position: ${reaction.position.width}x${reaction.position.height} à (${reaction.position.left}, ${reaction.position.top})`);
            }
        }
        // Essayer de cliquer sur la réaction cœur (data-reaction="2")
        console.log(chalk.blue('\n🎯 Test de clic sur la réaction cœur...'));
        const heartReaction = reactionInfo.find(r => r.dataReaction === '2');
        if (heartReaction) {
            console.log(chalk.green(`✅ Réaction cœur trouvée: ${heartReaction.selector}`));
            try {
                await page.click(heartReaction.selector);
                console.log(chalk.green('✅ Clic effectué sur la réaction cœur !'));
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            catch (error) {
                console.log(chalk.red(`❌ Erreur lors du clic: ${error}`));
            }
        }
        else {
            console.log(chalk.yellow('⚠️  Réaction cœur non trouvée'));
        }
        // Prendre une capture d'écran
        await page.screenshot({ path: 'reactions-debug.png', fullPage: true });
        console.log(chalk.blue('📸 Capture d\'écran sauvegardée: reactions-debug.png'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur:'), error);
    }
    finally {
        await browser.close();
    }
}
debugReactions().catch(console.error);

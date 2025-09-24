import puppeteer from 'puppeteer';
import chalk from 'chalk';
async function debugClick() {
    console.log(chalk.blue('🔍 Débogage des clics sur demonicscans.org...'));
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
        // Fermer les popups
        console.log(chalk.blue('🔍 Fermeture des popups...'));
        try {
            const subscriptionPopup = await page.$('#login-container div[onclick="closesub()"]');
            if (subscriptionPopup) {
                await subscriptionPopup.click();
                console.log(chalk.green('✅ Popup de souscription fermée !'));
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        catch (error) {
            console.log(chalk.yellow('⚠️  Aucune popup de souscription trouvée'));
        }
        // Analyser les réactions disponibles
        console.log(chalk.blue('🔍 Analyse des réactions...'));
        const reactions = await page.evaluate(() => {
            const reactionElements = document.querySelectorAll('.chapter-reactions .reaction');
            const results = [];
            reactionElements.forEach((el, index) => {
                const rect = el.getBoundingClientRect();
                const style = window.getComputedStyle(el);
                results.push({
                    index: index,
                    dataReaction: el.getAttribute('data-reaction'),
                    text: el.textContent?.trim() || '',
                    className: el.className,
                    isVisible: style.display !== 'none' && style.visibility !== 'hidden',
                    position: {
                        top: rect.top,
                        left: rect.left,
                        width: rect.width,
                        height: rect.height
                    }
                });
            });
            return results;
        });
        console.log(chalk.green(`📊 ${reactions.length} réaction(s) trouvée(s)`));
        // Afficher les réactions
        for (const reaction of reactions) {
            console.log(chalk.cyan(`\nRéaction ${reaction.dataReaction}:`));
            console.log(`   Texte: "${reaction.text}"`);
            console.log(`   Visible: ${reaction.isVisible}`);
            console.log(`   Position: ${reaction.position.width}x${reaction.position.height} à (${reaction.position.left}, ${reaction.position.top})`);
        }
        // Tester le clic sur la réaction cœur (data-reaction="2")
        console.log(chalk.blue('\n🎯 Test de clic sur la réaction cœur...'));
        try {
            // Scroller vers les réactions
            await page.evaluate(() => {
                const reactionsSection = document.querySelector('.chapter-reactions');
                if (reactionsSection) {
                    reactionsSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            });
            await new Promise(resolve => setTimeout(resolve, 1000));
            // Cliquer sur la réaction cœur
            const heartSelector = '.chapter-reactions [data-reaction="2"]';
            console.log(chalk.blue(`🎯 Tentative de clic sur: ${heartSelector}`));
            // Vérifier que l'élément existe
            const element = await page.$(heartSelector);
            if (element) {
                console.log(chalk.green('✅ Élément trouvé !'));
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
                }, heartSelector);
                if (isVisible) {
                    console.log(chalk.green('✅ Élément visible !'));
                    // Cliquer avec JavaScript
                    await page.evaluate((sel) => {
                        const el = document.querySelector(sel);
                        if (el) {
                            console.log('Clic sur l\'élément:', el);
                            el.click();
                        }
                    }, heartSelector);
                    console.log(chalk.green('✅ Clic effectué !'));
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    // Vérifier si le compte a changé
                    const newCount = await page.evaluate((sel) => {
                        const el = document.querySelector(sel);
                        if (el) {
                            const countSpan = el.querySelector('.reaction-count');
                            return countSpan ? countSpan.textContent : null;
                        }
                        return null;
                    }, heartSelector);
                    console.log(chalk.blue(`📊 Nouveau compte: ${newCount}`));
                }
                else {
                    console.log(chalk.red('❌ Élément non visible'));
                }
            }
            else {
                console.log(chalk.red('❌ Élément non trouvé'));
            }
        }
        catch (error) {
            console.log(chalk.red(`❌ Erreur lors du clic: ${error}`));
        }
        // Prendre une capture d'écran
        await page.screenshot({ path: 'click-debug.png', fullPage: true });
        console.log(chalk.blue('📸 Capture d\'écran sauvegardée: click-debug.png'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur:'), error);
    }
    finally {
        await browser.close();
    }
}
debugClick().catch(console.error);

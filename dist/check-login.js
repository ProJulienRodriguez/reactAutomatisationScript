import puppeteer from 'puppeteer';
import chalk from 'chalk';
async function checkLogin() {
    console.log(chalk.blue('🔍 Vérification de la connexion...'));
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
        // Vérifier la connexion
        console.log(chalk.blue('🔐 Vérification de la connexion...'));
        const loginInfo = await page.evaluate(() => {
            // Chercher les éléments de connexion
            const userInfo = document.querySelector('.user-info');
            const userName = document.querySelector('.user-name');
            const editProfileBtn = document.querySelector('#edit-profile-btn');
            const stamina = document.querySelector('.stamina-wrap');
            return {
                hasUserInfo: !!userInfo,
                hasUserName: !!userName,
                hasEditProfile: !!editProfileBtn,
                hasStamina: !!stamina,
                userName: userName ? userName.textContent : null,
                userInfoHTML: userInfo ? userInfo.outerHTML.substring(0, 200) + '...' : null
            };
        });
        console.log(chalk.cyan('📊 Informations de connexion:'));
        console.log(`   User Info: ${loginInfo.hasUserInfo ? '✅' : '❌'}`);
        console.log(`   User Name: ${loginInfo.hasUserName ? '✅' : '❌'}`);
        console.log(`   Edit Profile: ${loginInfo.hasEditProfile ? '✅' : '❌'}`);
        console.log(`   Stamina: ${loginInfo.hasStamina ? '✅' : '❌'}`);
        if (loginInfo.userName) {
            console.log(chalk.green(`👤 Utilisateur connecté: ${loginInfo.userName}`));
        }
        else {
            console.log(chalk.red('❌ Aucun utilisateur connecté'));
        }
        // Vérifier les réactions
        console.log(chalk.blue('🔍 Vérification des réactions...'));
        const reactionsInfo = await page.evaluate(() => {
            const reactions = document.querySelectorAll('.chapter-reactions .reaction, .comments-section .reaction');
            const results = [];
            reactions.forEach((el, index) => {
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
        console.log(chalk.cyan(`📊 ${reactionsInfo.length} réaction(s) trouvée(s)`));
        for (const reaction of reactionsInfo) {
            console.log(chalk.cyan(`\nRéaction ${reaction.dataReaction}:`));
            console.log(`   Texte: "${reaction.text}"`);
            console.log(`   Visible: ${reaction.isVisible}`);
            console.log(`   Position: ${reaction.position.width}x${reaction.position.height} à (${reaction.position.left}, ${reaction.position.top})`);
        }
        // Si connecté, tester un clic
        if (loginInfo.hasUserInfo && loginInfo.userName) {
            console.log(chalk.blue('\n🎯 Test de clic sur la réaction cœur...'));
            try {
                const heartSelector = '.chapter-reactions .reaction[data-reaction="2"]';
                const element = await page.$(heartSelector);
                if (element) {
                    console.log(chalk.green('✅ Élément trouvé !'));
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
                        // Cliquer
                        await page.click(heartSelector);
                        console.log(chalk.green('✅ Clic effectué !'));
                        await new Promise(resolve => setTimeout(resolve, 2000));
                        // Vérifier le nouveau compte
                        const newCount = await page.evaluate((sel) => {
                            const el = document.querySelector(sel);
                            if (el) {
                                const countSpan = el.querySelector('.reaction-count');
                                return countSpan ? countSpan.textContent : null;
                            }
                            return null;
                        }, heartSelector);
                        console.log(chalk.green(`📊 Nouveau compte: ${newCount}`));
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
                console.log(chalk.red(`❌ Erreur lors du test: ${error}`));
            }
        }
        else {
            console.log(chalk.yellow('⚠️  Non connecté, impossible de tester les réactions'));
        }
        // Prendre une capture d'écran
        await page.screenshot({ path: 'login-check.png', fullPage: true });
        console.log(chalk.blue('📸 Capture d\'écran sauvegardée: login-check.png'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur:'), error);
    }
    finally {
        await browser.close();
    }
}
checkLogin().catch(console.error);

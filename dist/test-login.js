import puppeteer from 'puppeteer';
import chalk from 'chalk';
import { config } from 'dotenv';
// Charger les variables d'environnement
config();
async function testLogin() {
    console.log(chalk.blue('🔐 Test de connexion sur demonicscans.org...'));
    // Vérifier les identifiants
    const email = process.env.DEMONSCAN_EMAIL;
    const password = process.env.DEMONSCAN_PASSWORD;
    if (!email || !password) {
        console.error(chalk.red('❌ Identifiants manquants dans .env'));
        console.log(chalk.yellow('Vérifiez que votre fichier .env contient :'));
        console.log(chalk.yellow('DEMONSCAN_EMAIL=votre_email@example.com'));
        console.log(chalk.yellow('DEMONSCAN_PASSWORD=votre_mot_de_passe'));
        return;
    }
    console.log(chalk.green(`📧 Email: ${email}`));
    console.log(chalk.green(`🔑 Mot de passe: ${'*'.repeat(password.length)}`));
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
        console.log(chalk.blue('🌐 Navigation vers la page de connexion...'));
        await page.goto('https://demonicscans.org/signin.php', {
            waitUntil: 'networkidle2',
            timeout: 60000
        });
        console.log(chalk.blue('⏳ Attente de 3 secondes...'));
        await new Promise(resolve => setTimeout(resolve, 3000));
        // Analyser le formulaire de connexion
        console.log(chalk.blue('🔍 Analyse du formulaire de connexion...'));
        const formInfo = await page.evaluate(() => {
            const emailInput = document.querySelector('input[name="email"]');
            const passwordInput = document.querySelector('input[name="password"]');
            const submitButton = document.querySelector('input[type="submit"]') || document.querySelector('button[type="submit"]');
            return {
                emailInput: emailInput ? { selector: 'input[name="email"]', name: emailInput.getAttribute('name'), type: emailInput.getAttribute('type') } : null,
                passwordInput: passwordInput ? { selector: 'input[name="password"]', name: passwordInput.getAttribute('name') } : null,
                submitButton: submitButton ? { selector: submitButton.tagName === 'BUTTON' ? 'button[type="submit"]' : 'input[type="submit"]', text: submitButton.textContent?.trim() } : null
            };
        });
        console.log(chalk.cyan('📝 Informations du formulaire:'));
        console.log(`   Email: ${formInfo.emailInput ? '✅' : '❌'} ${formInfo.emailInput?.selector}`);
        console.log(`   Password: ${formInfo.passwordInput ? '✅' : '❌'} ${formInfo.passwordInput?.selector}`);
        console.log(`   Submit: ${formInfo.submitButton ? '✅' : '❌'} ${formInfo.submitButton?.selector}`);
        if (!formInfo.emailInput || !formInfo.passwordInput) {
            console.error(chalk.red('❌ Formulaire de connexion non trouvé'));
            return;
        }
        // Remplir le formulaire
        console.log(chalk.blue('📝 Remplissage du formulaire...'));
        // Vider les champs d'abord
        await page.click(formInfo.emailInput.selector, { clickCount: 3 });
        await page.type(formInfo.emailInput.selector, email);
        await page.click(formInfo.passwordInput.selector, { clickCount: 3 });
        await page.type(formInfo.passwordInput.selector, password);
        console.log(chalk.green('✅ Formulaire rempli'));
        // Soumettre le formulaire
        console.log(chalk.blue('🚀 Soumission du formulaire...'));
        if (formInfo.submitButton) {
            await page.click(formInfo.submitButton.selector);
        }
        else {
            await page.keyboard.press('Enter');
        }
        console.log(chalk.blue('⏳ Attente de la réponse du serveur...'));
        await new Promise(resolve => setTimeout(resolve, 5000));
        // Vérifier la connexion
        console.log(chalk.blue('🔐 Vérification de la connexion...'));
        const loginStatus = await page.evaluate(() => {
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
                currentUrl: window.location.href
            };
        });
        console.log(chalk.cyan('📊 Résultat de la connexion:'));
        console.log(`   User Info: ${loginStatus.hasUserInfo ? '✅' : '❌'}`);
        console.log(`   User Name: ${loginStatus.hasUserName ? '✅' : '❌'}`);
        console.log(`   Edit Profile: ${loginStatus.hasEditProfile ? '✅' : '❌'}`);
        console.log(`   Stamina: ${loginStatus.hasStamina ? '✅' : '❌'}`);
        console.log(`   URL actuelle: ${loginStatus.currentUrl}`);
        if (loginStatus.userName) {
            console.log(chalk.green(`🎉 Connexion réussie ! Utilisateur: ${loginStatus.userName}`));
            // Tester les réactions
            console.log(chalk.blue('🎯 Test des réactions...'));
            await page.goto('https://demonicscans.org/title/Martial-Peak/chapter/1/1', {
                waitUntil: 'networkidle2',
                timeout: 60000
            });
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
            // Tester un clic sur la réaction cœur
            try {
                const heartSelector = '.chapter-reactions .reaction[data-reaction="2"]';
                const element = await page.$(heartSelector);
                if (element) {
                    console.log(chalk.green('✅ Réaction cœur trouvée !'));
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
                        console.log(chalk.green('✅ Réaction visible !'));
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
                        console.log(chalk.red('❌ Réaction non visible'));
                    }
                }
                else {
                    console.log(chalk.red('❌ Réaction non trouvée'));
                }
            }
            catch (error) {
                console.log(chalk.red(`❌ Erreur lors du test des réactions: ${error}`));
            }
        }
        else {
            console.log(chalk.red('❌ Connexion échouée'));
            // Prendre une capture d'écran en cas d'échec
            await page.screenshot({ path: 'login-failed.png', fullPage: true });
            console.log(chalk.blue('📸 Capture d\'écran sauvegardée: login-failed.png'));
        }
        // Prendre une capture d'écran finale
        await page.screenshot({ path: 'login-test.png', fullPage: true });
        console.log(chalk.blue('📸 Capture d\'écran sauvegardée: login-test.png'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur:'), error);
    }
    // Ne pas fermer le navigateur automatiquement
    console.log(chalk.blue('🔍 Navigateur laissé ouvert pour inspection...'));
    console.log(chalk.yellow('Appuyez sur Ctrl+C pour fermer le script et le navigateur'));
    // Attendre indéfiniment pour laisser le navigateur ouvert
    await new Promise(() => { });
}
testLogin().catch(console.error);

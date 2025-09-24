import puppeteer from 'puppeteer';
import chalk from 'chalk';
import { config } from 'dotenv';
// Charger les variables d'environnement
config();
async function debugRealLogin() {
    console.log(chalk.blue('🔍 Debug de la vraie connexion...'));
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        args: ['--start-maximized']
    });
    const page = await browser.newPage();
    try {
        console.log(chalk.blue('🌐 Navigation vers demonicscans.org...'));
        await page.goto('https://demonicscans.org/', {
            waitUntil: 'networkidle2',
            timeout: 60000
        });
        console.log(chalk.blue('⏳ Attente de 3 secondes...'));
        await new Promise(resolve => setTimeout(resolve, 3000));
        // Vérifier la vraie connexion
        console.log(chalk.blue('🔍 Vérification de la vraie connexion...'));
        const realLoginStatus = await page.evaluate(() => {
            // Chercher les vrais éléments de connexion
            const userInfo = document.querySelector('.user-info');
            const userName = document.querySelector('.user-name');
            const editProfileBtn = document.querySelector('#edit-profile-btn');
            const stamina = document.querySelector('.stamina-wrap');
            // Chercher les éléments de déconnexion
            const logoutLinks = document.querySelectorAll('a[href*="logout"], a[href*="signout"]');
            const logoutButtons = document.querySelectorAll('button[onclick*="logout"], button[onclick*="signout"]');
            return {
                hasUserInfo: !!userInfo,
                hasUserName: !!userName,
                hasEditProfile: !!editProfileBtn,
                hasStamina: !!stamina,
                userName: userName ? userName.textContent : null,
                logoutLinks: logoutLinks.length,
                logoutButtons: logoutButtons.length,
                currentUrl: window.location.href,
                pageTitle: document.title
            };
        });
        console.log(chalk.cyan('📊 Vérification de la vraie connexion:'));
        console.log(`   User Info: ${realLoginStatus.hasUserInfo ? '✅' : '❌'}`);
        console.log(`   User Name: ${realLoginStatus.hasUserName ? '✅' : '❌'}`);
        console.log(`   Edit Profile: ${realLoginStatus.hasEditProfile ? '✅' : '❌'}`);
        console.log(`   Stamina: ${realLoginStatus.hasStamina ? '✅' : '❌'}`);
        console.log(`   Logout Links: ${realLoginStatus.logoutLinks}`);
        console.log(`   Logout Buttons: ${realLoginStatus.logoutButtons}`);
        console.log(`   URL: ${realLoginStatus.currentUrl}`);
        console.log(`   Title: ${realLoginStatus.pageTitle}`);
        if (realLoginStatus.userName) {
            console.log(chalk.green(`👤 Utilisateur connecté: ${realLoginStatus.userName}`));
        }
        else {
            console.log(chalk.red('❌ Aucun utilisateur connecté'));
        }
        // Si pas connecté, essayer de se connecter
        if (!realLoginStatus.hasUserInfo) {
            console.log(chalk.blue('🔑 Tentative de connexion...'));
            // Naviguer vers la page de connexion
            await page.goto('https://demonicscans.org/signin.php', {
                waitUntil: 'networkidle2',
                timeout: 60000
            });
            await new Promise(resolve => setTimeout(resolve, 3000));
            // Remplir le formulaire
            const email = process.env.DEMONSCAN_EMAIL;
            const password = process.env.DEMONSCAN_PASSWORD;
            if (email && password) {
                console.log(chalk.blue('📝 Remplissage du formulaire...'));
                try {
                    await page.type('input[name="email"]', email);
                    await page.type('input[name="password"]', password);
                    console.log(chalk.blue('🚀 Soumission du formulaire...'));
                    await page.click('input[type="submit"]');
                    await new Promise(resolve => setTimeout(resolve, 5000));
                    // Vérifier la connexion après
                    const afterLoginStatus = await page.evaluate(() => {
                        const userInfo = document.querySelector('.user-info');
                        const userName = document.querySelector('.user-name');
                        return {
                            hasUserInfo: !!userInfo,
                            hasUserName: !!userName,
                            userName: userName ? userName.textContent : null,
                            currentUrl: window.location.href
                        };
                    });
                    console.log(chalk.cyan('📊 Statut après connexion:'));
                    console.log(`   User Info: ${afterLoginStatus.hasUserInfo ? '✅' : '❌'}`);
                    console.log(`   User Name: ${afterLoginStatus.hasUserName ? '✅' : '❌'}`);
                    console.log(`   URL: ${afterLoginStatus.currentUrl}`);
                    if (afterLoginStatus.userName) {
                        console.log(chalk.green(`🎉 Connexion réussie ! Utilisateur: ${afterLoginStatus.userName}`));
                    }
                    else {
                        console.log(chalk.red('❌ Connexion échouée'));
                    }
                }
                catch (error) {
                    console.log(chalk.red(`❌ Erreur lors de la connexion: ${error}`));
                }
            }
            else {
                console.log(chalk.red('❌ Identifiants manquants dans .env'));
            }
        }
        // Prendre une capture d'écran
        await page.screenshot({ path: 'real-login-debug.png', fullPage: true });
        console.log(chalk.blue('📸 Capture d\'écran sauvegardée: real-login-debug.png'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur:'), error);
    }
    finally {
        // Ne pas fermer le navigateur
        console.log(chalk.blue('🔍 Navigateur laissé ouvert pour inspection...'));
        console.log(chalk.yellow('Appuyez sur Ctrl+C pour fermer le script et le navigateur'));
        // Attendre indéfiniment
        await new Promise(() => { });
    }
}
debugRealLogin().catch(console.error);

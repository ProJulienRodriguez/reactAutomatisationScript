import { EnvConfig } from '../config/env-config.js';
import chalk from 'chalk';
export class LoginHandler {
    automation;
    constructor(automation) {
        this.automation = automation;
    }
    async checkLoginStatus() {
        try {
            const page = this.automation.getPage();
            if (!page)
                return false;
            const loginInfo = await page.evaluate(() => {
                // Chercher des éléments qui indiquent qu'on est connecté
                const loginIndicators = [
                    'a[href*="logout"]',
                    'a[href*="profile"]',
                    'a[href*="account"]',
                    'button[class*="logout"]',
                    '[class*="user-menu"]',
                    '[class*="profile"]'
                ];
                // Chercher des éléments qui indiquent qu'on n'est pas connecté
                const logoutIndicators = [
                    'a[href*="login"]',
                    'a[href*="register"]',
                    'button[class*="login"]'
                ];
                const loginElements = [];
                const logoutElements = [];
                for (const selector of loginIndicators) {
                    const element = document.querySelector(selector);
                    if (element)
                        loginElements.push(selector);
                }
                for (const selector of logoutIndicators) {
                    const element = document.querySelector(selector);
                    if (element)
                        logoutElements.push(selector);
                }
                return {
                    isLoggedIn: loginElements.length > 0,
                    loginElements,
                    logoutElements,
                    currentUrl: window.location.href,
                    pageTitle: document.title
                };
            });
            console.log(chalk.cyan(`URL actuelle: ${loginInfo.currentUrl}`));
            console.log(chalk.cyan(`Titre de la page: ${loginInfo.pageTitle}`));
            console.log(chalk.cyan(`Éléments de connexion trouvés: ${loginInfo.loginElements.join(', ') || 'Aucun'}`));
            console.log(chalk.cyan(`Éléments de déconnexion trouvés: ${loginInfo.logoutElements.join(', ') || 'Aucun'}`));
            // Vérifier si on est sur une page d'erreur de connexion
            if (loginInfo.currentUrl.includes('signin.php') || loginInfo.currentUrl.includes('login')) {
                console.log(chalk.yellow('⚠️  Toujours sur la page de connexion'));
                return false;
            }
            // Vérifier si on a été redirigé vers une page différente
            if (!loginInfo.currentUrl.includes('signin.php') && !loginInfo.currentUrl.includes('login')) {
                console.log(chalk.yellow('⚠️  Redirection détectée - vérification des éléments de connexion...'));
                // Ne pas retourner true automatiquement, vérifier les vrais éléments
            }
            // Vérification plus robuste de la connexion
            const realLoginCheck = await page.evaluate(() => {
                const userInfo = document.querySelector('.user-info');
                const userName = document.querySelector('.user-name');
                const editProfileBtn = document.querySelector('#edit-profile-btn');
                const stamina = document.querySelector('.stamina-wrap');
                return {
                    hasUserInfo: !!userInfo,
                    hasUserName: !!userName,
                    hasEditProfile: !!editProfileBtn,
                    hasStamina: !!stamina,
                    userName: userName ? userName.textContent : null
                };
            });
            console.log(chalk.cyan('📊 Vérification des éléments de connexion:'));
            console.log(`   User Info: ${realLoginCheck.hasUserInfo ? '✅' : '❌'}`);
            console.log(`   User Name: ${realLoginCheck.hasUserName ? '✅' : '❌'}`);
            console.log(`   Edit Profile: ${realLoginCheck.hasEditProfile ? '✅' : '❌'}`);
            console.log(`   Stamina: ${realLoginCheck.hasStamina ? '✅' : '❌'}`);
            if (realLoginCheck.hasUserInfo && realLoginCheck.userName) {
                console.log(chalk.green(`✅ Utilisateur connecté: ${realLoginCheck.userName}`));
                return true;
            }
            else {
                console.log(chalk.yellow('⚠️  Utilisateur non connecté'));
                return false;
            }
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la vérification du statut de connexion:'), error);
            return false;
        }
    }
    async findLoginElements() {
        try {
            const page = this.automation.getPage();
            if (!page)
                return { loginButton: null, usernameField: null, passwordField: null };
            const loginElements = await page.evaluate(() => {
                // Chercher le bouton de connexion
                const loginButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                    const text = el.textContent?.toLowerCase() || '';
                    const title = el.getAttribute('title')?.toLowerCase() || '';
                    const className = el.className?.toLowerCase() || '';
                    return text.includes('login') || text.includes('sign in') || text.includes('se connecter') ||
                        title.includes('login') || title.includes('sign in') ||
                        className.includes('login') || className.includes('signin');
                });
                // Chercher les champs de connexion
                const usernameFields = Array.from(document.querySelectorAll('input')).filter(input => {
                    const type = input.getAttribute('type')?.toLowerCase() || '';
                    const name = input.getAttribute('name')?.toLowerCase() || '';
                    const placeholder = input.getAttribute('placeholder')?.toLowerCase() || '';
                    const id = input.getAttribute('id')?.toLowerCase() || '';
                    return type === 'text' || type === 'email' ||
                        name.includes('username') || name.includes('email') || name.includes('login') ||
                        placeholder.includes('username') || placeholder.includes('email') || placeholder.includes('login') ||
                        id.includes('username') || id.includes('email') || id.includes('login');
                });
                const passwordFields = Array.from(document.querySelectorAll('input')).filter(input => {
                    const type = input.getAttribute('type')?.toLowerCase() || '';
                    const name = input.getAttribute('name')?.toLowerCase() || '';
                    const placeholder = input.getAttribute('placeholder')?.toLowerCase() || '';
                    const id = input.getAttribute('id')?.toLowerCase() || '';
                    return type === 'password' ||
                        name.includes('password') || name.includes('pass') ||
                        placeholder.includes('password') || placeholder.includes('mot de passe') ||
                        id.includes('password') || id.includes('pass');
                });
                return {
                    loginButton: loginButtons.length > 0 ? loginButtons[0].tagName + (loginButtons[0].className ? '.' + loginButtons[0].className.split(' ').join('.') : '') : null,
                    usernameField: usernameFields.length > 0 ? usernameFields[0].tagName + (usernameFields[0].className ? '.' + usernameFields[0].className.split(' ').join('.') : '') : null,
                    passwordField: passwordFields.length > 0 ? passwordFields[0].tagName + (passwordFields[0].className ? '.' + passwordFields[0].className.split(' ').join('.') : '') : null
                };
            });
            console.log(chalk.blue('🔍 Éléments de connexion trouvés:'));
            console.log(`Bouton de connexion: ${loginElements.loginButton || 'Non trouvé'}`);
            console.log(`Champ nom d'utilisateur: ${loginElements.usernameField || 'Non trouvé'}`);
            console.log(`Champ mot de passe: ${loginElements.passwordField || 'Non trouvé'}`);
            return loginElements;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la recherche des éléments de connexion:'), error);
            return { loginButton: null, usernameField: null, passwordField: null };
        }
    }
    async navigateToLoginPage() {
        try {
            console.log(chalk.blue('🔗 Navigation vers la page de connexion...'));
            // Utiliser l'URL de connexion depuis la configuration
            const config = EnvConfig.getInstance().getConfig();
            const loginUrl = config.loginUrl;
            console.log(chalk.cyan(`URL de connexion: ${loginUrl}`));
            await this.automation.navigateTo(loginUrl);
            await new Promise(resolve => setTimeout(resolve, 3000));
            const hasLoginForm = await this.automation.getPage()?.evaluate(() => {
                const forms = document.querySelectorAll('form');
                const inputs = document.querySelectorAll('input[type="password"]');
                const emailInputs = document.querySelectorAll('input[type="email"], input[name*="email"], input[placeholder*="email"]');
                return forms.length > 0 && inputs.length > 0 && emailInputs.length > 0;
            });
            if (hasLoginForm) {
                console.log(chalk.green(`✅ Page de connexion trouvée: ${loginUrl}`));
                return true;
            }
            else {
                console.log(chalk.red('❌ Formulaire de connexion non trouvé sur la page'));
                return false;
            }
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la navigation vers la page de connexion:'), error);
            return false;
        }
    }
    async performLogin() {
        try {
            console.log(chalk.blue('🔐 Tentative de connexion...'));
            // Récupérer les identifiants depuis la configuration
            const config = EnvConfig.getInstance().getConfig();
            const email = config.email;
            const password = config.password;
            const page = this.automation.getPage();
            if (!page)
                return false;
            // Analyser le formulaire de connexion avec les sélecteurs corrects
            const formInfo = await page.evaluate(() => {
                // Chercher le champ email (on sait qu'il a name="email")
                const emailInput = document.querySelector('input[name="email"]');
                // Chercher le champ mot de passe (on sait qu'il a name="password")
                const passwordInput = document.querySelector('input[name="password"]');
                // Chercher le bouton de soumission
                const submitButton = document.querySelector('input[type="submit"]') || document.querySelector('button[type="submit"]');
                return {
                    emailInput: emailInput ? {
                        selector: 'input[name="email"]',
                        name: emailInput.getAttribute('name'),
                        type: emailInput.getAttribute('type')
                    } : null,
                    passwordInput: passwordInput ? {
                        selector: 'input[name="password"]',
                        name: passwordInput.getAttribute('name')
                    } : null,
                    submitButton: submitButton ? {
                        selector: submitButton.tagName === 'BUTTON' ? 'button[type="submit"]' : 'input[type="submit"]',
                        text: submitButton.textContent?.trim()
                    } : null
                };
            });
            console.log(chalk.cyan('📝 Analyse du formulaire:'));
            console.log(`- Champ email: ${formInfo.emailInput?.selector || 'Non trouvé'}`);
            console.log(`- Champ mot de passe: ${formInfo.passwordInput?.selector || 'Non trouvé'}`);
            console.log(`- Bouton de soumission: ${formInfo.submitButton?.selector || 'Non trouvé'}`);
            if (!formInfo.emailInput || !formInfo.passwordInput) {
                console.log(chalk.red('❌ Champs de connexion non trouvés'));
                return false;
            }
            // Remplir les champs de connexion
            console.log(chalk.blue('📝 Remplissage des champs...'));
            // Vider les champs d'abord
            await page.click(formInfo.emailInput.selector);
            await page.keyboard.down('Control');
            await page.keyboard.press('KeyA');
            await page.keyboard.up('Control');
            await page.type(formInfo.emailInput.selector, email);
            await page.click(formInfo.passwordInput.selector);
            await page.keyboard.down('Control');
            await page.keyboard.press('KeyA');
            await page.keyboard.up('Control');
            await page.type(formInfo.passwordInput.selector, password);
            // Soumettre le formulaire
            console.log(chalk.blue('🚀 Soumission du formulaire...'));
            if (formInfo.submitButton) {
                await page.click(formInfo.submitButton.selector);
            }
            else {
                // Essayer de soumettre avec Enter
                await page.keyboard.press('Enter');
            }
            // Attendre la redirection ou la réponse
            console.log(chalk.blue('⏳ Attente de la réponse du serveur...'));
            await new Promise(resolve => setTimeout(resolve, 8000));
            // Vérifier si la connexion a réussi
            const loginSuccess = await this.checkLoginStatus();
            if (loginSuccess) {
                console.log(chalk.green('✅ Connexion réussie !'));
            }
            else {
                console.log(chalk.red('❌ Échec de la connexion'));
                // Analyser la page pour comprendre pourquoi ça a échoué
                const errorInfo = await this.automation.getPage()?.evaluate(() => {
                    const errorMessages = Array.from(document.querySelectorAll('*')).filter(el => {
                        const text = el.textContent?.toLowerCase() || '';
                        return text.includes('error') || text.includes('erreur') || text.includes('invalid') ||
                            text.includes('incorrect') || text.includes('wrong') || text.includes('failed');
                    }).map(el => el.textContent?.trim()).filter(text => text && text.length < 100);
                    return {
                        currentUrl: window.location.href,
                        pageTitle: document.title,
                        errorMessages: errorMessages.slice(0, 3)
                    };
                });
                console.log(chalk.cyan('🔍 Analyse de l\'erreur:'));
                console.log(`URL: ${errorInfo?.currentUrl}`);
                console.log(`Titre: ${errorInfo?.pageTitle}`);
                if (errorInfo?.errorMessages && errorInfo.errorMessages.length > 0) {
                    console.log(`Messages d'erreur: ${errorInfo.errorMessages.join(', ')}`);
                }
                // Prendre une capture d'écran pour debug
                await this.automation.takeScreenshot('login-failed.png');
                console.log(chalk.yellow('📸 Capture d\'écran sauvegardée: login-failed.png'));
            }
            return loginSuccess;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la connexion:'), error);
            return false;
        }
    }
    async logout() {
        try {
            console.log(chalk.blue('🚪 Déconnexion...'));
            const page = this.automation.getPage();
            if (!page)
                return false;
            const logoutSuccess = await page.evaluate(() => {
                // Chercher le bouton de déconnexion
                const logoutButtons = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter(el => {
                    const text = el.textContent?.toLowerCase() || '';
                    const title = el.getAttribute('title')?.toLowerCase() || '';
                    const href = el.getAttribute('href')?.toLowerCase() || '';
                    return text.includes('logout') || text.includes('déconnexion') || text.includes('sign out') ||
                        title.includes('logout') || title.includes('déconnexion') ||
                        href.includes('logout') || href.includes('signout');
                });
                if (logoutButtons.length > 0) {
                    logoutButtons[0].click();
                    return true;
                }
                return false;
            });
            if (logoutSuccess) {
                console.log(chalk.green('✅ Déconnexion réussie'));
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            else {
                console.log(chalk.yellow('⚠️  Bouton de déconnexion non trouvé'));
            }
            return logoutSuccess;
        }
        catch (error) {
            console.error(chalk.red('❌ Erreur lors de la déconnexion:'), error);
            return false;
        }
    }
}
//# sourceMappingURL=login-handler.js.map
import puppeteer from 'puppeteer';
import chalk from 'chalk';
async function debugPopups() {
    console.log(chalk.blue('🔍 Débogage des popups sur demonicscans.org...'));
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
    // Écouter les dialogs
    page.on('dialog', async (dialog) => {
        console.log(chalk.yellow(`⚠️  Dialog détecté: ${dialog.message()}`));
        await dialog.dismiss();
    });
    try {
        console.log(chalk.blue('🌐 Navigation vers la page...'));
        await page.goto('https://demonicscans.org/title/Martial-Peak/chapter/1/1', {
            waitUntil: 'networkidle2',
            timeout: 60000
        });
        console.log(chalk.blue('⏳ Attente de 3 secondes...'));
        await new Promise(resolve => setTimeout(resolve, 3000));
        // Analyser tous les éléments visibles
        console.log(chalk.blue('🔍 Analyse de tous les éléments visibles...'));
        const allElements = await page.evaluate(() => {
            const elements = document.querySelectorAll('*');
            const visibleElements = [];
            for (const el of elements) {
                const style = window.getComputedStyle(el);
                const rect = el.getBoundingClientRect();
                if (style.display !== 'none' &&
                    style.visibility !== 'hidden' &&
                    style.opacity !== '0' &&
                    rect.width > 0 &&
                    rect.height > 0 &&
                    rect.top >= 0 &&
                    rect.left >= 0) {
                    visibleElements.push({
                        tagName: el.tagName,
                        className: el.className,
                        id: el.id,
                        text: el.textContent?.substring(0, 50) || '',
                        zIndex: style.zIndex,
                        position: style.position,
                        top: rect.top,
                        left: rect.left,
                        width: rect.width,
                        height: rect.height
                    });
                }
            }
            return visibleElements.sort((a, b) => {
                const aZ = parseInt(a.zIndex) || 0;
                const bZ = parseInt(b.zIndex) || 0;
                return bZ - aZ;
            });
        });
        console.log(chalk.green(`📊 ${allElements.length} éléments visibles trouvés`));
        // Afficher les 20 premiers éléments (les plus en avant)
        console.log(chalk.blue('\n🔝 Top 20 des éléments (triés par z-index):'));
        for (let i = 0; i < Math.min(20, allElements.length); i++) {
            const el = allElements[i];
            console.log(`${i + 1}. [${el.tagName}] z-index:${el.zIndex} pos:${el.position} "${el.text}" (class: ${el.className})`);
        }
        // Chercher spécifiquement les popups
        console.log(chalk.blue('\n🎯 Recherche de popups spécifiques...'));
        const popupSelectors = [
            '[class*="popup"]',
            '[class*="modal"]',
            '[class*="overlay"]',
            '[class*="dialog"]',
            '[id*="popup"]',
            '[id*="modal"]',
            '[id*="overlay"]',
            '[id*="dialog"]',
            '.close',
            '.close-btn',
            '[role="dialog"]',
            '[role="alertdialog"]',
            '[aria-modal="true"]'
        ];
        for (const selector of popupSelectors) {
            const elements = await page.$$(selector);
            if (elements.length > 0) {
                console.log(chalk.yellow(`🎯 Trouvé ${elements.length} élément(s) avec le sélecteur: ${selector}`));
                for (let i = 0; i < elements.length; i++) {
                    const element = elements[i];
                    const info = await page.evaluate(el => {
                        const style = window.getComputedStyle(el);
                        const rect = el.getBoundingClientRect();
                        return {
                            tagName: el.tagName,
                            className: el.className,
                            id: el.id,
                            text: el.textContent?.substring(0, 100) || '',
                            zIndex: style.zIndex,
                            position: style.position,
                            display: style.display,
                            visibility: style.visibility,
                            opacity: style.opacity,
                            top: rect.top,
                            left: rect.left,
                            width: rect.width,
                            height: rect.height
                        };
                    }, element);
                    console.log(chalk.cyan(`  ${i + 1}. [${info.tagName}] "${info.text}" (z-index: ${info.zIndex})`));
                    console.log(chalk.gray(`     Position: ${info.position}, Display: ${info.display}, Visibility: ${info.visibility}`));
                    console.log(chalk.gray(`     Dimensions: ${info.width}x${info.height} à (${info.top}, ${info.left})`));
                }
            }
        }
        // Essayer de fermer les popups
        console.log(chalk.blue('\n🔧 Tentative de fermeture des popups...'));
        let popupsClosed = 0;
        for (const selector of popupSelectors) {
            try {
                const elements = await page.$$(selector);
                for (const element of elements) {
                    const isVisible = await page.evaluate(el => {
                        const style = window.getComputedStyle(el);
                        const rect = el.getBoundingClientRect();
                        return style.display !== 'none' &&
                            style.visibility !== 'hidden' &&
                            style.opacity !== '0' &&
                            rect.width > 0 &&
                            rect.height > 0;
                    }, element);
                    if (isVisible) {
                        try {
                            await element.click();
                            popupsClosed++;
                            console.log(chalk.green(`✅ Popup fermé avec le sélecteur: ${selector}`));
                            await new Promise(resolve => setTimeout(resolve, 500));
                        }
                        catch (error) {
                            console.log(chalk.red(`❌ Erreur lors du clic sur ${selector}: ${error}`));
                        }
                    }
                }
            }
            catch (error) {
                console.log(chalk.red(`❌ Erreur avec le sélecteur ${selector}: ${error}`));
            }
        }
        // Essayer la touche Escape
        try {
            await page.keyboard.press('Escape');
            console.log(chalk.blue('⌨️  Touche Escape pressée'));
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        catch (error) {
            console.log(chalk.red(`❌ Erreur avec Escape: ${error}`));
        }
        console.log(chalk.green(`\n✅ ${popupsClosed} popup(s) fermé(s)`));
        // Vérifier s'il reste des popups
        const remainingPopups = await page.evaluate(() => {
            const popupSelectors = [
                '[class*="popup"]',
                '[class*="modal"]',
                '[class*="overlay"]',
                '[class*="dialog"]'
            ];
            let count = 0;
            for (const selector of popupSelectors) {
                const elements = document.querySelectorAll(selector);
                for (const el of elements) {
                    const style = window.getComputedStyle(el);
                    const rect = el.getBoundingClientRect();
                    if (style.display !== 'none' &&
                        style.visibility !== 'hidden' &&
                        rect.width > 0 &&
                        rect.height > 0) {
                        count++;
                    }
                }
            }
            return count;
        });
        if (remainingPopups > 0) {
            console.log(chalk.yellow(`⚠️  ${remainingPopups} popup(s) restante(s)`));
        }
        else {
            console.log(chalk.green('🎉 Aucune popup détectée !'));
        }
        // Prendre une capture d'écran
        await page.screenshot({ path: 'popup-debug.png', fullPage: true });
        console.log(chalk.blue('📸 Capture d\'écran sauvegardée: popup-debug.png'));
    }
    catch (error) {
        console.error(chalk.red('❌ Erreur:'), error);
    }
    finally {
        await browser.close();
    }
}
debugPopups().catch(console.error);
//# sourceMappingURL=popup-debug.js.map
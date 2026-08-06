// ==UserScript==
// @name         DuelingNexus - Card Text Enhancer
// @namespace    https://github.com/wajihbenslama
// @version      1.0.1
// @description  Enhances card descriptions with formatting and styling
// @author       Wajih Ben Slama
// @match        https://duelingnexus.com/duel/*
// @match        https://duelingnexus.com/replay/*
// @match        https://duelingnexus.com/game/*
// @match        https://duelingnexus.com/editor/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // ============================================
    // CONFIG OBJECT
    // ============================================
    const STYLE_CONFIG = {
        fontSize: '14px',          // (e.g., '13px', '0.9em', 'small')
        lineHeight: '1.425',       // (e.g., '1.5', '2')
        letterSpacing: 'normal',   // (e.g., '0.5px', '1px', 'normal')
        fontWeight: 'bold',        // (e.g., 'normal', 'bold', '500', '600')
        textAlign: 'justify',
    };

    // ============================================
    // FEATURE: Text Formatting
    // ============================================
    function applyTextFormatting() {
        const styleId = 'dn-card-formatting';
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.textContent = `
            #card-description {
                white-space: pre-wrap !important;
            }
            #card-description br {
                white-space: pre-wrap !important;
        }
        `;
            document.head.appendChild(style);
        }

        function formatTextNode(text) {
            if (!text) return text;

            // Pass 1: Split "." cases
            text = text.replace(/\. (?!\(|[^(]*\))/g, '.\n\n');

            // Pass 2: Split "()" cases
            if (!text.startsWith('(')) {
                text = text.replace(/\) ([A-Z])/g, ')\n\n$1');
            }

            return text;
        }

        function processTextNodes(element) {
            if (!element) return;

            const walker = document.createTreeWalker(
                element,
                NodeFilter.SHOW_TEXT,
                null,
                false
            );

            let textNode;
            while (textNode = walker.nextNode()) {
                let formatted = formatTextNode(textNode.textContent);

                // Check if this text node comes after a <br>
                if (textNode.previousSibling && textNode.previousSibling.nodeName === 'BR') {
                    formatted = '\n' + formatted;
                }

                if (formatted !== textNode.textContent) {
                    textNode.textContent = formatted;
                }
            }
        }

        function setupObserver() {
            const cardDescription = document.getElementById('card-description');
            if (!cardDescription) {
                requestAnimationFrame(setupObserver);
                return;
            }

            processTextNodes(cardDescription);

            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'characterData') {
                        const formatted = formatTextNode(mutation.target.textContent);
                        if (formatted !== mutation.target.textContent) {
                            observer.disconnect();
                            mutation.target.textContent = formatted;
                            observer.observe(cardDescription, {
                                characterData: true,
                                childList: true
                            });
                        }
                    } else if (mutation.type === 'childList') {
                        mutation.addedNodes.forEach(node => {
                            if (node.nodeType === Node.TEXT_NODE) {
                                const formatted = formatTextNode(node.textContent);
                                if (formatted !== node.textContent) {
                                    node.textContent = formatted;
                                }
                            }
                        });
                    }
                });
            });

            observer.observe(cardDescription, {
                characterData: true,
                childList: true
            });
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                requestAnimationFrame(setupObserver);
            });
        } else {
            requestAnimationFrame(setupObserver);
        }

        const domObserver = new MutationObserver(() => {
            setupObserver();
        });

        function observeDOM() {
            const box = document.getElementById('card-description-box');
            if (box) {
                domObserver.observe(box, {
                    childList: true,
                    subtree: true
                });
            } else {
                requestAnimationFrame(observeDOM);
            }
        }

        observeDOM();
    }

    // ============================================
    // FEATURE: Text Styling
    // ============================================
    function applyTextStyling() {
        const styleId = 'dn-card-styling';
        if (document.getElementById(styleId)) return; // Already injected

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
            #card-description {
                display: block !important;
                font-size: ${STYLE_CONFIG.fontSize} !important;
                line-height: ${STYLE_CONFIG.lineHeight} !important;
                letter-spacing: ${STYLE_CONFIG.letterSpacing} !important;
                font-weight: ${STYLE_CONFIG.fontWeight} !important;
                text-align: ${STYLE_CONFIG.textAlign} !important;
            }
        `;
        document.head.appendChild(style);
    }

    // ============================================
    // MAIN
    // ============================================
    function main() {
        if (!document.getElementById('card-column')) return;

        applyTextFormatting();
        applyTextStyling();
    }

    // Run main when DOM is ready or immediately
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', main);
    } else {
        main();
    }

})();

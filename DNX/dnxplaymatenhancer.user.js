// ==UserScript==
// @name         DuelingNexus - Playmat Enhancer
// @namespace    https://github.com/wajihbenslama
// @version      1.0.1
// @description  Make the Playmat Highlighted by making card zone backgrounds transparent
// @author       Wajih Ben Slama
// @match        https://duelingnexus.com/duel/*
// @match        https://duelingnexus.com/replay/*
// @match        https://duelingnexus.com/game/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // ============================================
    // CONFIG OBJECT
    // ============================================
    var CONFIG = {
        borderStyle: '1px solid rgba(80, 80, 80, 0.7)', // Darker grey
        borderRadius: '4px',
        boxShadow: 'inset 0 0 0 1px rgba(80, 80, 80, 0.25)' // Half the opacity for shadow
    };

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================

    // Get all game field zones
    function getGameZones() {
        return document.querySelectorAll('td[id^="game-field-"]');
    }

    // Apply border styles to a single zone
    function applyBorderToZone(zone) {
        zone.style.border = CONFIG.borderStyle;
        zone.style.borderRadius = CONFIG.borderRadius;
        zone.style.boxShadow = CONFIG.boxShadow;
    }

    // Check if a zone has SVG background
    function hasSvgBackground(zone) {
        var style = zone.getAttribute('style');
        return style && style.includes('.svg');
    }

    // Check if a zone has a gameplay highlight
    function hasGameplayHighlight(zone) {
        var style = zone.getAttribute('style');
        return style && !style.includes('.svg') && style.includes('background');
    }

    // Check if borders are missing
    function needsBorder(zone) {
        return !zone.style.border || zone.style.border === '';
    }

    // ============================================
    // MAIN FUNCTIONS
    // ============================================

    // Add borders to all zones
    function addAllZoneBorders() {
        getGameZones().forEach(function (zone) {
            applyBorderToZone(zone);
        });
    }

    // Remove SVG backgrounds from all zones
    function removeAllSvgBackgrounds() {
        getGameZones().forEach(function (zone) {
            if (hasSvgBackground(zone)) {
                zone.style.background = 'transparent';
            }
        });
    }

    // Initial setup
    function setupAllZones() {
        removeAllSvgBackgrounds();
        addAllZoneBorders();
    }

    // Handle a changed zone
    function handleZoneChange(zone) {
        var style = zone.getAttribute('style');

        // If it's a gameplay highlight, preserve it but ensure borders
        if (hasGameplayHighlight(zone)) {
            if (needsBorder(zone)) {
                applyBorderToZone(zone);
            }
            return;
        }

        // Block SVG backgrounds
        if (style && style.includes('.svg')) {
            zone.style.background = 'transparent';
        }

        // Ensure borders are maintained
        if (needsBorder(zone)) {
            applyBorderToZone(zone);
        }
    }

    // ============================================
    // MUTATION OBSERVER SETUP
    // ============================================

    function createObserver() {
        return new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    var zone = mutation.target;
                    if (zone.id && zone.id.startsWith('game-field-')) {
                        handleZoneChange(zone);
                    }
                }
            });
        });
    }

    function startObserving(gameField) {
        var observer = createObserver();
        observer.observe(gameField, {
            attributes: true,
            attributeFilter: ['style'],
            subtree: true
        });
    }

    function waitForGameField() {
        var gameField = document.getElementById('game-field');
        if (gameField) {
            startObserving(gameField);
            setupAllZones();
        } else {
            var checkInterval = setInterval(function () {
                var field = document.getElementById('game-field');
                if (field) {
                    clearInterval(checkInterval);
                    startObserving(field);
                    setupAllZones();
                }
            }, 1000);
        }
    }

    // ============================================
    // START
    // ============================================
    waitForGameField();
})();

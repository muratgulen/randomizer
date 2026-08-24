import { Language } from '../lib/storage';

export const translations = {
  tr: {
    appName: 'Randomizer',
    menu_title: 'Randomizer',
    menu_subtitle: 'Ne çekmek istersin?',
    menu_dice: 'Zar',
    menu_dice_desc: '1-4 zar at',
    menu_coin: 'Yazı Tura',
    menu_coin_desc: '1-4 para at',
    menu_wheel: 'Çark',
    menu_globe: 'Küre',
    menu_soon: 'Yakında',
    menu_settings: 'Ayarlar',

    dice_title: 'Zar',
    dice_count_label: 'Zar Adedi',
    dice_roll_button: 'Zar At',
    dice_rolling: 'Atılıyor...',
    dice_total: 'Toplam',

    coin_title: 'Yazı Tura',
    coin_count_label: 'Para Adedi',
    coin_flip_button: 'Paraları At',
    coin_flipping: 'Havada...',
    coin_heads: 'Yazı',
    coin_tails: 'Tura',

    settings_title: 'Ayarlar',
    settings_sound: 'Ses Efektleri',
    settings_haptic: 'Titreşim',
    settings_language: 'Dil',
    settings_language_tr: 'Türkçe',
    settings_language_en: 'İngilizce',
    settings_about: 'Hakkında',
    settings_version: 'Sürüm',

    back: 'Geri',
  },
  en: {
    appName: 'Randomizer',
    menu_title: 'Randomizer',
    menu_subtitle: 'What do you want to roll?',
    menu_dice: 'Dice',
    menu_dice_desc: 'Roll 1-4 dice',
    menu_coin: 'Coin Flip',
    menu_coin_desc: 'Flip 1-4 coins',
    menu_wheel: 'Wheel',
    menu_globe: 'Globe',
    menu_soon: 'Coming soon',
    menu_settings: 'Settings',

    dice_title: 'Dice',
    dice_count_label: 'Number of Dice',
    dice_roll_button: 'Roll',
    dice_rolling: 'Rolling...',
    dice_total: 'Total',

    coin_title: 'Coin Flip',
    coin_count_label: 'Number of Coins',
    coin_flip_button: 'Flip Coins',
    coin_flipping: 'In the air...',
    coin_heads: 'Heads',
    coin_tails: 'Tails',

    settings_title: 'Settings',
    settings_sound: 'Sound Effects',
    settings_haptic: 'Haptics',
    settings_language: 'Language',
    settings_language_tr: 'Turkish',
    settings_language_en: 'English',
    settings_about: 'About',
    settings_version: 'Version',

    back: 'Back',
  },
} satisfies Record<Language, Record<string, string>>;

export type TranslationKey = keyof (typeof translations)['tr'];

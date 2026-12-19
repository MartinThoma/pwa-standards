// The app's own texts in every language it supports (PWA standards UX-06); the generic texts of
// the install dialog and the updates are in pwa-messages.js. Replace with your app's texts.
// index.html refers to these keys with data-i18n attributes; main.js uses them through say().

export const MESSAGES = {
  en: { subtractOne: "Subtract one", addOne: "Add one", reset: "Reset", footerVersion: "Version {version}" },
  de: { subtractOne: "Eins abziehen", addOne: "Eins addieren", reset: "Zurücksetzen", footerVersion: "Version {version}" },
  fr: { subtractOne: "Retirer un", addOne: "Ajouter un", reset: "Remettre à zéro", footerVersion: "Version {version}" },
  es: { subtractOne: "Restar uno", addOne: "Sumar uno", reset: "Reiniciar", footerVersion: "Versión {version}" },
  id: { subtractOne: "Kurangi satu", addOne: "Tambah satu", reset: "Atur ulang", footerVersion: "Versi {version}" },
  zh: { subtractOne: "减一", addOne: "加一", reset: "重置", footerVersion: "版本 {version}" },
};

import { MESSAGE_KEYS } from '../base/message.respone';

type Language = 'vi' | 'en' | 'ja';

/**
 * Translate a message key to the given language.
 * @example transMessage('vi', 'AUTH.USER_NOT_FOUND')
 * @example transMessage('en', 'COMMON.NOT_FOUND', { name: 'Nguyen Van A' })
 * @example transMessage('ja', 'COMMON.SUCCESS')
 */
export function transMessage(
  lang: string,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const supported: Language[] = ['vi', 'en', 'ja'];
  const language: Language = supported.includes(lang as Language) ? (lang as Language) : 'vi';
  const [domain, ...rest] = key.split('.');
  const msgKey = rest.join('.');

  const domainMessages = MESSAGE_KEYS[domain as keyof typeof MESSAGE_KEYS];
  if (!domainMessages) return key;

  const messageObj = domainMessages[msgKey as keyof typeof domainMessages] as
    | { vi: string; en: string; ja: string }
    | undefined;
  if (!messageObj) return key;

  let message = messageObj[language] ?? messageObj['vi'] ?? key;

  if (vars) {
    Object.entries(vars).forEach(([k, v]) => {
      message = message.replace(new RegExp(`{{${k}}}`, 'g'), String(v));
    });
  }

  return message;
}

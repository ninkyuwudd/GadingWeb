import i18n from 'lang';

const { t } = i18n;

export const FORM_RULES = {
  EMAIL: [
    {
      type: 'email',
      message: t('formRules.email'),
    },
  ],
  REQUIRED: [
    {
      required: true,
      message: t('formRules.required'),
    },
  ],
  ADDRESS: [
    {
      min: 3,
      message: t('formRules.minLetter', { min: 3 }),
    },
  ],
  KTP: [
    {
      max: 16,
      min: 16,
      message: t('formRules.minMaxNumber', { minMax: 16 }),
    },
  ],
  NPWP: [
    {
      max: 16,
      min: 16,
      message: t('formRules.minMaxNumber', { minMax: 16 }),
    },
  ],
  RT: [
    {
      min: 3,
      message: t('formRules.minNumber', { min: 3 }),
    },
    {
      max: 4,
      message: t('formRules.maxNumber', { max: 3 }),
    },
  ],
  RW: [
    {
      min: 3,
      message: t('formRules.minNumber', { min: 3 }),
    },
    {
      max: 4,
      message: t('formRules.maxNumber', { max: 4 }),
    },
  ],
  FAX_NUMBER: [
    {
      min: 6,
      message: t('formRules.minNumber', { min: 6 }),
    },
    {
      max: 12,
      message: t('formRules.maxNumber', { max: 12 }),
    },
  ],
  PHONE_NUMBER: [
    {
      min: 6,
      message: t('formRules.minNumber', { min: 6 }),
    },
    {
      max: 12,
      message: t('formRules.maxNumber', { max: 12 }),
    },
  ],
  PASSWORD: [
    {
      min: 8,
      message: t('formRules.minNumber', { min: 8 }),
    },
    {
      message: t('formRules.passwordPattern'),
      pattern: new RegExp(
        /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()<>?,./{}[]|\\-_+=;:'"~`]).*$/
      ),
    },
  ],
  MOBILE_PHONE_NUMBER: [
    {
      min: 10,
      message: t('formRules.minNumber', { min: 10 }),
    },
    {
      max: 12,
      message: t('formRules.maxNumber', { max: 12 }),
    },
    {
      validator: (rule, value, callback) => {
        if (value && !value.startsWith('08')) {
          callback(t('formRules.mobilePhoneValidator'));
        } else {
          callback();
        }
      },
    },
  ],
};

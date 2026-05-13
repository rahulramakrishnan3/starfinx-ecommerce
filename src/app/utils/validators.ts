import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export function passwordStrengthValidator(): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const value = control.value ?? '';
    const strongEnough =
      value.length >= 8 &&
      /[A-Z]/.test(value) &&
      /[a-z]/.test(value) &&
      /\d/.test(value) &&
      /[^A-Za-z0-9]/.test(value);

    return strongEnough ? null : { passwordStrength: true };
  };
}

export function matchFieldsValidator(source: string, target: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const sourceValue = group.get(source)?.value;
    const targetValue = group.get(target)?.value;
    return sourceValue === targetValue ? null : { fieldsMismatch: true };
  };
}

export function couponCodeValidator(): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const value = (control.value ?? '').trim();
    return /^[a-zA-Z0-9-]{4,20}$/.test(value) ? null : { couponFormat: true };
  };
}

export function positiveMoneyValidator(): ValidatorFn {
  return Validators.min(0.01);
}

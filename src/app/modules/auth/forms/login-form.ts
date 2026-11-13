import { FormControl, FormGroup, Validators } from '@angular/forms';

/** Strongly typed reactive form structure used by the login form component. */
export type LoginForm = FormGroup<{
  email: FormControl<string>;
  password: FormControl<string>;
}>;

/**
 * Called when the login form component initializes to create its typed controls and validation rules.
 * @returns A form group requiring a valid email and a password of at least eight characters.
 */
export function createLoginForm(): LoginForm {
  return new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.email,
      ],
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8),
      ],
    }),
  });
}

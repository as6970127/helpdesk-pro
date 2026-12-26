import { required, validEmail, minLength } from "./commonValidators.js";

export const loginValidator = (body) => {
  const errors = [];

  const emailError = required(body.email, "Email");

  if (emailError) {
    errors.push(emailError);
  } else {
    const invalidEmail = validEmail(body.email);

    if (invalidEmail) {
      errors.push(invalidEmail);
    }
  }

  const passwordError = required(body.password, "Password");

  if (passwordError) {
    errors.push(passwordError);
  } else {
    const passwordLengthError = minLength(body.password, "Password", 6);

    if (passwordLengthError) {
      errors.push(passwordLengthError);
    }
  }

  return errors;
};

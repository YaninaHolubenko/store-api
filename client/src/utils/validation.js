const USERNAME_PATTERN = /^[A-Za-z0-9_]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*_])[A-Za-z\d!@#$%^&*_]+$/;

// Same rules and texts as the server (validators/auth.js and validators/user.js);
const checkUsername = (username) => {
  if (username.length < 3 || username.length > 30) {
    return "Username must be between 3 and 30 characters";
  }
  if (!USERNAME_PATTERN.test(username)) {
    return "Username can only contain English letters, digits and underscore";
  }
  return "";
};

const checkEmail = (email) => {
  if (!EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email";
  }
  return "";
};

export const checkLoginForm = (form) => {
  const errors = {};

  if (!form.username.trim()) {
    errors.username = "Username is required";
  }
  if (!form.password) {
    errors.password = "Password is required";
  }

  return errors;
};

export const checkRegisterForm = (form) => {
  const errors = {};

  const usernameError = checkUsername(form.username.trim());
  if (usernameError) {
    errors.username = usernameError;
  }

  const emailError = checkEmail(form.email.trim());
  if (emailError) {
    errors.email = emailError;
  }

  if (form.password.length < 8 || form.password.length > 100) {
    errors.password = "Password must be between 8 and 100 characters";
  } else if (!PASSWORD_PATTERN.test(form.password)) {
    errors.password =
      "Password must have a lowercase letter, an uppercase letter, a digit and one of !@#$%^&*_";
  }

  return errors;
};

// Profile: username and email;
export const checkAccountForm = (form) => {
  const errors = {};

  const usernameError = checkUsername(form.username.trim());
  if (usernameError) {
    errors.username = usernameError;
  }

  const emailError = checkEmail(form.email.trim());
  if (emailError) {
    errors.email = emailError;
  }

  return errors;
};

// Profile: password change; same texts as controllers/userController.js;
export const checkPasswordForm = (form, hasPassword) => {
  const errors = {};

  if (hasPassword && !form.currentPassword) {
    errors.currentPassword = "Please enter your current password";
  }

  if (!form.newPassword) {
    errors.newPassword = "Please enter a new password";
  } else if (form.newPassword.length < 8 || form.newPassword.length > 100) {
    errors.newPassword = "New password must be between 8 and 100 characters";
  } else if (!PASSWORD_PATTERN.test(form.newPassword)) {
    errors.newPassword =
      "New password must have a lowercase letter, an uppercase letter, a digit and one of !@#$%^&*_";
  }

  if (!form.newPasswordConfirm) {
    errors.newPasswordConfirm = "Please confirm your new password";
  } else if (form.newPassword !== form.newPasswordConfirm) {
    errors.newPasswordConfirm = "New passwords do not match";
  }

  return errors;
};

// Admin: product form; same texts as validators/product.js;
export const checkProductForm = (form) => {
  const errors = {};
  const name = form.name.trim();
  const imageUrl = form.imageUrl.trim();
  const stock = Number(form.stock);

  if (name.length < 1 || name.length > 50) {
    errors.name = "Name must be between 1 and 50 characters";
  }

  if (form.description.trim().length > 1000) {
    errors.description = "Description can be at most 1000 characters";
  }

  if (form.price === "" || Number(form.price) < 0) {
    errors.price = "Price must be 0 or more";
  }

  if (form.stock === "" || !Number.isInteger(stock) || stock < 0) {
    errors.stock = "Stock must be a whole number, 0 or more";
  }

  const isGoodStart =
    imageUrl.startsWith("http://") || imageUrl.startsWith("https://") || imageUrl.startsWith("/");
  if (imageUrl && !isGoodStart) {
    errors.imageUrl = "Image URL must start with http://, https:// or /";
  } else if (imageUrl.length > 200) {
    errors.imageUrl = "Image URL can be at most 200 characters";
  }

  return errors;
};

// Admin: category name; same texts as validators/category.js;
export const checkCategoryName = (name) => {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return "Category name is required";
  }
  if (trimmedName.length > 255) {
    return "Category name can be at most 255 characters";
  }
  return "";
};

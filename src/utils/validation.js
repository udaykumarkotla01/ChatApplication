export const validateUsername = (username, existingUsers = []) => {
  const errors = [];

  if (!username || username.trim().length === 0) {
    errors.push('Username is required');
  } else if (username.trim().length < 3) {
    errors.push('Username must be at least 3 characters');
  } else if (username.trim().length > 20) {
    errors.push('Username must be less than 20 characters');
  } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.push('Username can only contain letters, numbers, and underscores');
  }

  if (existingUsers.includes(username.trim().toLowerCase())) {
    errors.push('Username is already taken');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const sanitizeUsername = (username) => {
  return username.trim().toLowerCase();
};
